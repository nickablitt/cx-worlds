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

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setState((prev) => ({ ...prev, watching: false, loading: false }));
  }, []);

  const startWatching = useCallback(() => {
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
        setState({
          position: { lat: pos.coords.latitude, lng: pos.coords.longitude },
          accuracy: pos.coords.accuracy,
          heading: pos.coords.heading,
          error: null,
          loading: false,
          watching: true,
          lastUpdated: Date.now(),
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
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return { ...state, startWatching, stopWatching };
}
