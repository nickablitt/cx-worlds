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
  Navigation,
  RefreshCw,
  TrainFront,
  TramFront,
} from 'lucide-react';
import {
  ARRIVAL_TRANSIT_GUIDE,
  DEPARTURE_HUBS,
  EVENT_DAYS,
  EVENT_META,
  SCHEDULE,
  type DayId,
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
  eventDateTime,
  formatDuration,
  getDefaultDayId,
  isEventWeekendActive,
  subtractMinutesFromEventTime,
} from '../utils/time';

interface TravelTabProps {
  now: Date;
  geo: GeoState & {
    startWatching: () => void;
    stopWatching: () => void;
  };
}

const ENTRANCE_DESTINATIONS = [
  { id: 'astridlaan', label: 'Koningin Astridlaan (Main / Finish)', lat: 51.2248, lng: 2.9056 },
  { id: 'renbaan', label: 'Renbaan West (Kusttram)', lat: 51.2224, lng: 2.8994 },
  { id: 'beach', label: 'Thermae Palace / Beach Promenade', lat: 51.2261, lng: 2.9021 },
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
  const autoHomeMode = isEventWeekendActive(now);
  const [mode, setMode] = useState<'to-event' | 'home'>(autoHomeMode ? 'home' : 'to-event');
  const [userOverrodeMode, setUserOverrodeMode] = useState(false);

  useEffect(() => {
    if (!userOverrodeMode) {
      setMode(autoHomeMode ? 'home' : 'to-event');
    }
  }, [autoHomeMode, userOverrodeMode]);

  const [selectedDay, setSelectedDay] = useState<DayId>(() => getDefaultDayId(now));
  const daySchedule = useMemo(
    () => SCHEDULE.filter((s) => s.dayId === selectedDay),
    [selectedDay]
  );

  const [targetEventId, setTargetEventId] = useState<string>(() => daySchedule[0]?.id ?? SCHEDULE[0].id);
  useEffect(() => {
    if (!daySchedule.some((s) => s.id === targetEventId)) {
      const mainRace = daySchedule.find((s) => s.category === 'race') ?? daySchedule[0];
      if (mainRace) setTargetEventId(mainRace.id);
    }
  }, [daySchedule, targetEventId]);

  const [bufferMin, setBufferMin] = useState<number>(20);
  const [entranceId, setEntranceId] = useState<string>('auto');
  const [selectedPreset, setSelectedPreset] = useState<{
    label: string;
    coords: LatLng;
    bestEntranceId: string;
  } | null>(null);
  const [customOriginText, setCustomOriginText] = useState<string>('');

  const [liveArrivalRoutes, setLiveArrivalRoutes] = useState<LiveTransitRoute[] | null>(null);
  const [liveArrivalLoading, setLiveArrivalLoading] = useState(false);
  const [liveArrivalError, setLiveArrivalError] = useState<string | null>(null);
  const routeResultsRef = useRef<HTMLDivElement | null>(null);
  const pendingScrollToResultsRef = useRef(false);

  const [liveHomeRoutes, setLiveHomeRoutes] = useState<Record<string, LiveTransitRoute[]>>({});
  const [liveHomeLoading, setLiveHomeLoading] = useState<Record<string, boolean>>({});
  const [liveHomeError, setLiveHomeError] = useState<Record<string, string | null>>({});

  const autoEntranceId = useMemo(() => {
    const firstRoute = liveArrivalRoutes?.[0];
    if (firstRoute) {
      const transitSteps = firstRoute.steps.filter((s) => s.mode === 'TRANSIT');
      const lastStop = transitSteps[transitSteps.length - 1]?.arrivalStop;
      const inferred = inferEntranceFromStopName(lastStop);
      if (inferred) return inferred;
    }
    if (!geo.position && selectedPreset) {
      return selectedPreset.bestEntranceId;
    }
    if (geo.position) {
      let best = ENTRANCE_DESTINATIONS[0];
      let bestDist = Infinity;
      for (const ent of ENTRANCE_DESTINATIONS) {
        const d = distanceKm(geo.position, { lat: ent.lat, lng: ent.lng });
        if (d < bestDist) {
          bestDist = d;
          best = ent;
        }
      }
      return best.id;
    }
    return 'astridlaan';
  }, [liveArrivalRoutes, geo.position, selectedPreset]);

  const resolvedEntranceId = entranceId === 'auto' ? autoEntranceId : entranceId;
  const selectedEntrance =
    ENTRANCE_DESTINATIONS.find((e) => e.id === resolvedEntranceId) ?? ENTRANCE_DESTINATIONS[0];
  const targetEvent = daySchedule.find((s) => s.id === targetEventId) ?? daySchedule[0] ?? SCHEDULE[0];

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

  const routingDestination = useMemo(() => {
    if (entranceId === 'auto') {
      return EVENT_META.venueCenter;
    }
    const manual =
      ENTRANCE_DESTINATIONS.find((e) => e.id === entranceId) ?? ENTRANCE_DESTINATIONS[0];
    return { lat: manual.lat, lng: manual.lng };
  }, [entranceId]);

  const activeOriginCoords: LatLng | null = stableGpsOrigin ?? selectedPreset?.coords ?? null;
  const originLabel = stableGpsOrigin
    ? 'Your Current GPS Location'
    : selectedPreset
      ? selectedPreset.label
      : customOriginText.trim() || null;

  const gmapsOrigin = stableGpsOrigin
    ? stableGpsOrigin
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
    const leaveBy = subtractMinutesFromEventTime(
      targetEvent.dateIso,
      targetEvent.time,
      totalWithBuffer
    );
    return { km, ...est, totalWithBuffer, leaveBy };
  }, [activeOriginCoords, selectedEntrance, bufferMin, targetEvent]);

  const loadLiveArrival = useCallback(
    async (origin: LatLng | string) => {
      if (!hasGoogleKey) return;
      setLiveArrivalLoading(true);
      setLiveArrivalError(null);
      try {
        const targetDate = eventDateTime(targetEvent.dateIso, targetEvent.time);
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
    [hasGoogleKey, targetEvent, bufferMin, routingDestination]
  );

  useEffect(() => {
    if (!hasGoogleKey || mode !== 'to-event') return;
    if (stableGpsOrigin) {
      void loadLiveArrival(stableGpsOrigin);
    } else if (selectedPreset) {
      void loadLiveArrival(selectedPreset.coords);
    } else {
      setLiveArrivalRoutes(null);
      setLiveArrivalError(null);
    }
  }, [hasGoogleKey, mode, stableGpsOrigin, selectedPreset, loadLiveArrival]);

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
              ? 'bg-[#8B1538] text-white shadow-xs'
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
              ? 'bg-[#8B1538] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <TrainFront className="w-4 h-4" />
          <span>Heading Home</span>
        </button>
      </div>

      {/* Kusttram Banner */}
      <div className="rounded-xl bg-amber-50 border border-amber-200/90 px-3.5 py-2.5 flex items-center gap-2.5 text-xs text-amber-950">
        <TramFront className="w-4 h-4 text-amber-700 shrink-0" />
        <div>
          <strong>De Lijn Kusttram (29–31 Jan):</strong> {EVENT_META.kusttramHours}. Board at
          Station Oostende Platform 1 (direction De Panne) → Koninginnelaan or Renbaan.
        </div>
      </div>

      {mode === 'to-event' ? (
        <>
          {/* Leave-By & Live Route Planner Card */}
          <section className="card-surface rounded-3xl p-5 space-y-3">
            <div>
              <h2 className="text-base font-medium tracking-[0.005em] text-slate-900">
                Ostend public transport planner
              </h2>
              <p className="text-xs text-slate-500">
                Calculate when to leave to arrive before your chosen Worlds race or gates open.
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
                    setSelectedPreset(null);
                    setCustomOriginText('');
                    geo.startWatching();
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                    geo.position && !selectedPreset && !customOriginText.trim()
                      ? 'bg-[#8B1538] text-white border-[#8B1538]'
                      : 'bg-[#8B1538]/10 text-[#8B1538] border-[#8B1538]/30 hover:bg-[#8B1538]/15'
                  }`}
                >
                  <LocateFixed className={`w-3 h-3 ${geo.loading ? 'animate-spin' : ''}`} />
                  <span>
                    {geo.loading ? 'Locating…' : geo.position ? 'My location' : 'Use my location'}
                  </span>
                </button>
                {QUICK_ORIGINS.map((preset) => {
                  const active = !geo.position && selectedPreset?.label === preset.label;
                  return (
                    <button
                      key={preset.label}
                      onClick={() => {
                        pendingScrollToResultsRef.current = true;
                        if (geo.watching) geo.stopWatching();
                        setSelectedPreset(preset);
                        setCustomOriginText('');
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#8B1538] text-white border-[#8B1538]'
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
                    setSelectedPreset(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && hasGoogleKey && customOriginText.trim()) {
                      pendingScrollToResultsRef.current = true;
                      void loadLiveArrival(customOriginText.trim());
                    }
                  }}
                  placeholder="Or enter a hotel, city, or address (e.g. Blankenberge, Antwerp)…"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#8B1538]/25 focus:border-[#8B1538]"
                />
                {hasGoogleKey && customOriginText.trim() && (
                  <button
                    onClick={() => {
                      pendingScrollToResultsRef.current = true;
                      void loadLiveArrival(customOriginText.trim());
                    }}
                    disabled={liveArrivalLoading}
                    className="rounded-xl bg-[#8B1538] hover:bg-[#73112E] text-white px-3 py-2 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    Route
                  </button>
                )}
              </div>
            </div>

            {/* Day, Target Event & Entrance Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-3">
              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Day
                </span>
                <select
                  value={selectedDay}
                  onChange={(e) => setSelectedDay(e.target.value as DayId)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#8B1538]/25"
                >
                  {EVENT_DAYS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.shortLabel}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Arrive before
                </span>
                <select
                  value={targetEventId}
                  onChange={(e) => setTargetEventId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#8B1538]/25"
                >
                  {daySchedule.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.time} CET — {s.title}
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
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#8B1538]/25"
                >
                  <option value="auto">
                    Auto ({selectedEntrance.label.split(' (')[0]})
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
              <span className="text-slate-600">Tram crowd &amp; gate buffer</span>
              <div className="inline-flex gap-1">
                {[15, 20, 30].map((mins) => (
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

            {/* Results & External Transit Links */}
            <div ref={routeResultsRef} className="space-y-3">
              {liveArrivalLoading ? (
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex items-center justify-center gap-2 text-xs text-slate-600">
                  <Loader2 className="w-4 h-4 animate-spin text-[#8B1538]" />
                  <span>Checking live Belgian transit timetables…</span>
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
                      (eventDateTime(targetEvent.dateIso, targetEvent.time).getTime() -
                        bufferMin * 60 * 1000) /
                        1000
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
                        subtitle={`Arrives by ${route.arrivalTimeText ?? targetEvent.time} (+${bufferMin}m buffer)`}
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
                    <div className="rounded-xl bg-[#8B1538]/[0.05] border border-[#8B1538]/20 p-3.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B1538]">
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
                            {formatDistance(arrivalEstimate.km)} • +{bufferMin}m buffer
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">{arrivalEstimate.modeHint}.</p>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-slate-50 border border-dashed border-slate-300 p-3.5 text-xs text-slate-600 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                      <span>
                        Tap <strong>Use my location</strong> or pick a Belgian rail hub above to
                        check journey duration and your leave-by time.
                      </span>
                    </div>
                  )}
                </>
              )}

              {/* One-Tap Transit Links */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <a
                  href={buildGoogleMapsTransitUrl(
                    selectedEntrance,
                    selectedEntrance.label,
                    gmapsOrigin,
                    'transit',
                    {
                      mode: 'arrive',
                      unixSec: Math.floor(
                        (eventDateTime(targetEvent.dateIso, targetEvent.time).getTime() -
                          bufferMin * 60 * 1000) /
                          1000
                      ),
                    }
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-[#8B1538] hover:bg-[#73112E] text-white text-xs font-semibold py-2.5 px-3 transition-colors"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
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

          {/* Ostend Arrival Guide */}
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
                  Leaving Wellington Hippodrome &amp; Beach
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
              podiums. Walking 25 minutes east along the flat <strong>Royal Galleries &amp; Zeedijk</strong>{' '}
              to <strong>Station Oostende</strong> is often faster and avoids tram queues.
            </p>
          </section>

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
                    isMajor ? 'border-[#8B1538]/25' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            isMajor
                              ? 'bg-[#8B1538]/10 text-[#8B1538]'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {isMajor ? 'Rail Hub' : 'Kusttram Stop'}
                        </span>
                        {liveDist !== null && (
                          <span className="text-xs font-medium text-blue-700">
                            {formatDistance(liveDist)} away
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-medium tracking-[0.005em] text-slate-900 mt-1">
                        {hub.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{hub.notes}</p>
                    </div>
                  </div>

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
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1538] hover:bg-[#73112E] text-white text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      <span>Google Maps</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                    <a
                      href={buildAppleMapsUrl({ lat: hub.lat, lng: hub.lng }, hub.name, originForLink, 'r')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-3 py-2 transition-colors"
                    >
                      <span>Apple Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" />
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
    <div
      className={`rounded-2xl border p-3.5 space-y-2 ${
        recommended
          ? 'bg-[#8B1538]/[0.04] border-[#8B1538]/25'
          : 'bg-slate-50/70 border-slate-200/80'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="font-display text-base font-semibold text-slate-900 tabular-nums">
            {route.departureTimeText ?? 'Depart'} → {route.arrivalTimeText ?? 'Arrive'}
          </div>
          {subtitle && <div className="text-[11px] text-slate-500">{subtitle}</div>}
        </div>
        <div className="text-right">
          <div className="text-sm font-bold text-[#8B1538] tabular-nums">{route.durationText}</div>
          <div className="text-[11px] text-slate-500">{route.distanceText}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        {route.steps.map((step, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-slate-700 font-medium"
          >
            {step.mode === 'WALKING'
              ? `Walk ${step.durationText}`
              : `${step.lineShortName ?? step.vehicleType ?? 'Transit'} (${step.durationText})`}
          </span>
        ))}
      </div>

      <div className="pt-0.5">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1538] hover:underline"
        >
          <span>Open in Google Maps</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
}

function TransitGuideCard({ option }: { option: TransitOption }) {
  const Icon =
    option.mode === 'tram'
      ? TramFront
      : option.mode === 'train'
        ? TrainFront
        : option.mode === 'bus'
          ? Bus
          : option.mode === 'walk'
            ? Footprints
            : Car;

  return (
    <article className="card-surface rounded-2xl p-4 space-y-2.5">
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-[#8B1538]/10 text-[#8B1538] shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <h4 className="font-display text-sm font-semibold text-slate-900">{option.title}</h4>
          <p className="text-xs text-slate-500 mt-0.5 leading-snug">{option.summary}</p>
        </div>
      </div>

      <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-5">
        {option.details.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      {option.linkUrl && option.linkLabel && (
        <div className="pt-0.5">
          <a
            href={option.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1538] hover:underline"
          >
            <span>{option.linkLabel}</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      )}
    </article>
  );
}
