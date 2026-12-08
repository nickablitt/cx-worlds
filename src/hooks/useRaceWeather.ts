import { useEffect, useState } from 'react';
import { EVENT_META } from '../data/eventData';

export interface HourlySlot {
  time: string;
  tempC: number;
  precipProb: number;
  windMph: number;
  weatherCode: number;
}

export interface RaceWeatherData {
  date: string;
  tempMinC: number;
  tempMaxC: number;
  precipProbMax: number;
  precipSumMm: number;
  windMaxMph: number;
  weatherCode: number;
  hourly: HourlySlot[];
  fetchedAt: number;
  isSeasonalEstimate?: boolean;
}

const CACHE_KEY = 'cx_worlds_ostend_weather_v2';

interface OpenMeteoResponse {
  daily?: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: number[];
    precipitation_sum: number[];
    wind_speed_10m_max: number[];
  };
  hourly?: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: number[];
    wind_speed_10m: number[];
    weather_code: number[];
  };
}

export function describeWmoCode(code: number): {
  label: string;
  kind: 'sun' | 'cloud' | 'rain' | 'snow' | 'storm';
} {
  if (code === 0) return { label: 'Clear skies', kind: 'sun' };
  if (code <= 2) return { label: 'Partly cloudy', kind: 'sun' };
  if (code === 3) return { label: 'Overcast', kind: 'cloud' };
  if (code === 45 || code === 48) return { label: 'Coastal mist', kind: 'cloud' };
  if (code >= 51 && code <= 57) return { label: 'Light drizzle', kind: 'rain' };
  if (code >= 61 && code <= 67) return { label: 'Rain', kind: 'rain' };
  if (code >= 71 && code <= 77) return { label: 'Snow / Sleet', kind: 'snow' };
  if (code >= 80 && code <= 82) return { label: 'Coastal showers', kind: 'rain' };
  if (code >= 85 && code <= 86) return { label: 'Snow showers', kind: 'snow' };
  if (code >= 95) return { label: 'Thunderstorms', kind: 'storm' };
  return { label: 'Mixed winter weather', kind: 'cloud' };
}

function loadCached(): RaceWeatherData | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as RaceWeatherData;
  } catch {
    return null;
  }
}

export function useRaceWeather() {
  const [data, setData] = useState<RaceWeatherData | null>(() => loadCached());
  const [loading, setLoading] = useState<boolean>(!loadCached());
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchForecast() {
      if (!navigator.onLine) {
        setLoading(false);
        return;
      }
      try {
        const { lat, lng } = EVENT_META.venueCenter;
        const url =
          `https://api.open-meteo.com/v1/forecast` +
          `?latitude=${lat}&longitude=${lng}` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max` +
          `&hourly=temperature_2m,precipitation_probability,wind_speed_10m,weather_code` +
          `&wind_speed_unit=mph&timezone=Europe%2FBrussels&forecast_days=16`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather API error (${res.status})`);
        const json = (await res.json()) as OpenMeteoResponse;

        const targetDate = '2027-01-30';
        const dayIdx = json.daily?.time.indexOf(targetDate) ?? -1;

        const parsed: RaceWeatherData =
          dayIdx !== -1 && json.daily
            ? {
                date: targetDate,
                tempMinC: Math.round(json.daily.temperature_2m_min[dayIdx]),
                tempMaxC: Math.round(json.daily.temperature_2m_max[dayIdx]),
                precipProbMax: Math.round(json.daily.precipitation_probability_max[dayIdx] ?? 0),
                precipSumMm: Number((json.daily.precipitation_sum[dayIdx] ?? 0).toFixed(1)),
                windMaxMph: Math.round(json.daily.wind_speed_10m_max[dayIdx] ?? 0),
                weatherCode: json.daily.weather_code[dayIdx] ?? 3,
                hourly: ['09:00', '11:00', '13:00', '15:00', '16:00']
                  .map((hh) => {
                    const idx = json.hourly?.time.indexOf(`${targetDate}T${hh}`) ?? -1;
                    if (idx === -1 || !json.hourly) return null;
                    return {
                      time: hh,
                      tempC: Math.round(json.hourly.temperature_2m[idx]),
                      precipProb: Math.round(json.hourly.precipitation_probability[idx] ?? 0),
                      windMph: Math.round(json.hourly.wind_speed_10m[idx] ?? 0),
                      weatherCode: json.hourly.weather_code[idx] ?? 3,
                    };
                  })
                  .filter((x): x is HourlySlot => x !== null),
                fetchedAt: Date.now(),
              }
            : {
                date: targetDate,
                tempMinC: 2,
                tempMaxC: 6,
                precipProbMax: 45,
                precipSumMm: 2.0,
                windMaxMph: 18,
                weatherCode: 3,
                hourly: [],
                fetchedAt: Date.now(),
                isSeasonalEstimate: true,
              };

        if (!cancelled) {
          setData(parsed);
          setError(null);
          try {
            localStorage.setItem(CACHE_KEY, JSON.stringify(parsed));
          } catch {
            // ignore storage errors
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load live forecast.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void fetchForecast();
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, loading, error };
}
