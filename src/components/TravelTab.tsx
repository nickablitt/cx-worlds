import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bus,
  Car,
  Clock,
  ExternalLink,
  Footprints,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  RefreshCw,
  TrainFront,
  TramFront,
} from 'lucide-react';
import {
  ARRIVAL_TRANSIT_GUIDE,
  DEPARTURE_HUBS,
  EVENT_META,
  SCHEDULE,
  type TransitOption,
} from '../data/eventData';
import type { GeoState } from '../hooks/useGeolocation';
import {
  buildAppleMapsUrl,
  buildGoogleMapsTransitUrl,
  distanceKm,
  estimateTransitMinutes,
  formatDistance,
  type LatLng,
} from '../utils/geo';
import {
  fetchGoogleTransitRoutes,
  getGoogleMapsApiKey,
  type LiveTransitRoute,
} from '../utils/googleTransit';
import {
  formatDuration,
  isEventActiveOrAfter,
  raceDayDate,
  subtractMinutesFromHHMM,
} from '../utils/time';

interface TravelTabProps {
  now: Date;
  geo: GeoState & {
    startWatching: () => void;
    stopWatching: () => void;
  };
}

const ENTRANCE_DESTINATIONS = [
  { id: 'astridlaan', label: 'Koningin Astridlaan (Main / Royal Galleries)', lat: 51.2252, lng: 2.9020 },
  { id: 'renbaan', label: 'Renbaan West (Kusttram / Hippodrome)', lat: 51.2224, lng: 2.8986 },
  { id: 'beach', label: 'Thermae Palace / Beach Promenade', lat: 51.2261, lng: 2.9022 },
];

const QUICK_ORIGINS: { label: string; coords: LatLng; bestEntranceId: string }[] = [
  { label: 'Station Oostende', coords: { lat: 51.2282, lng: 2.9254 }, bestEntranceId: 'astridlaan' },
  { label: 'Bruges (Brugge)', coords: { lat: 51.1976, lng: 3.2178 }, bestEntranceId: 'astridlaan' },
  { label: 'Ghent Sint-Pieters', coords: { lat: 51.0358, lng: 3.7107 }, bestEntranceId: 'astridlaan' },
  { label: 'Brussels-Midi', coords: { lat: 50.8357, lng: 4.3366 }, bestEntranceId: 'astridlaan' },
];

function inferEntranceFromStopName(stopName?: string): string | null {
  if (!stopName) return null;
  const s = stopName.toLowerCase();
  if (s.includes('renbaan') || s.includes('northlaan') || s.includes('mariakerke')) {
    return 'renbaan';
  }
  if (s.includes('thermae') || s.includes('zeedijk') || s.includes('strand')) {
    return 'beach';
  }
  if (s.includes('koninginnelaan') || s.includes('astrid') || s.includes('gaanderijen')) {
    return 'astridlaan';
  }
  return null;
}

