import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Crosshair,
  Eye,
  EyeOff,
  Layers,
  LocateFixed,
  RotateCcw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  COURSE_TRACK_BOUNDS,
  COURSE_TRACK_CENTER,
  DEFAULT_COURSE_BOUNDS,
  EVENT_META,
  MAP_POIS,
  type CourseOverlayBounds,
  type MapPOI,
} from '../data/eventData';
import type { GeoState } from '../hooks/useGeolocation';
import { distanceKm, formatDistance } from '../utils/geo';

interface CourseMapTabProps {
  geo: GeoState & {
    startWatching: () => void;
    stopWatching: () => void;
  };
}

type LayerMode = 'course' | 'blend' | 'street';

const BOUNDS_STORAGE_KEY = 'cx_worlds_ostend_course_bounds_v3';

function loadSavedBounds(): CourseOverlayBounds {
  try {
    const raw = localStorage.getItem(BOUNDS_STORAGE_KEY);
    if (!raw) return DEFAULT_COURSE_BOUNDS;
    const parsed = JSON.parse(raw) as Partial<CourseOverlayBounds>;
    if (
      typeof parsed.south === 'number' &&
      typeof parsed.west === 'number' &&
      typeof parsed.north === 'number' &&
      typeof parsed.east === 'number'
    ) {
      return parsed as CourseOverlayBounds;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_COURSE_BOUNDS;
}

const POI_COLORS: Record<MapPOI['category'], string> = {
  entrance: '#2563EB',
  course: '#8B1538',
  facility: '#0F766E',
  transit: '#D97706',
};

export function CourseMapTab({ geo }: CourseMapTabProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.ImageOverlay | null>(null);
  const poiLayerRef = useRef<L.LayerGroup | null>(null);
  const gpsMarkerRef = useRef<L.Marker | null>(null);
  const gpsCircleRef = useRef<L.Circle | null>(null);

  const [layerMode, setLayerMode] = useState<LayerMode>('course');
  const [opacity, setOpacity] = useState<number>(1);
  const [showPois, setShowPois] = useState<boolean>(false);
  const [poiFilter, setPoiFilter] = useState<'all' | MapPOI['category']>('all');
  const [showOptions, setShowOptions] = useState<boolean>(false);
  const [showAlign, setShowAlign] = useState<boolean>(false);
  const [bounds, setBounds] = useState<CourseOverlayBounds>(loadSavedBounds);
  const [followGps, setFollowGps] = useState<boolean>(false);

  const distFromVenue = useMemo(() => {
    if (!geo.position) return null;
    return distanceKm(geo.position, EVENT_META.venueCenter);
  }, [geo.position]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    const map = L.map(mapContainerRef.current, {
      center: COURSE_TRACK_CENTER,
      zoom: 16,
      minZoom: 13,
      maxZoom: 19,
      zoomSnap: 0.1,
      zoomControl: false,
      fadeAnimation: false,
      doubleClickZoom: !isTouchDevice,
    });
    map.fitBounds(COURSE_TRACK_BOUNDS, { padding: [20, 20], maxZoom: 16.5 });

    if (window.innerWidth >= 640) {
      L.control.zoom({ position: 'bottomright' }).addTo(map);
    }

    const mapboxToken = import.meta.env.VITE_MAPBOX_TOKEN as string | undefined;
    if (mapboxToken) {
      L.tileLayer(
        `https://api.mapbox.com/styles/v1/mapbox/outdoors-v12/tiles/512/{z}/{x}/{y}@2x?access_token=${mapboxToken}`,
        {
          attribution: '&copy; Mapbox &copy; OpenStreetMap',
          tileSize: 512,
          zoomOffset: -1,
          maxZoom: 19,
          keepBuffer: 4,
          updateWhenZooming: false,
        }
      ).addTo(map);
    } else {
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
        keepBuffer: 4,
        updateWhenZooming: false,
      }).addTo(map);
    }

    const imageBounds = L.latLngBounds(
      [bounds.south, bounds.west],
      [bounds.north, bounds.east]
    );

    const overlay = L.imageOverlay('./course-map.jpg', imageBounds, {
      opacity,
      interactive: false,
      zIndex: 200,
    }).addTo(map);

    const poiLayer = L.layerGroup().addTo(map);

    map.on('dragstart', () => {
      setFollowGps(false);
    });

    mapRef.current = map;
    overlayRef.current = overlay;
    poiLayerRef.current = poiLayer;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
      poiLayerRef.current = null;
      gpsMarkerRef.current = null;
      gpsCircleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (overlayRef.current) {
      overlayRef.current.setOpacity(opacity);
    }
  }, [opacity]);

  useEffect(() => {
    if (overlayRef.current) {
      overlayRef.current.setBounds(
        L.latLngBounds([bounds.south, bounds.west], [bounds.north, bounds.east])
      );
    }
    try {
      localStorage.setItem(BOUNDS_STORAGE_KEY, JSON.stringify(bounds));
    } catch {
      // ignore
    }
  }, [bounds]);

  useEffect(() => {
    const group = poiLayerRef.current;
    if (!group) return;
    group.clearLayers();
    if (!showPois) return;

    const visiblePois = MAP_POIS.filter((p) => poiFilter === 'all' || p.category === poiFilter);
    for (const poi of visiblePois) {
      const color = POI_COLORS[poi.category];
      const icon = L.divIcon({
        className: 'cx-poi-icon',
        html: `<div style="width:13px;height:13px;border-radius:9999px;background:${color};border:2px solid #ffffff;box-shadow:0 2px 5px rgba(15,23,42,0.35);"></div>`,
        iconSize: [13, 13],
        iconAnchor: [6.5, 6.5],
      });

      const distLine = geo.position
        ? `<div style="margin-top:4px;font-size:11px;color:#475569;font-weight:600;">${formatDistance(
            distanceKm(geo.position, { lat: poi.lat, lng: poi.lng })
          )} from you</div>`
        : '';

      const marker = L.marker([poi.lat, poi.lng], { icon }).bindPopup(
        `<div style="min-width:165px;max-width:215px;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:${color};">${
            poi.badge ?? poi.category
          }</div>
          <div style="font-size:13px;font-weight:700;color:#0f172a;margin-top:2px;">${poi.name}</div>
          <div style="font-size:12px;color:#475569;margin-top:3px;">${poi.description}</div>
          ${distLine}
        </div>`
      );
      marker.addTo(group);
    }
  }, [showPois, poiFilter, geo.position]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!geo.position) {
      if (gpsMarkerRef.current) {
        gpsMarkerRef.current.remove();
        gpsMarkerRef.current = null;
      }
      if (gpsCircleRef.current) {
        gpsCircleRef.current.remove();
        gpsCircleRef.current = null;
      }
      return;
    }

    const latLng: L.LatLngExpression = [geo.position.lat, geo.position.lng];

    if (!gpsCircleRef.current) {
      gpsCircleRef.current = L.circle(latLng, {
        radius: Math.min(geo.accuracy ?? 20, 150),
        color: '#2563EB',
        fillColor: '#3B82F6',
        fillOpacity: 0.14,
        weight: 1.5,
      }).addTo(map);
    } else {
      gpsCircleRef.current.setLatLng(latLng);
      gpsCircleRef.current.setRadius(Math.min(geo.accuracy ?? 20, 150));
    }

    if (!gpsMarkerRef.current) {
      const gpsIcon = L.divIcon({
        className: 'cx-gps-marker',
        html: `<div style="position:relative;width:18px;height:18px;">
          <div class="gps-dot-pulse" style="position:absolute;inset:0;border-radius:9999px;background:#3B82F6;"></div>
          <div style="position:absolute;inset:2px;border-radius:9999px;background:#2563EB;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(37,99,235,0.5);"></div>
        </div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      gpsMarkerRef.current = L.marker(latLng, { icon: gpsIcon, zIndexOffset: 1000 })
        .bindPopup('<strong>Your GPS Location</strong>')
        .addTo(map);
    } else {
      gpsMarkerRef.current.setLatLng(latLng);
    }

    if (followGps) {
      map.panTo(latLng, { animate: true });
    }
  }, [geo.position, geo.accuracy, followGps]);

  const handleModeChange = (mode: LayerMode) => {
    setLayerMode(mode);
    if (mode === 'course') setOpacity(1);
    if (mode === 'blend') setOpacity(0.65);
    if (mode === 'street') setOpacity(0);
  };

  const handleLocateClick = () => {
    if (!geo.watching) {
      geo.startWatching();
      setFollowGps(true);
    } else if (geo.position && mapRef.current) {
      setFollowGps(true);
      mapRef.current.setView([geo.position.lat, geo.position.lng], 17, { animate: true });
    }
  };

  const handleCenterVenue = () => {
    setFollowGps(false);
    mapRef.current?.fitBounds(COURSE_TRACK_BOUNDS, {
      padding: [20, 20],
      maxZoom: 16.5,
      animate: true,
    });
  };

  const nudgeBounds = (dLat: number, dLng: number) => {
    setBounds((b) => ({
      south: Number((b.south + dLat).toFixed(6)),
      north: Number((b.north + dLat).toFixed(6)),
      west: Number((b.west + dLng).toFixed(6)),
      east: Number((b.east + dLng).toFixed(6)),
    }));
  };

  const scaleBounds = (factor: number) => {
    setBounds((b) => {
      const cLat = (b.north + b.south) / 2;
      const cLng = (b.east + b.west) / 2;
      const hLat = ((b.north - b.south) / 2) * factor;
      const hLng = ((b.east - b.west) / 2) * factor;
      return {
        south: Number((cLat - hLat).toFixed(6)),
        north: Number((cLat + hLat).toFixed(6)),
        west: Number((cLng - hLng).toFixed(6)),
        east: Number((cLng + hLng).toFixed(6)),
      };
    });
  };

  return (
    <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/90 shadow-[0_12px_32px_-14px_rgba(15,23,42,0.16)] bg-slate-100 h-[calc(100dvh-6.75rem)] sm:h-[70vh] min-h-[460px]">
      {/* Full-Bleed Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Top Floating Bar: 3-way Course/Blend/Map Switcher + Options Icon */}
      <div className="absolute top-3 inset-x-3 z-[400] flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex rounded-full bg-white/92 backdrop-blur-md p-1 shadow-md border border-slate-200/90 text-xs font-semibold">
          {(
            [
              { id: 'course', label: 'Course' },
              { id: 'blend', label: 'Blend' },
              { id: 'street', label: 'Map' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleModeChange(opt.id)}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                layerMode === opt.id
                  ? 'bg-[#8B1538] text-white shadow-xs'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowOptions((v) => !v)}
          aria-label="Map options"
          className={`pointer-events-auto inline-flex items-center justify-center w-9 h-9 rounded-full shadow-md border backdrop-blur-md transition-colors cursor-pointer ${
            showOptions
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white/92 text-slate-700 border-slate-200/90 hover:bg-white'
          }`}
        >
          {showOptions ? <X className="w-4 h-4" /> : <SlidersHorizontal className="w-4 h-4" />}
        </button>
      </div>

      {/* Collapsible Floating Options Panel */}
      {showOptions && (
        <div className="absolute top-14 left-3 right-3 sm:left-auto sm:w-80 z-[410] rounded-2xl bg-white/96 backdrop-blur-lg border border-slate-200 shadow-xl p-3.5 space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#8B1538]" />
                Course Overlay
              </span>
              <span className="font-bold text-slate-500 tabular-nums">
                {Math.round(opacity * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              value={opacity}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                setOpacity(val);
                if (val === 0) setLayerMode('street');
                else if (val >= 0.9) setLayerMode('course');
                else setLayerMode('blend');
              }}
              className="w-full accent-[#8B1538] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              aria-label="Course map overlay opacity"
            />
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700">Venue Pins</span>
              <button
                onClick={() => setShowPois((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  showPois ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {showPois ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                {showPois ? 'Shown' : 'Hidden'}
              </button>
            </div>
            {showPois && (
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All', dot: '#64748B' },
                    { id: 'entrance', label: 'Entrances', dot: POI_COLORS.entrance },
                    { id: 'course', label: 'Course', dot: POI_COLORS.course },
                    { id: 'facility', label: 'Facilities', dot: POI_COLORS.facility },
                    { id: 'transit', label: 'Transit', dot: POI_COLORS.transit },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    onClick={() => setPoiFilter(chip.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium border cursor-pointer ${
                      poiFilter === chip.id
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: chip.dot }}
                    />
                    {chip.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              onClick={() => {
                setShowAlign((v) => !v);
                if (!showAlign && opacity < 0.2) {
                  setLayerMode('blend');
                  setOpacity(0.65);
                }
              }}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <span>Fine-Tune Overlay Alignment</span>
              <span className="text-[11px] text-[#8B1538]">{showAlign ? 'Hide' : 'Adjust'}</span>
            </button>
            {showAlign && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
                <button
                  onClick={() => nudgeBounds(0.00008, 0)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  ↑ N
                </button>
                <button
                  onClick={() => nudgeBounds(-0.00008, 0)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  ↓ S
                </button>
                <button
                  onClick={() => nudgeBounds(0, -0.00012)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  ← W
                </button>
                <button
                  onClick={() => nudgeBounds(0, 0.00012)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  → E
                </button>
                <button
                  onClick={() => scaleBounds(1.02)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  +
                </button>
                <button
                  onClick={() => scaleBounds(0.98)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  −
                </button>
                <button
                  onClick={() => setBounds(DEFAULT_COURSE_BOUNDS)}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 cursor-pointer ml-auto"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating GPS & Re-Center Buttons */}
      <div className="absolute bottom-7 right-3 z-[400] flex flex-col gap-2">
        <button
          onClick={handleCenterVenue}
          aria-label="Center on Ostend course"
          title="Center on Ostend course"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-700 border border-slate-200 shadow-md transition-colors cursor-pointer"
        >
          <Crosshair className="w-4 h-4 text-[#8B1538]" />
        </button>
        <button
          onClick={handleLocateClick}
          aria-label="Locate me with GPS"
          title="Locate me with GPS"
          className={`inline-flex items-center justify-center w-11 h-11 rounded-full shadow-md border transition-colors cursor-pointer ${
            geo.watching && geo.position
              ? 'bg-blue-600 text-white border-blue-700'
              : 'bg-white/95 text-slate-800 border-slate-200 hover:bg-white'
          }`}
        >
          <LocateFixed className={`w-5 h-5 ${geo.loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* GPS Status Pill */}
      {(geo.position || geo.error) && (
        <div className="absolute bottom-7 left-3 right-16 z-[400] pointer-events-none">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/94 backdrop-blur-md border border-slate-200 px-3 py-1.5 text-xs shadow-sm pointer-events-auto max-w-full">
            {geo.error ? (
              <span className="text-red-600 font-medium truncate">{geo.error}</span>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                <span className="text-slate-800 font-medium truncate">
                  {distFromVenue !== null && distFromVenue < 0.55
                    ? 'At Wellington Hippodrome & Beach'
                    : distFromVenue !== null
                      ? `${formatDistance(distFromVenue)} from venue`
                      : 'GPS active'}
                  {geo.accuracy ? ` (±${Math.round(geo.accuracy)}m)` : ''}
                </span>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
