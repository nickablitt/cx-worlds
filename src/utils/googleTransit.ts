import type { LatLng } from './geo';

export interface LiveTransitStep {
  mode: 'WALKING' | 'TRANSIT';
  instruction: string;
  durationText: string;
  lineShortName?: string;
  lineName?: string;
  vehicleType?: string;
  color?: string;
  textColor?: string;
  departureStop?: string;
  arrivalStop?: string;
  numStops?: number;
}

export interface LiveTransitRoute {
  durationText: string;
  durationMinutes: number;
  distanceText: string;
  departureTimeText?: string;
  arrivalTimeText?: string;
  departureUnixSec?: number;
  arrivalUnixSec?: number;
  steps: LiveTransitStep[];
}

interface RoutesApiResponse {
  routes?: Array<{
    distanceMeters?: number;
    duration?: string; // e.g. "1234s"
    localizedValues?: {
      distance?: { text?: string };
      duration?: { text?: string };
    };
    legs?: Array<{
      steps?: Array<{
        travelMode?: 'WALK' | 'TRANSIT' | string;
        staticDuration?: string;
        localizedValues?: {
          staticDuration?: { text?: string };
        };
        navigationInstruction?: {
          instructions?: string;
        };
        transitDetails?: {
          stopDetails?: {
            arrivalStop?: { name?: string };
            departureStop?: { name?: string };
            arrivalTime?: string;
            departureTime?: string;
          };
          localizedValues?: {
            arrivalTime?: { time?: { text?: string } };
            departureTime?: { time?: { text?: string } };
          };
          headsign?: string;
          stopCount?: number;
          transitLine?: {
            name?: string;
            nameShort?: string;
            color?: string;
            textColor?: string;
            vehicle?: {
              name?: { text?: string };
              type?: string;
            };
          };
        };
      }>;
    }>;
  }>;
  error?: {
    message?: string;
    status?: string;
  };
}

export function getGoogleMapsApiKey(): string | undefined {
  const key = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim();
  return key || undefined;
}

function parseSeconds(duration?: string): number {
  if (!duration) return 0;
  const m = duration.match(/^(\d+)/);
  return m ? parseInt(m[1], 10) : 0;
}

function formatIsoToUKTime(iso?: string): string | undefined {
  if (!iso) return undefined;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return undefined;
  return d.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/London',
  });
}

function buildWaypoint(loc: LatLng | string) {
  if (typeof loc === 'string') {
    return { address: loc };
  }
  return {
    location: {
      latLng: {
        latitude: loc.lat,
        longitude: loc.lng,
      },
    },
  };
}