export function TravelTab({ now, geo }: TravelTabProps) {
  const hasGoogleKey = Boolean(getGoogleMapsApiKey());
  const autoHomeMode = isEventActiveOrAfter(now);
  const [mode, setMode] = useState<'to-event' | 'home'>(autoHomeMode ? 'home' : 'to-event');
  const [userOverrodeMode, setUserOverrodeMode] = useState(false);

  useEffect(() => {
    if (!userOverrodeMode) {
      setMode(autoHomeMode ? 'home' : 'to-event');
    }
  }, [autoHomeMode, userOverrodeMode]);

  const [targetEventId, setTargetEventId] = useState<string>('sat-doors');
  const [bufferMin, setBufferMin] = useState<number>(15);
  const [entranceId, setEntranceId] = useState<string>('auto');
  const [useGpsOrigin, setUseGpsOrigin] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<{
    label: string;
    coords: LatLng;
    bestEntranceId: string;
  } | null>(null);
  const [customOriginText, setCustomOriginText] = useState<string>('');

  // Live Google Transit state for "Getting There"
  const [liveArrivalRoutes, setLiveArrivalRoutes] = useState<LiveTransitRoute[] | null>(null);
  const [liveArrivalLoading, setLiveArrivalLoading] = useState(false);
  const [liveArrivalError, setLiveArrivalError] = useState<string | null>(null);
  const routeResultsRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollToResultsRef = useRef(false);

  // Live Google Transit state per station for "Heading Home"
  const [liveHomeRoutes, setLiveHomeRoutes] = useState<Record<string, LiveTransitRoute[]>>({});
  const [liveHomeLoading, setLiveHomeLoading] = useState<Record<string, boolean>>({});
  const [liveHomeError, setLiveHomeError] = useState<Record<string, string | null>>({});

  // Keep a stable GPS origin so minor GPS drift doesn't trigger repeated route fetches
  const [stableGpsOrigin, setStableGpsOrigin] = useState<LatLng | null>(null);
  useEffect(() => {
    if (!geo.position) {
      setStableGpsOrigin(null);
      return;
    }
    setStableGpsOrigin((prev) => {
      if (!prev) return geo.position;
      return distanceKm(prev, geo.position!) > 0.25 ? geo.position : prev;
    });
  }, [geo.position]);

  const effectiveGpsOrigin = useGpsOrigin ? stableGpsOrigin : null;

  // Auto-select closest entrance from live transit arrival stop, quick hub, or GPS proximity
  const autoEntranceId = useMemo(() => {
    const firstRoute = liveArrivalRoutes?.[0];
    if (firstRoute) {
      const transitSteps = firstRoute.steps.filter((s) => s.mode === 'TRANSIT');
      const lastStop = transitSteps[transitSteps.length - 1]?.arrivalStop;
      const inferred = inferEntranceFromStopName(lastStop);
      if (inferred) return inferred;
    }
    if (!effectiveGpsOrigin && selectedPreset) {
      return selectedPreset.bestEntranceId;
    }
    if (effectiveGpsOrigin) {
      let best = ENTRANCE_DESTINATIONS[0];
      let bestDist = Infinity;
      for (const ent of ENTRANCE_DESTINATIONS) {
        const d = distanceKm(effectiveGpsOrigin, { lat: ent.lat, lng: ent.lng });
        if (d < bestDist) {
          bestDist = d;
          best = ent;
        }
      }
      return best.id;
    }
    return 'astridlaan';
  }, [liveArrivalRoutes, effectiveGpsOrigin, selectedPreset]);

  const resolvedEntranceId = entranceId === 'auto' ? autoEntranceId : entranceId;
  const selectedEntrance =
    ENTRANCE_DESTINATIONS.find((e) => e.id === resolvedEntranceId) ?? ENTRANCE_DESTINATIONS[0];
  const targetEvent = SCHEDULE.find((s) => s.id === targetEventId) ?? SCHEDULE[0];

  // In Auto mode, route to a fixed Kelvingrove Park anchor so inferring the best gate
  // from the returned transit stop never triggers a re-route oscillation loop.
  const routingDestination = useMemo(() => {
    if (entranceId === 'auto') {
      return EVENT_META.venueCenter;
    }
    const manual =
      ENTRANCE_DESTINATIONS.find((e) => e.id === entranceId) ?? ENTRANCE_DESTINATIONS[0];
    return { lat: manual.lat, lng: manual.lng };
  }, [entranceId]);

  const activeOriginCoords: LatLng | null = effectiveGpsOrigin ?? selectedPreset?.coords ?? null;
  const originLabel = effectiveGpsOrigin
    ? 'Your Current GPS Location'
    : selectedPreset
      ? selectedPreset.label
      : customOriginText.trim() || null;

  const gmapsOrigin = effectiveGpsOrigin
    ? effectiveGpsOrigin
    : selectedPreset
      ? selectedPreset.coords
      : customOriginText.trim() || undefined;

  const arrivalEstimate = useMemo(() => {
    if (!activeOriginCoords) return null;
    const km = distanceKm(activeOriginCoords, {
      lat: selectedEntrance.lat,
      lng: selectedEntrance.lng,
    });
    const est = estimateTransitMinutes(km);
    const totalWithBuffer = est.transitMin + bufferMin;
    const leaveBy = subtractMinutesFromHHMM(targetEvent.time, totalWithBuffer, targetEvent.dateIso);
    return { km, ...est, totalWithBuffer, leaveBy };
  }, [activeOriginCoords, selectedEntrance, bufferMin, targetEvent.time]);

  const loadLiveArrival = useCallback(
    async (origin: LatLng | string) => {
      if (!hasGoogleKey) return;
      setLiveArrivalLoading(true);
      setLiveArrivalError(null);
      try {
        const targetDate = raceDayDate(targetEvent.time, targetEvent.dateIso);
        const arrivalBy = new Date(targetDate.getTime() - bufferMin * 60_000);
        const routes = await fetchGoogleTransitRoutes({
          origin,
          destination: routingDestination,
          arrivalTime: arrivalBy,
        });
        setLiveArrivalRoutes(routes);
      } catch (err) {
        setLiveArrivalRoutes(null);
        setLiveArrivalError(err instanceof Error ? err.message : 'Unable to fetch live routes.');
      } finally {
        setLiveArrivalLoading(false);
      }
    },
    [hasGoogleKey, targetEvent.time, bufferMin, routingDestination]
  );

  // Auto-fetch live Google Transit when stable GPS or a quick preset is active
  useEffect(() => {
    if (!hasGoogleKey || mode !== 'to-event') return;
    if (effectiveGpsOrigin) {
      void loadLiveArrival(effectiveGpsOrigin);
    } else if (selectedPreset) {
      void loadLiveArrival(selectedPreset.coords);
    } else {
      setLiveArrivalRoutes(null);
      setLiveArrivalError(null);
    }
  }, [hasGoogleKey, mode, effectiveGpsOrigin, selectedPreset, loadLiveArrival]);

  // Gently scroll just enough to bring newly loaded route options into view above
  // the floating mobile bottom nav without losing the user's place on the page.
  useEffect(() => {
    if (!pendingScrollToResultsRef.current || liveArrivalLoading) return;
    const hasResults =
      (liveArrivalRoutes && liveArrivalRoutes.length > 0) ||
      (!hasGoogleKey && Boolean(arrivalEstimate));
    if (!hasResults) return;

    pendingScrollToResultsRef.current = false;
    const raf = window.requestAnimationFrame(() => {
      const el = routeResultsRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const bottomClearance = window.innerWidth < 640 ? 96 : 24;
      const overflowBottom = rect.bottom - (window.innerHeight - bottomClearance);
      if (overflowBottom <= 12) return;
      const maxDown = Math.max(0, rect.top - 16);
      const deltaY = Math.min(overflowBottom, maxDown);
      if (deltaY > 12) {
        window.scrollBy({ top: deltaY, behavior: 'smooth' });
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [liveArrivalLoading, liveArrivalRoutes, arrivalEstimate, hasGoogleKey]);

  const loadLiveHomeForHub = async (hubId: string, dest: LatLng) => {
    if (!hasGoogleKey) return;
    setLiveHomeLoading((prev) => ({ ...prev, [hubId]: true }));
    setLiveHomeError((prev) => ({ ...prev, [hubId]: null }));
    try {
      const origin = geo.position ?? EVENT_META.venueCenter;
      const routes = await fetchGoogleTransitRoutes({
        origin,
        destination: dest,
        departureTime: new Date(),
      });
      setLiveHomeRoutes((prev) => ({ ...prev, [hubId]: routes }));
    } catch (err) {
      setLiveHomeError((prev) => ({
        ...prev,
        [hubId]: err instanceof Error ? err.message : 'Could not fetch live departures.',
      }));
    } finally {
      setLiveHomeLoading((prev) => ({ ...prev, [hubId]: false }));
    }
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="card-surface rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
        <button
          onClick={() => {
            setMode('to-event');
            setUserOverrodeMode(true);
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            mode === 'to-event'
              ? 'bg-[#123849] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Navigation className="w-4 h-4" />
          <span>Getting There</span>
        </button>
        <button
          onClick={() => {
            setMode('home');
            setUserOverrodeMode(true);
          }}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            mode === 'home'
              ? 'bg-[#123849] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <TrainFront className="w-4 h-4" />
          <span>Heading Home</span>
        </button>
      </div>

      {/* De Lijn Kusttram Banner */}
      <div className="rounded-xl bg-amber-50 border border-amber-200/90 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-amber-950">
        <TramFront className="w-4 h-4 text-amber-700 shrink-0" />
        <div>
          <strong>De Lijn Kusttram (29–31 Jan):</strong> {EVENT_META.subwayHours}. Board at Station
          Oostende Platform 1 (direction De Panne).
        </div>
      </div>

      {mode === 'to-event' ? (
        <>
          {/* Leave-By & Live Route Planner Card */}
          <section className="card-surface rounded-3xl p-5 space-y-3">
            <div>
              <h2 className="text-base font-medium tracking-[0.005em] text-slate-900">
                Public transport planner
              </h2>
              <p className="text-xs text-slate-500">
                Calculate when to leave to arrive before your chosen race or doors open.
              </p>
            </div>

            {geo.error && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {geo.error}
              </p>
            )}

            {/* Quick Starting Points or Custom Input */}
            <div className="space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Choose a starting point
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => {
                    pendingScrollToResultsRef.current = true;
                    setUseGpsOrigin(true);
                    setSelectedPreset(null);
                    setCustomOriginText('');
                    geo.startWatching();
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                    useGpsOrigin && geo.position
                      ? 'bg-[#123849] text-white border-[#123849]'
                      : 'bg-[#123849]/10 text-[#123849] border-[#123849]/30 hover:bg-[#123849]/15'
                  }`}
                >
                  <LocateFixed className={`w-3 h-3 ${geo.loading ? 'animate-spin' : ''}`} />
                  <span>
                    {geo.loading
                      ? 'Locating…'
                      : useGpsOrigin && geo.position
                        ? 'My location'
                        : 'Use my location'}
                  </span>
                </button>
                {QUICK_ORIGINS.map((preset) => {
                  const active = !useGpsOrigin && selectedPreset?.label === preset.label;
                  return (
                    <button
                      key={preset.label}
                      onClick={() => {
                        pendingScrollToResultsRef.current = true;
                        setUseGpsOrigin(false);
                        setSelectedPreset(preset);
                        setCustomOriginText('');
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#123849] text-white border-[#123849]'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customOriginText}
                  onChange={(e) => {
                    setCustomOriginText(e.target.value);
                    setUseGpsOrigin(false);
                    setSelectedPreset(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && hasGoogleKey && customOriginText.trim()) {
                      pendingScrollToResultsRef.current = true;
                      setUseGpsOrigin(false);
                      void loadLiveArrival(customOriginText.trim());
                    }
                  }}
                  placeholder="Or enter a city / address (e.g. Blankenberge, Bruges)…"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#123849]/25 focus:border-[#123849]"
                />
                {hasGoogleKey && customOriginText.trim() && (
                  <button
                    onClick={() => {
                      pendingScrollToResultsRef.current = true;
                      setUseGpsOrigin(false);
                      void loadLiveArrival(customOriginText.trim());
                    }}
                    disabled={liveArrivalLoading}
                    className="rounded-xl bg-[#123849] hover:bg-[#0D2B38] text-white px-3 py-2 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    Route
                  </button>
                )}
              </div>
            </div>

            {/* Target Event & Entrance Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Arrive before
                </span>
                <select
                  value={targetEventId}
                  onChange={(e) => setTargetEventId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#123849]/25"
                >
                  {SCHEDULE.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.dayId.toUpperCase()} {s.time} CET — {s.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Target Entrance
                </span>
                <select
                  value={entranceId}
                  onChange={(e) => setEntranceId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#123849]/25"
                >
                  <option value="auto">
                    Auto (Closest: {selectedEntrance.label.split(' (')[0]})
                  </option>
                  {ENTRANCE_DESTINATIONS.map((ent) => (
                    <option key={ent.id} value={ent.id}>
                      {ent.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Security Buffer Toggle */}
            <div className="flex items-center justify-between text-xs bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
              <span className="text-slate-600">Gate and bag-search buffer</span>
              <div className="inline-flex gap-1">
                {[10, 15, 25].map((mins) => (
                  <button
                    key={mins}
                    onClick={() => setBufferMin(mins)}
                    className={`px-2 py-0.5 rounded-md font-semibold cursor-pointer ${
                      bufferMin === mins
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 border border-slate-200'
                    }`}
                  >
                    +{mins}m
                  </button>
                ))}
              </div>
            </div>

            {/* Live Google Transit Routes OR Offline Estimate + External Links */}
            <div ref={routeResultsRef} className="space-y-3">
              {liveArrivalLoading ? (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-center gap-2 text-xs text-slate-600">
                <Loader2 className="w-4 h-4 animate-spin text-[#123849]" />
                <span>Checking live Belgian public transport timetables…</span>
              </div>
            ) : liveArrivalRoutes && liveArrivalRoutes.length > 0 ? (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                    Live Public Transport Routes ({originLabel})
                  </span>
                  {gmapsOrigin && (
                    <button
                      onClick={() => void loadLiveArrival(gmapsOrigin)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      Refresh
                    </button>
                  )}
                </div>
                {liveArrivalRoutes.map((route, idx) => {
                  const targetArrivalSec = Math.floor(
                    (raceDayDate(targetEvent.time, targetEvent.dateIso).getTime() - bufferMin * 60 * 1000) / 1000
                  );
                  return (
                    <LiveTransitRouteCard
                      key={`${route.departureTimeText}-${idx}`}
                      route={route}
                      recommended={idx === 0}
                      googleMapsUrl={buildGoogleMapsTransitUrl(
                        selectedEntrance,
                        selectedEntrance.label,
                        gmapsOrigin,
                        'transit',
                        route.departureUnixSec
                          ? { mode: 'depart', unixSec: route.departureUnixSec }
                          : { mode: 'arrive', unixSec: targetArrivalSec }
                      )}
                      subtitle={`Arrives by ${route.arrivalTimeText ?? targetEvent.time} (+${bufferMin}m gate buffer)`}
                    />
                  );
                })}
              </div>
            ) : (
              <>
                {liveArrivalError && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    {liveArrivalError}
                  </p>
                )}
                {arrivalEstimate ? (
                  <div className="rounded-xl bg-[#123849]/[0.05] border border-[#123849]/20 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#123849]">
                          Suggested Leave Time ({originLabel})
                        </div>
                        <div className="font-display text-2xl font-medium text-slate-900 tabular-nums mt-0.5 flex items-baseline gap-2">
                          <span>{arrivalEstimate.leaveBy}</span>
                          <span className="text-xs font-medium text-slate-500">
                            CET for {targetEvent.time} {targetEvent.title}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">
                          ~{formatDuration(arrivalEstimate.transitMin)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {formatDistance(arrivalEstimate.km)} • +{bufferMin}m gate buffer
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600">{arrivalEstimate.modeHint}.</p>
                  </div>
                ) : (
                  <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-3.5 text-xs text-slate-600 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>
                      Tap <strong>Use My Location</strong> or pick a starting hub above to check
                      journey duration and your exact leave-by time.
                    </span>
                  </div>
                )}
              </>
            )}

            {/* One-Tap Live Transit Links */}
            <div
              className={`grid gap-2 ${
                liveArrivalRoutes && liveArrivalRoutes.length > 0
                  ? 'grid-cols-2'
                  : 'grid-cols-1 sm:grid-cols-3'
              }`}
            >
              {!(liveArrivalRoutes && liveArrivalRoutes.length > 0) && (
                <a
                  href={buildGoogleMapsTransitUrl(
                    selectedEntrance,
                    selectedEntrance.label,
                    gmapsOrigin,
                    'transit',
                    {
                      mode: 'arrive',
                      unixSec: Math.floor(
                        (raceDayDate(targetEvent.time, targetEvent.dateIso).getTime() - bufferMin * 60 * 1000) / 1000
                      ),
                    }
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#123849] hover:bg-[#0D2B38] text-white text-xs font-semibold py-2.5 px-3 transition-colors"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              <a
                href={buildAppleMapsUrl(selectedEntrance, selectedEntrance.label, gmapsOrigin, 'r')}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold py-2.5 px-3 transition-colors"
              >
                <span>Apple Maps</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={EVENT_META.officialLinks.deLijn}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold py-2.5 px-3 transition-colors"
              >
                <span>De Lijn Planner</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
            </div>
          </section>

          {/* Official Glasgow Arrival Guide */}
          <section className="space-y-2.5">
            <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900 px-0.5">
              Public transport and parking options
            </h3>
            {ARRIVAL_TRANSIT_GUIDE.map((opt) => (
              <TransitGuideCard key={opt.id} option={opt} />
            ))}
          </section>
        </>
      ) : (
        <>
          {/* Heading Home Mode */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-medium tracking-[0.005em] text-slate-900">
                  Getting home from Wellington Hippodrome
                </h2>
                <p className="text-xs text-slate-500">
                  Fastest routes to Station Oostende, Kusttram stops, Bruges, and Brussels-Midi.
                </p>
              </div>
              <button
                onClick={() => geo.startWatching()}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                  geo.position
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                }`}
              >
                <LocateFixed className={`w-3.5 h-3.5 ${geo.loading ? 'animate-spin' : ''}`} />
                <span>{geo.position ? 'GPS Active' : 'Use My GPS'}</span>
              </button>
            </div>
            <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
              <strong>Post-race tip:</strong> Kusttram stops fill quickly right after the Elite
              podiums. Walking 25 min east along the flat <strong>Royal Galleries &amp; Zeedijk</strong>{' '}
              to <strong>Station Oostende</strong> is often faster and avoids tram queues.
            </p>
          </section>

          {/* Major Hubs first, then Local Stations */}
          <div className="space-y-3">
            {DEPARTURE_HUBS.map((hub) => {
              const liveDist = geo.position
                ? distanceKm(geo.position, { lat: hub.lat, lng: hub.lng })
                : null;
              const isMajor = hub.type === 'major-rail';
              const originForLink = geo.position ?? EVENT_META.venueCenter;
              const hubLiveRoutes = liveHomeRoutes[hub.id];
              const hubLoading = liveHomeLoading[hub.id];
              const hubError = liveHomeError[hub.id];

              return (
                <article
                  key={hub.id}
                  className={`rounded-2xl border bg-white p-4 shadow-xs space-y-3 ${
                    isMajor ? 'border-[#123849]/25' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            isMajor
                              ? 'bg-[#123849]/10 text-[#123849]'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isMajor ? 'Main Hub' : 'Nearby Rail'}
                        </span>
                        {liveDist !== null && (
                          <span className="text-xs font-medium text-blue-700">
                            {formatDistance(liveDist)} away
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-medium tracking-[0.005em] text-slate-900 mt-1">{hub.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">{hub.notes}</p>
                    </div>
                  </div>

                  {/* Live Google Departures (if fetched) */}
                  {hubLiveRoutes && hubLiveRoutes.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
                        Live Next Departures
                      </div>
                      {hubLiveRoutes.slice(0, 2).map((route, idx) => (
                        <LiveTransitRouteCard
                          key={`${hub.id}-${idx}`}
                          route={route}
                          recommended={idx === 0}
                          googleMapsUrl={buildGoogleMapsTransitUrl(
                            { lat: hub.lat, lng: hub.lng },
                            hub.name,
                            originForLink,
                            'transit',
                            route.departureUnixSec
                              ? { mode: 'depart', unixSec: route.departureUnixSec }
                              : undefined
                          )}
                        />
                      ))}
                    </div>
                  )}

                  {hubError && (
                    <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                      {hubError}
                    </p>
                  )}

                  {/* Curated Offline Route Options */}
                  <div className="space-y-2">
                    {hub.recommendedRoutes.map((route) => (
                      <div
                        key={route.label}
                        className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-slate-900">
                              {route.label}
                            </span>
                            {route.tag && (
                              <span className="rounded-md bg-emerald-100 text-emerald-800 px-1.5 py-0.5 text-[10px] font-semibold">
                                {route.tag}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 leading-relaxed">{route.steps}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-slate-900 tabular-nums">
                            ~{route.durationMinutes}m
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Direct Navigation & Live Check Buttons */}
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    {hasGoogleKey && (
                      <button
                        onClick={() =>
                          void loadLiveHomeForHub(hub.id, { lat: hub.lat, lng: hub.lng })
                        }
                        disabled={hubLoading}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-3 py-2 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {hubLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{hubLiveRoutes ? 'Refresh Live' : 'Live Departures'}</span>
                      </button>
                    )}
                    <a
                      href={buildGoogleMapsTransitUrl(
                        { lat: hub.lat, lng: hub.lng },
                        hub.name,
                        originForLink,
                        'transit'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#123849] hover:bg-[#0D2B38] text-white text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      <span>Google Maps</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={buildGoogleMapsTransitUrl(
                        { lat: hub.lat, lng: hub.lng },
                        hub.name,
                        originForLink,
                        'walking'
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      <Footprints className="w-3.5 h-3.5" />
                      <span>Walk ({hub.walkMinutesFromPark} min)</span>
                    </a>
                    <a
                      href={EVENT_META.officialLinks.nmbs}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium px-3 py-2 transition-colors"
                    >
                      <span>NMBS</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function LiveTransitRouteCard({
  route,
  recommended,
  googleMapsUrl,
  subtitle,
}: {
  route: LiveTransitRoute;
  recommended?: boolean;
  googleMapsUrl: string;
  subtitle?: string;
}) {
  return (
    <a
      href={googleMapsUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={`block rounded-xl border px-3 py-2.5 transition-colors group ${
        recommended
          ? 'border-[#123849]/30 bg-[#123849]/[0.04] hover:border-[#123849]/55 hover:bg-[#123849]/[0.07]'
          : 'border-slate-200 bg-slate-50/70 hover:border-[#123849]/35 hover:bg-slate-50'
      }`}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            {route.departureTimeText && (
              <span className="font-display text-sm font-semibold text-slate-900 tabular-nums">
                Leave {route.departureTimeText}
              </span>
            )}
            {route.arrivalTimeText && (
              <span className="text-xs text-slate-500">→ {route.arrivalTimeText}</span>
            )}
          </div>
          {/* Compact Line Badges */}
          <div className="flex flex-wrap items-center gap-1">
            {route.steps.map((step, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                {i > 0 && <span className="text-[10px] text-slate-300">›</span>}
                {step.mode === 'TRANSIT' ? (
                  <span
                    className="inline-flex items-center rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold leading-tight"
                    style={{
                      backgroundColor: step.color || '#1E293B',
                      color: step.textColor || '#FFFFFF',
                    }}
                  >
                    {step.lineShortName || step.vehicleType || 'Transit'}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-0.5 rounded-md bg-white border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 leading-tight">
                    <Footprints className="w-2.5 h-2.5" />
                    {step.durationText}
                  </span>
                )}
              </span>
            ))}
          </div>
          {subtitle && <p className="text-[11px] text-slate-500 leading-tight">{subtitle}</p>}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <div className="font-display text-sm font-semibold text-slate-900 tabular-nums">
              {route.durationText}
            </div>
            <div className="text-[10px] text-slate-500">{route.distanceText}</div>
          </div>
          <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#123849] transition-colors shrink-0" />
        </div>
      </div>
    </a>
  );
}

function TransitGuideCard({ option }: { option: TransitOption }) {
  const Icon =
    option.mode === 'subway'
      ? TramFront
      : option.mode === 'train'
        ? TrainFront
        : option.mode === 'bus'
          ? Bus
          : option.mode === 'car'
            ? Car
            : MapPin;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-slate-100 text-[#123849] shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-display text-[15px] font-medium text-slate-900">{option.title}</h4>
            <p className="text-xs text-slate-600">{option.summary}</p>
          </div>
        </div>
      </div>
      <ul className="text-xs text-slate-600 space-y-1 list-disc pl-5 leading-relaxed">
        {option.details.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {option.linkUrl && option.linkLabel && (
        <div className="pt-1">
          <a
            href={option.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#123849] hover:underline"
          >
            <span>{option.linkLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </article>
  );
}
