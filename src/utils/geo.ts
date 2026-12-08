export interface LatLng {
  lat: number;
  lng: number;
}

/**
 * Haversine distance in kilometers between two WGS84 points.
 */
export function distanceKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)} m`;
  }
  if (km < 10) {
    return `${km.toFixed(1)} km`;
  }
  return `${Math.round(km)} km`;
}

/**
 * Estimates realistic public transport travel time (in minutes) to Kelvingrove Park
 * based on straight-line distance when live transit API data is not available.
 * Includes walking to/from stops + wait time + security buffer note separately.
 */
export function estimateTransitMinutes(km: number): {
  transitMin: number;
  walkMin: number;
  modeHint: string;
} {
  // Walking speed ~4.6 km/h (~13 min/km) with road factor 1.25
  const walkMin = Math.max(3, Math.round(km * 1.25 * 13));

  if (km <= 1.2) {
    return {
      transitMin: walkMin,
      walkMin,
      modeHint: 'Walking is likely fastest from here',
    };
  }
  if (km <= 6) {
    // Urban Glasgow Subway / First Bus: ~10 min wait/walk + ~2.8 min/km
    const transitMin = Math.round(11 + km * 2.8);
    return {
      transitMin,
      walkMin,
      modeHint: 'Subway, local bus, or ScotRail + short walk',
    };
  }
  if (km <= 30) {
    // Greater Glasgow ScotRail + interchange/walk
    const transitMin = Math.round(18 + km * 1.9);
    return {
      transitMin,
      walkMin,
      modeHint: 'ScotRail into Central/Queen St or Partick + Subway/walk',
    };
  }
  // Intercity UK rail into Glasgow Central / Queen Street + ~20 min onward
  const transitMin = Math.round(28 + km * 0.95);
  return {
    transitMin,
    walkMin,
    modeHint: 'National Rail to Glasgow Central / Queen St + Subway or Exhibition Centre train',
  };
}

/**
 * Builds a Google Maps transit directions URL with optional origin and target departure/arrival time.
 * Uses Google Maps' /maps/dir/.../data= format when a specific date/time is given so Maps opens
 * on the exact Race Day schedule rather than defaulting to "Leave now".
 */
export function buildGoogleMapsTransitUrl(
  dest: LatLng,
  destName: string,
  origin?: LatLng | string,
  travelMode: 'transit' | 'walking' | 'bicycling' = 'transit',
  timing?: { mode: 'depart' | 'arrive'; unixSec: number }
): string {
  void destName;
  if (timing && Number.isFinite(timing.unixSec)) {
    const originPart = origin
      ? encodeURIComponent(typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`)
      : '';
    const destPart = encodeURIComponent(`${dest.lat},${dest.lng}`);
    const modeCode = travelMode === 'walking' ? '3e2' : travelMode === 'bicycling' ? '3e1' : '3e3';
    const timeType = timing.mode === 'arrive' ? '6e1' : '6e0';
    return `https://www.google.com/maps/dir/${originPart}/${destPart}/data=!4m6!4m5!2m3!${timeType}!7e2!8j${Math.floor(timing.unixSec)}!${modeCode}`;
  }

  const params = new URLSearchParams({
    api: '1',
    destination: `${dest.lat},${dest.lng}`,
    travelmode: travelMode,
  });
  if (origin) {
    if (typeof origin === 'string') {
      params.set('origin', origin);
    } else {
      params.set('origin', `${origin.lat},${origin.lng}`);
    }
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

/**
 * Builds an Apple Maps transit/walking directions URL.
 */
export function buildAppleMapsUrl(
  dest: LatLng,
  destName: string,
  origin?: LatLng | string,
  dirFlag: 'r' | 'w' = 'r'
): string {
  const params = new URLSearchParams({
    daddr: `${dest.lat},${dest.lng}`,
    dirflg: dirFlag,
    q: destName,
  });
  if (origin) {
    params.set('saddr', typeof origin === 'string' ? origin : `${origin.lat},${origin.lng}`);
  }
  return `https://maps.apple.com/?${params.toString()}`;
}
