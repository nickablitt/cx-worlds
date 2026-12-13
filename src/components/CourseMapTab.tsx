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

// Tight WGS84 bounds around the Ostend Wellington Racecourse & Beach circuit
const COURSE_TRACK_BOUNDS: L.LatLngBoundsExpression = [
  [51.2215, 2.8976],
  [51.2283, 2.9056],
];
const COURSE_TRACK_CENTER: L.LatLngExpression = [51.2249, 2.9016];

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
  course: '#123849',
  facility: '#0F766E',
  transit: '#C85A34',
};

export function CourseMapTab({ geo }: CourseMapTabProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const overlayRef = useRef<L.ImageOverlay | null>(null);
  const poiLayerRef = useRef<L.LayerGroup | null>(null);
  const gpsMarkerRef = useRef<L.Marker | null>(null);
  const gpsCircleRef = useRef<L.Circle | null>(null);
  const headingAngleRef = useRef<number | null>(null);

  const [layerMode, setLayerMode] = useState<LayerMode>('course');
  const [opacity, setOpacity] = useState<number>(1);
  const [showPois, setShowPois] = useState<boolean>(false);
  const [poiFilter, setPoiFilter] = useState<'all' | MapPOI['category']>('all');
  const [showOptions, setShowOptions] = useState<boolean>(false);
  const [showAlign, setShowAlign] = useState<boolean>(false);
  const [bounds, setBounds] = useState<CourseOverlayBounds>(loadSavedBounds);
  const [followGps, setFollowGps] = useState<boolean>(false);

  const distFromPark = useMemo(() => {
    if (!geo.position) return null;
    return distanceKm(geo.position, EVENT_META.venueCenter);
  }, [geo.position]);

  // Initialize Leaflet map once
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
    map.fitBounds(COURSE_TRACK_BOUNDS, { padding: [20, 20], maxZoom: 17 });

    // Show +/- zoom controls on desktop; mobile relies on clean pinch-to-zoom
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

    // Google Maps-style one-handed zoom: tap, then tap-and-hold & drag down (zoom in) / up (zoom out)
    // Uses Leaflet's own native TouchZoom pipeline (_moveStart -> _move(pinch) -> _animateZoom)
    // so scaled tiles stay visible underneath while crisp new tiles load with zero blank gap.
    type LeafletInternalMap = L.Map & {
      _moveStart: (zoomChanged?: boolean, noMoveStart?: boolean) => void;
      _move: (center: L.LatLng, zoom: number, data?: Record<string, unknown>) => void;
      _animateZoom: (
        center: L.LatLng,
        zoom: number,
        startAnim?: boolean,
        noUpdate?: boolean | number
      ) => void;
      _limitZoom: (zoom: number) => number;
    };
    const internalMap = map as LeafletInternalMap;
    const container = map.getContainer();
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;
    let touchStartTime = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let oneHandZoomActive = false;
    let oneHandZoomMoved = false;
    let oneHandStartY = 0;
    let oneHandStartZoom = 16;
    let oneHandTargetZoom = 16;
    let oneHandCenter: L.LatLng = map.getCenter();
    let zoomRafId = 0;

    const finishOneHandZoom = (commit: boolean) => {
      if (zoomRafId) {
        window.cancelAnimationFrame(zoomRafId);
        zoomRafId = 0;
      }
      map.dragging.enable();
      if (commit && oneHandZoomMoved) {
        internalMap._animateZoom(
          oneHandCenter,
          internalMap._limitZoom(oneHandTargetZoom),
          true,
          map.options.zoomSnap
        );
      } else if (!commit && oneHandZoomMoved) {
        internalMap._animateZoom(oneHandCenter, oneHandStartZoom, true, map.options.zoomSnap);
      }
      oneHandZoomActive = false;
      oneHandZoomMoved = false;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) {
        if (oneHandZoomActive) {
          finishOneHandZoom(false);
        }
        lastTapTime = 0;
        return;
      }
      const t = e.touches[0];
      const now = Date.now();
      touchStartTime = now;
      touchStartX = t.clientX;
      touchStartY = t.clientY;

      const dt = now - lastTapTime;
      const dist = Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY);
      if (dt > 0 && dt < 340 && dist < 48) {
        oneHandZoomActive = true;
        oneHandZoomMoved = false;
        oneHandStartY = t.clientY;
        oneHandStartZoom = map.getZoom();
        oneHandTargetZoom = oneHandStartZoom;
        oneHandCenter = map.getCenter();
        map.dragging.disable();
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!oneHandZoomActive) return;
      if (e.touches.length !== 1) {
        finishOneHandZoom(false);
        return;
      }
      const t = e.touches[0];
      const dy = t.clientY - oneHandStartY;
      if (!oneHandZoomMoved && Math.abs(dy) > 6) {
        oneHandZoomMoved = true;
        internalMap._moveStart(true, false);
      }
      if (oneHandZoomMoved) {
        e.preventDefault();
        oneHandTargetZoom = Math.max(
          map.getMinZoom(),
          Math.min(map.getMaxZoom(), oneHandStartZoom + dy / 110)
        );
        if (!zoomRafId) {
          zoomRafId = window.requestAnimationFrame(() => {
            zoomRafId = 0;
            internalMap._move(oneHandCenter, oneHandTargetZoom, { pinch: true, round: false });
          });
        }
      }
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (oneHandZoomActive) {
        if (oneHandZoomMoved) {
          finishOneHandZoom(true);
        } else {
          finishOneHandZoom(false);
          // Plain double-tap without drag: zoom in +1 smoothly at tap point
          const rect = container.getBoundingClientRect();
          const pt = L.point(touchStartX - rect.left, touchStartY - rect.top);
          const latLng = map.containerPointToLatLng(pt);
          map.setView(latLng, Math.min(map.getMaxZoom(), map.getZoom() + 1), { animate: true });
        }
        lastTapTime = 0;
        return;
      }

      if (e.changedTouches.length === 1 && e.touches.length === 0) {
        const t = e.changedTouches[0];
        const dt = Date.now() - touchStartTime;
        const dist = Math.hypot(t.clientX - touchStartX, t.clientY - touchStartY);
        if (dt < 240 && dist < 16) {
          lastTapTime = Date.now();
          lastTapX = t.clientX;
          lastTapY = t.clientY;
        } else {
          lastTapTime = 0;
        }
      }
    };

    const onTouchCancel = () => {
      if (oneHandZoomActive) {
        finishOneHandZoom(false);
      }
    };

    // Smooth Windows/macOS trackpad pinch-to-zoom (synthetic wheel events with ctrlKey)
    // Uses the same continuous Leaflet TouchZoom pipeline so trackpad pinch zooms fluidly
    // around the cursor instead of taking tiny 0.1-step Leaflet ScrollWheelZoom jumps.
    let trackpadPinchActive = false;
    let trackpadZoom = map.getZoom();
    let trackpadCenter: L.LatLng = map.getCenter();
    let trackpadAnchorLatLng: L.LatLng = map.getCenter();
    let trackpadAnchorOffset: L.Point = L.point(0, 0);
    let trackpadRafId = 0;
    let trackpadEndTimer = 0;

    const finishTrackpadPinch = () => {
      if (trackpadEndTimer) {
        window.clearTimeout(trackpadEndTimer);
        trackpadEndTimer = 0;
      }
      if (trackpadRafId) {
        window.cancelAnimationFrame(trackpadRafId);
        trackpadRafId = 0;
      }
      if (!trackpadPinchActive) return;
      trackpadPinchActive = false;
      internalMap._animateZoom(
        trackpadCenter,
        internalMap._limitZoom(trackpadZoom),
        true,
        map.options.zoomSnap
      );
    };

    const onTrackpadWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();

      const rawDelta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (rawDelta === 0) return;

      const cursorPoint = map.mouseEventToContainerPoint(e);
      const halfSize = map.getSize().divideBy(2);

      if (!trackpadPinchActive) {
        trackpadPinchActive = true;
        trackpadZoom = map.getZoom();
        trackpadCenter = map.getCenter();
        trackpadAnchorLatLng = map.containerPointToLatLng(cursorPoint);
        trackpadAnchorOffset = cursorPoint.subtract(halfSize);
        internalMap._moveStart(true, false);
      }

      const zoomStep = Math.max(-0.35, Math.min(0.35, -rawDelta * 0.012));
      trackpadZoom = Math.max(
        map.getMinZoom(),
        Math.min(map.getMaxZoom(), trackpadZoom + zoomStep)
      );

      const projectedAnchor = map.project(trackpadAnchorLatLng, trackpadZoom);
      trackpadCenter = map.unproject(projectedAnchor.subtract(trackpadAnchorOffset), trackpadZoom);

      if (!trackpadRafId) {
        trackpadRafId = window.requestAnimationFrame(() => {
          trackpadRafId = 0;
          if (!trackpadPinchActive) return;
          internalMap._move(trackpadCenter, trackpadZoom, { pinch: true, round: false });
        });
      }

      if (trackpadEndTimer) {
        window.clearTimeout(trackpadEndTimer);
      }
      trackpadEndTimer = window.setTimeout(finishTrackpadPinch, 110);
    };

    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onTouchEnd, { passive: true });
    container.addEventListener('touchcancel', onTouchCancel, { passive: true });
    container.addEventListener('wheel', onTrackpadWheel, { capture: true, passive: false });

    mapRef.current = map;
    overlayRef.current = overlay;
    poiLayerRef.current = poiLayer;

    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      if (trackpadEndTimer) window.clearTimeout(trackpadEndTimer);
      if (trackpadRafId) window.cancelAnimationFrame(trackpadRafId);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      container.removeEventListener('touchcancel', onTouchCancel);
      container.removeEventListener('wheel', onTrackpadWheel, { capture: true });
      map.remove();
      mapRef.current = null;
      overlayRef.current = null;
      poiLayerRef.current = null;
      gpsMarkerRef.current = null;
      gpsCircleRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update overlay opacity
  useEffect(() => {
    if (overlayRef.current) {
      overlayRef.current.setOpacity(opacity);
    }
  }, [opacity]);

  // Update overlay bounds when calibrated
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

  // Render POI pins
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

  // Update GPS dot and accuracy ring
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
        html: `<div style="position:relative;width:52px;height:52px;">
          <div class="cx-gps-heading" style="position:absolute;inset:0;opacity:0;transform:rotate(0deg);transition:transform 90ms linear,opacity 180ms ease;pointer-events:none;">
            <svg viewBox="0 0 52 52" width="52" height="52" style="display:block;overflow:visible;">
              <defs>
                <radialGradient id="cx-gps-cone" cx="50%" cy="50%" r="50%">
                  <stop offset="18%" stop-color="#2563EB" stop-opacity="0.42" />
                  <stop offset="100%" stop-color="#3B82F6" stop-opacity="0" />
                </radialGradient>
              </defs>
              <path d="M26 26 L11 4 A26 26 0 0 1 41 4 Z" fill="url(#cx-gps-cone)" />
              <path d="M26 7.5 L31.2 16.5 L26 14.5 L20.8 16.5 Z" fill="#2563EB" stroke="#ffffff" stroke-width="1.6" stroke-linejoin="round" />
            </svg>
          </div>
          <div style="position:absolute;left:17px;top:17px;width:18px;height:18px;">
            <div class="gps-dot-pulse" style="position:absolute;inset:0;border-radius:9999px;background:#3B82F6;"></div>
            <div style="position:absolute;inset:2px;border-radius:9999px;background:#2563EB;border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(37,99,235,0.5);"></div>
          </div>
        </div>`,
        iconSize: [52, 52],
        iconAnchor: [26, 26],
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

  // Rotate the compass arrow on the blue GPS dot smoothly without rebuilding the marker
  useEffect(() => {
    const marker = gpsMarkerRef.current;
    if (!marker) return;
    const el = marker.getElement()?.querySelector('.cx-gps-heading') as HTMLElement | null;
    if (!el) return;

    if (geo.heading === null || Number.isNaN(geo.heading)) {
      el.style.opacity = '0';
      headingAngleRef.current = null;
      return;
    }

    if (headingAngleRef.current === null) {
      headingAngleRef.current = geo.heading;
    } else {
      const currentMod = ((headingAngleRef.current % 360) + 360) % 360;
      const delta = ((geo.heading - currentMod + 540) % 360) - 180;
      headingAngleRef.current += delta;
    }

    el.style.opacity = '1';
    el.style.transform = `rotate(${headingAngleRef.current.toFixed(1)}deg)`;
  }, [geo.heading, geo.position]);

  const handleModeChange = (mode: LayerMode) => {
    setLayerMode(mode);
    if (mode === 'course') setOpacity(1);
    if (mode === 'blend') setOpacity(0.58);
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

  const handleCenterPark = () => {
    setFollowGps(false);
    mapRef.current?.fitBounds(COURSE_TRACK_BOUNDS, {
      padding: [20, 20],
      maxZoom: 17,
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

      {/* Minimal Top Floating Bar: 3-way Course/Blend/Map Switcher + Options Icon */}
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
                  ? 'bg-[#123849] text-white shadow-xs'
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

      {/* Collapsible Floating Options Panel (Opacity, Pins, Align) */}
      {showOptions && (
        <div className="absolute top-14 left-3 right-3 sm:left-auto sm:w-80 z-[410] rounded-2xl bg-white/96 backdrop-blur-lg border border-slate-200 shadow-xl p-3.5 space-y-3">
          {/* Opacity Slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#123849]" />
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
                else if (val >= 0.85) setLayerMode('course');
                else setLayerMode('blend');
              }}
              className="w-full accent-[#123849] h-1.5 bg-slate-200 rounded-lg cursor-pointer"
              aria-label="Course map overlay opacity"
            />
          </div>

          {/* Pins Toggle & Filters */}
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

          {/* Optional Fine-Tune Alignment */}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <button
              onClick={() => {
                setShowAlign((v) => !v);
                if (!showAlign && opacity < 0.2) {
                  setLayerMode('blend');
                  setOpacity(0.6);
                }
              }}
              className="w-full flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <span>Fine-Tune Overlay Alignment</span>
              <span className="text-[11px] text-[#123849]">{showAlign ? 'Hide' : 'Adjust'}</span>
            </button>
            {showAlign && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs pt-1">
                <button
                  onClick={() => nudgeBounds(0.00006, 0)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  ↑ N
                </button>
                <button
                  onClick={() => nudgeBounds(-0.00006, 0)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  ↓ S
                </button>
                <button
                  onClick={() => nudgeBounds(0, -0.0001)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  ← W
                </button>
                <button
                  onClick={() => nudgeBounds(0, 0.0001)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  → E
                </button>
                <button
                  onClick={() => scaleBounds(1.015)}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 cursor-pointer"
                >
                  +
                </button>
                <button
                  onClick={() => scaleBounds(0.985)}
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

      {/* Compact Floating GPS & Re-Center Buttons (Bottom-Right) */}
      <div className="absolute bottom-7 right-3 z-[400] flex flex-col gap-2">
        <button
          onClick={handleCenterPark}
          aria-label="Center on course"
          title="Center on course"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/95 hover:bg-white text-slate-700 border border-slate-200 shadow-md transition-colors cursor-pointer"
        >
          <Crosshair className="w-4 h-4 text-[#123849]" />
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

      {/* Compact GPS Status Pill (only shown when GPS active or error) */}
      {(geo.position || geo.error) && (
        <div className="absolute bottom-7 left-3 right-16 z-[400] pointer-events-none">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/94 backdrop-blur-md border border-slate-200 px-3 py-1.5 text-xs shadow-sm pointer-events-auto max-w-full">
            {geo.error ? (
              <span className="text-red-600 font-medium truncate">{geo.error}</span>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                <span className="text-slate-800 font-medium truncate">
                  {distFromPark !== null && distFromPark < 0.55
                    ? 'At Wellington Hippodrome & Beach'
                    : distFromPark !== null
                      ? `${formatDistance(distFromPark)} from venue`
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
