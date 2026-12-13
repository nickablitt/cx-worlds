import { useCallback, useEffect, useRef, useState } from 'react';
import type { LatLng } from '../utils/geo';

export interface GeoState {
  position: LatLng | null;
  accuracy: number | null;
  heading: number | null;
  error: string | null;
  loading: boolean;
  watching: boolean;
  lastUpdated: number | null;
}

type DeviceOrientationEventWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};

type WebkitDeviceOrientationEvent = DeviceOrientationEvent & {
  webkitCompassHeading?: number;
};

function getScreenOrientationAngle(): number {
  if (typeof window === 'undefined') return 0;
  if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
    return window.screen.orientation.angle;
  }
  const legacy = (window as Window & { orientation?: number }).orientation;
  return typeof legacy === 'number' ? legacy : 0;
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    position: null,
    accuracy: null,
    heading: null,
    error: null,
    loading: false,
    watching: false,
    lastUpdated: null,
  });

  const watchIdRef = useRef<number | null>(null);
  const compassActiveRef = useRef(false);
  const hasAbsoluteRef = useRef(false);
  const smoothedHeadingRef = useRef<number | null>(null);
  const lastEmitRef = useRef<number>(0);
  const compassCleanupRef = useRef<(() => void) | null>(null);

  const stopCompass = useCallback(() => {
    if (compassCleanupRef.current) {
      compassCleanupRef.current();
      compassCleanupRef.current = null;
    }
    compassActiveRef.current = false;
    hasAbsoluteRef.current = false;
    smoothedHeadingRef.current = null;
  }, []);

  const attachCompassListeners = useCallback(() => {
    if (compassCleanupRef.current || typeof window === 'undefined') return;

    const handleOrientation = (ev: Event, isAbsoluteEvent: boolean) => {
      const e = ev as WebkitDeviceOrientationEvent;
      let rawHeading: number | null = null;

      if (typeof e.webkitCompassHeading === 'number' && !Number.isNaN(e.webkitCompassHeading)) {
        // iOS Safari / Chrome on iOS: already clockwise degrees from magnetic north
        rawHeading = e.webkitCompassHeading;
      } else if (typeof e.alpha === 'number' && !Number.isNaN(e.alpha)) {
        if (isAbsoluteEvent) {
          hasAbsoluteRef.current = true;
        } else if (hasAbsoluteRef.current) {
          // Prefer deviceorientationabsolute once we know the browser supports it
          return;
        }
        // Android: alpha is counter-clockwise; convert to clockwise compass heading
        if (isAbsoluteEvent || e.absolute === true) {
          rawHeading = (360 - e.alpha + getScreenOrientationAngle()) % 360;
        }
      }

      if (rawHeading === null) return;
      rawHeading = ((rawHeading % 360) + 360) % 360;
      compassActiveRef.current = true;

      // Circular low-pass filter to reduce magnetometer jitter without 359->0 wrap jumps
      const prev = smoothedHeadingRef.current;
      let next: number;
      if (prev === null) {
        next = rawHeading;
      } else {
        const delta = ((rawHeading - prev + 540) % 360) - 180;
        if (Math.abs(delta) < 1.2) return;
        next = ((prev + delta * 0.28) % 360 + 360) % 360;
      }
      smoothedHeadingRef.current = next;

      const now = performance.now();
      if (now - lastEmitRef.current < 55) return;
      lastEmitRef.current = now;

      setState((prevState) => ({ ...prevState, heading: next }));
    };

    const onAbs = (e: Event) => handleOrientation(e, true);
    const onRel = (e: Event) => handleOrientation(e, false);

    window.addEventListener('deviceorientationabsolute', onAbs, true);
    window.addEventListener('deviceorientation', onRel, true);

    compassCleanupRef.current = () => {
      window.removeEventListener('deviceorientationabsolute', onAbs, true);
      window.removeEventListener('deviceorientation', onRel, true);
    };
  }, []);

  const startCompass = useCallback(() => {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) return;
    const DOE = window.DeviceOrientationEvent as DeviceOrientationEventWithPermission;
    if (typeof DOE.requestPermission === 'function') {
      // Must be invoked synchronously inside the user tap gesture on iOS 13+
      DOE.requestPermission()
        .then((res) => {
          if (res === 'granted') attachCompassListeners();
        })
        .catch(() => {
          // User denied or unsupported — GPS dot still works without arrow
        });
    } else {
      attachCompassListeners();
    }
  }, [attachCompassListeners]);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    stopCompass();
    setState((prev) => ({ ...prev, watching: false, loading: false, heading: null }));
  }, [stopCompass]);

  const startWatching = useCallback(() => {
    // Request/start phone compass immediately inside the click/tap gesture
    startCompass();

    if (!('geolocation' in navigator)) {
      setState((prev) => ({
        ...prev,
        error: 'Geolocation is not supported by this browser.',
        loading: false,
        watching: false,
      }));
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setState((prev) => ({ ...prev, loading: true, error: null, watching: true }));

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        setState((prev) => {
          const gpsHeading =
            typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)
              ? pos.coords.heading
              : null;
          return {
            position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
            accuracy: pos.coords.accuracy,
            heading: compassActiveRef.current ? prev.heading : gpsHeading,
            error: null,
            loading: false,
            watching: true,
            lastUpdated: Date.now(),
          };
        });
      },
      (err) => {
        let message = 'Unable to get your location.';
        if (err.code === err.PERMISSION_DENIED) {
          message = 'Location permission denied. Enable location access in your browser settings.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          message = 'GPS signal unavailable. Try moving to an open area.';
        } else if (err.code === err.TIMEOUT) {
          message = 'Location request timed out. Tap Locate again.';
        }
        setState((prev) => ({
          ...prev,
          error: message,
          loading: false,
        }));
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000,
      }
    );
  }, [startCompass]);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      stopCompass();
    };
  }, [stopCompass]);

  return { ...state, startWatching, stopWatching };
}