export async function fetchGoogleTransitRoutes(params: {
  origin: LatLng | string;
  destination: LatLng;
  arrivalTime?: Date;
  departureTime?: Date;
}): Promise<LiveTransitRoute[]> {
  const apiKey = getGoogleMapsApiKey();
  if (!apiKey) {
    throw new Error('Google Maps API key not configured.');
  }
  if (!navigator.onLine) {
    throw new Error('Offline — showing local estimate instead.');
  }

  const body: Record<string, unknown> = {
    origin: buildWaypoint(params.origin),
    destination: buildWaypoint(params.destination),
    travelMode: 'TRANSIT',
    computeAlternativeRoutes: true,
    languageCode: 'en-GB',
    units: 'METRIC',
  };

  if (params.arrivalTime) {
    body.arrivalTime = params.arrivalTime.toISOString();
  } else if (params.departureTime) {
    body.departureTime = params.departureTime.toISOString();
  }

  const fieldMask = [
    'routes.duration',
    'routes.distanceMeters',
    'routes.localizedValues',
    'routes.legs.steps.travelMode',
    'routes.legs.steps.staticDuration',
    'routes.legs.steps.localizedValues',
    'routes.legs.steps.navigationInstruction',
    'routes.legs.steps.transitDetails',
  ].join(',');

  const res = await fetch('https://routes.googleapis.com/directions/v2:computeRoutes', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': fieldMask,
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as RoutesApiResponse;

  if (!res.ok) {
    const msg = data.error?.message || `Google Routes API error (${res.status})`;
    throw new Error(msg);
  }

  if (!data.routes || data.routes.length === 0) {
    throw new Error('No live public transport routes found for that time.');
  }

  return data.routes.slice(0, 3).map((route) => {
    const totalSec = parseSeconds(route.duration);
    const totalMin = Math.max(1, Math.round(totalSec / 60));
    const rawSteps = route.legs?.[0]?.steps ?? [];

    let firstDepartureIso: string | undefined;
    let lastArrivalIso: string | undefined;
    let firstDepartureText: string | undefined;
    let lastArrivalText: string | undefined;
    let leadingWalkSec = 0;
    let trailingWalkSec = 0;
    let seenTransit = false;

    const steps: LiveTransitStep[] = [];
    let pendingWalkSec = 0;

    const flushWalk = () => {
      if (pendingWalkSec >= 30) {
        const mins = Math.max(1, Math.round(pendingWalkSec / 60));
        steps.push({
          mode: 'WALKING',
          instruction: `Walk ${mins} min`,
          durationText: `${mins} min`,
        });
      }
      pendingWalkSec = 0;
    };

    for (const st of rawSteps) {
      const stepSec = parseSeconds(st.staticDuration);
      const durText =
        st.localizedValues?.staticDuration?.text || `${Math.max(1, Math.round(stepSec / 60))} min`;

      if (st.travelMode === 'TRANSIT' && st.transitDetails) {
        flushWalk();
        seenTransit = true;
        trailingWalkSec = 0;
        const td = st.transitDetails;
        const line = td.transitLine;
        const depIso = td.stopDetails?.departureTime;
        const arrIso = td.stopDetails?.arrivalTime;

        if (!firstDepartureIso && depIso) {
          firstDepartureIso = depIso;
          firstDepartureText = td.localizedValues?.departureTime?.time?.text || formatIsoToUKTime(depIso);
        }
        if (arrIso) {
          lastArrivalIso = arrIso;
          lastArrivalText = td.localizedValues?.arrivalTime?.time?.text || formatIsoToUKTime(arrIso);
        }

        const lineLabel = line?.nameShort || line?.name || line?.vehicle?.name?.text || 'Transit';
        const instruction =
          st.navigationInstruction?.instructions ||
          `${line?.vehicle?.name?.text ?? 'Transit'} ${lineLabel}${td.headsign ? ` towards ${td.headsign}` : ''}`;

        steps.push({
          mode: 'TRANSIT',
          instruction,
          durationText: durText,
          lineShortName: lineLabel,
          lineName: line?.name,
          vehicleType: line?.vehicle?.name?.text || line?.vehicle?.type,
          color: line?.color,
          textColor: line?.textColor,
          departureStop: td.stopDetails?.departureStop?.name,
          arrivalStop: td.stopDetails?.arrivalStop?.name,
          numStops: td.stopCount,
        });
      } else {
        if (!seenTransit) leadingWalkSec += stepSec;
        else trailingWalkSec += stepSec;
        pendingWalkSec += stepSec;
      }
    }
    flushWalk();

    // Adjust overall departure/arrival time for leading/trailing walk legs
    let departureTimeText = firstDepartureText;
    let arrivalTimeText = lastArrivalText;
    let departureUnixSec: number | undefined;
    let arrivalUnixSec: number | undefined;
    if (firstDepartureIso) {
      const startMs = new Date(firstDepartureIso).getTime() - leadingWalkSec * 1000;
      departureUnixSec = Math.floor(startMs / 1000);
      departureTimeText = formatIsoToUKTime(new Date(startMs).toISOString()) ?? firstDepartureText;
    }
    if (lastArrivalIso) {
      const endMs = new Date(lastArrivalIso).getTime() + trailingWalkSec * 1000;
      arrivalUnixSec = Math.floor(endMs / 1000);
      arrivalTimeText = formatIsoToUKTime(new Date(endMs).toISOString()) ?? lastArrivalText;
    }

    return {
      durationText: route.localizedValues?.duration?.text || `${totalMin} min`,
      durationMinutes: totalMin,
      distanceText:
        route.localizedValues?.distance?.text ||
        (route.distanceMeters ? `${(route.distanceMeters / 1000).toFixed(1)} km` : ''),
      departureTimeText,
      arrivalTimeText,
      departureUnixSec,
      arrivalUnixSec,
      steps,
    };
  });
}
