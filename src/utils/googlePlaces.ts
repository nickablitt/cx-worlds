import { getGoogleMapsApiKey } from './googleTransit';

export interface PlaceReviewInfo {
  placeId: string;
  name: string;
  rating?: number;
  userRatingCount?: number;
  reviewsUrl: string;
  mapsUrl?: string;
}

interface PlacesSearchResponse {
  places?: Array<{
    id?: string;
    displayName?: { text?: string };
    rating?: number;
    userRatingCount?: number;
    googleMapsUri?: string;
  }>;
}

const CACHE_KEY = 'cx_glasgow_caterer_places_v1';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

interface CachedStore {
  updatedAt: number;
  items: Record<string, PlaceReviewInfo | null>;
}

export function loadCachedPlaces(): Record<string, PlaceReviewInfo | null> {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as CachedStore;
    if (Date.now() - parsed.updatedAt > CACHE_TTL_MS) return {};
    return parsed.items ?? {};
  } catch {
    return {};
  }
}

function saveCachedPlaces(items: Record<string, PlaceReviewInfo | null>) {
  try {
    const payload: CachedStore = { updatedAt: Date.now(), items };
    localStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
}

/**
 * Resolves real Google Place IDs, ratings, and direct Google Reviews URLs
 * using Places API (New) biased to Scotland / Glasgow, cached in localStorage for 7 days.
 */
export async function resolveCatererPlaces(
  vendors: Array<{ name: string; placesQuery: string }>
): Promise<Record<string, PlaceReviewInfo | null>> {
  const apiKey = getGoogleMapsApiKey();
  const cached = loadCachedPlaces();
  if (!apiKey || !navigator.onLine) {
    return cached;
  }

  const missing = vendors.filter((v) => !(v.name in cached));
  if (missing.length === 0) {
    return cached;
  }

  const next: Record<string, PlaceReviewInfo | null> = { ...cached };

  await Promise.all(
    missing.map(async (vendor) => {
      try {
        const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Goog-Api-Key': apiKey,
            'X-Goog-FieldMask':
              'places.id,places.displayName,places.rating,places.userRatingCount,places.googleMapsUri',
          },
          body: JSON.stringify({
            textQuery: vendor.placesQuery,
            maxResultCount: 1,
            regionCode: 'GB',
            locationBias: {
              circle: {
                center: { latitude: 55.8642, longitude: -4.2518 },
                radius: 50000,
              },
            },
          }),
        });

        if (!res.ok) return;
        const data = (await res.json()) as PlacesSearchResponse;
        const place = data.places?.[0];
        if (!place?.id) {
          next[vendor.name] = null;
          return;
        }

        // Only accept match if the returned business name shares a meaningful word with the caterer
        const expectedWords = vendor.name
          .toLowerCase()
          .replace(/[^a-z0-9\s]/g, '')
          .split(/\s+/)
          .filter((w) => w.length >= 4);
        const returnedName = (place.displayName?.text ?? '').toLowerCase();
        const matchesName =
          expectedWords.length === 0 || expectedWords.some((w) => returnedName.includes(w));

        if (!matchesName) {
          next[vendor.name] = null;
          return;
        }

        next[vendor.name] = {
          placeId: place.id,
          name: place.displayName?.text ?? vendor.name,
          rating: place.rating,
          userRatingCount: place.userRatingCount,
          reviewsUrl: `https://search.google.com/local/reviews?placeid=${encodeURIComponent(place.id)}`,
          mapsUrl: place.googleMapsUri,
        };
      } catch {
        // leave unresolved so it can retry later when online
      }
    })
  );

  saveCachedPlaces(next);
  return next;
}
