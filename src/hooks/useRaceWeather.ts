import { useEffect, useState } from 'react';
import { EVENT_DAYS, EVENT_META, type DayId } from '../data/eventData';

export interface HourlySlot {
  time: string;
  tempC: number;
  precipProb: number;
  windKmh: number;
  weatherCode: number;
}

export interface DayWeather {
  dayId: DayId;
  date: string;
  label: string;
  tempMinC: number;
  tempMaxC: number;
  precipProbMax: number;
  precipSumMm: number;
  windMaxKmh: number;
  weatherCode: number;
  hourly: HourlySlot[];
}

export interface RaceWeatherData {
  mode: 'forecast' | 'seasonal';
  days: DayWeather[];
  currentTempC?: number;
  currentWindKmh?: number;
  currentWeatherCode?: number;
  fetchedAt: number;
}

const CACHE_KEY = 'cx_worlds_ostend_weather_v1';

interface OpenMeteoResponse {
  current?: {
    temperature_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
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
  return { label: 'Breezy North Sea weather', kind: 'cloud' };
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
          `&current=temperature_2m,wind_speed_10m,weather_code` +
          `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max` +
          `&hourly=temperature_2m,precipitation_probability,wind_speed_10m,weather_code` +
          `&wind_speed_unit=kmh&timezone=Europe%2FBrussels&forecast_days=16`;

        const res = await fetch(url);
        if (!res.ok) throw new Error(`Weather API error (${res.status})`);
        const json = (await res.json()) as OpenMeteoResponse;

        const keyHours = ['09:00', '11:00', '13:00', '15:00', '16:00'];
        const matchedDays: DayWeather[] = [];

        if (json.daily) {
          for (const evDay of EVENT_DAYS) {
            const dayIdx = json.daily.time.indexOf(evDay.dateIso);
            if (dayIdx === -1) continue;
            const hourly: HourlySlot[] = [];
            if (json.hourly) {
              for (const hh of keyHours) {
                const stamp = `${evDay.dateIso}T${hh}`;
                const idx = json.hourly.time.indexOf(stamp);
                if (idx !== -1) {
                  hourly.push({
                    time: hh,
                    tempC: Math.round(json.hourly.temperature_2m[idx]),
                    precipProb: Math.round(json.hourly.precipitation_probability[idx] ?? 0),
                    windKmh: Math.round(json.hourly.wind_speed_10m[idx] ?? 0),
                    weatherCode: json.hourly.weather_code[idx] ?? 3,
                  });
                }
              }
            }
            matchedDays.push({
              dayId: evDay.id,
              date: evDay.dateIso,
              label: evDay.shortLabel,
              tempMinC: Math.round(json.daily.temperature_2m_min[dayIdx]),
              tempMaxC: Math.round(json.daily.temperature_2m_max[dayIdx]),
              precipProbMax: Math.round(json.daily.precipitation_probability_max[dayIdx] ?? 0),
              precipSumMm: Number((json.daily.precipitation_sum[dayIdx] ?? 0).toFixed(1)),
              windMaxKmh: Math.round(json.daily.wind_speed_10m_max[dayIdx] ?? 0),
              weatherCode: json.daily.weather_code[dayIdx] ?? 3,
              hourly,
            });
          }
        }

        const parsed: RaceWeatherData =
          matchedDays.length > 0
            ? {
                mode: 'forecast',
                days: matchedDays,
                currentTempC: json.current ? Math.round(json.current.temperature_2m) : undefined,
                currentWindKmh: json.current ? Math.round(json.current.wind_speed_10m) : undefined,
                currentWeatherCode: json.current?.weather_code,
                fetchedAt: Date.now(),
              }
            : {
                mode: 'seasonal',
                days: [
                  {
                    dayId: 'fri',
                    date: '2027-01-29',
                    label: 'Fri 29 Jan',
                    tempMinC: 2,
                    tempMaxC: 6,
                    precipProbMax: 45,
                    precipSumMm: 2.0,
                    windMaxKmh: 28,
                    weatherCode: 3,
                    hourly: [],
                  },
                  {
                    dayId: 'sat',
                    date: '2027-01-30',
                    label: 'Sat 30 Jan',
                    tempMinC: 2,
                    tempMaxC: 6,
                    precipProbMax: 45,
                    precipSumMm: 2.0,
                    windMaxKmh: 30,
                    weatherCode: 3,
                    hourly: [],
                  },
                  {
                    dayId: 'sun',
                    date: '2027-01-31',
                    label: 'Sun 31 Jan',
                    tempMinC: 2,
                    tempMaxC: 6,
                    precipProbMax: 45,
                    precipSumMm: 2.0,
                    windMaxKmh: 30,
                    weatherCode: 3,
                    hourly: [],
                  },
                ],
                currentTempC: json.current ? Math.round(json.current.temperature_2m) : undefined,
                currentWindKmh: json.current ? Math.round(json.current.wind_speed_10m) : undefined,
                currentWeatherCode: json.current?.weather_code,
                fetchedAt: Date.now(),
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
          setError(err instanceof Error ? err.message : 'Unable to load Ostend weather.');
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
