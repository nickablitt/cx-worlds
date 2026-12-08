import { useState } from 'react';
import {
  ChevronDown,
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  Sun,
  Wind,
} from 'lucide-react';
import type { DayId } from '../data/eventData';
import { describeWmoCode, useRaceWeather } from '../hooks/useRaceWeather';

interface WeatherWidgetProps {
  compact?: boolean;
  selectedDayId?: DayId;
}

export function WeatherWidget({ compact = false, selectedDayId }: WeatherWidgetProps) {
  const { data, loading, error } = useRaceWeather();
  const [expanded, setExpanded] = useState(false);

  if (loading && !data) {
    return (
      <div className="card-surface rounded-3xl p-4 sm:p-5 animate-pulse">
        <div className="h-4 w-40 bg-slate-200 rounded-md" />
        <div className="h-12 w-full bg-slate-100 rounded-xl mt-3" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="card-surface rounded-2xl p-4 text-xs text-slate-500">
        {error ?? 'Live Ostend coastal weather will appear here when online.'}
      </div>
    );
  }

  const activeDay =
    data.days.find((d) => d.dayId === selectedDayId) ?? data.days[1] ?? data.days[0];
  const summary = describeWmoCode(activeDay.weatherCode);

  const coastalTip =
    data.mode === 'seasonal'
      ? 'Late January on the Belgian North Sea coast averages 2°–6°C with brisk onshore winds across the beach sand. Live 16-day race-weekend forecast activates mid-January.'
      : activeDay.precipProbMax >= 50 || activeDay.precipSumMm >= 2
        ? 'Wet and windswept North Sea forecast — waterproof shell, warm hat, and sand/mud-ready boots strongly advised.'
        : activeDay.windMaxKmh >= 35
          ? 'Strong coastal gusts expected along the Zeedijk and beach loop — pack windproof layers.'
          : 'Crisp winter North Sea conditions — dress in warm layers and sturdy footwear for deep beach sand and damp turf.';

  return (
    <section className="card-surface rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        className="w-full text-left p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-black/[0.015] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="p-2 rounded-xl bg-sky-50 border border-sky-100 text-sky-700 shrink-0">
            <WeatherIcon kind={summary.kind} className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <div className="font-display text-[11px] font-medium uppercase tracking-[0.09em] text-slate-500">
              {data.mode === 'forecast'
                ? `Ostend Forecast · ${activeDay.label}`
                : `Ostend Coastal Outlook · ${activeDay.label}`}
            </div>
            <div className="font-display text-sm sm:text-[15px] font-medium text-slate-900 leading-snug truncate">
              {data.mode === 'forecast'
                ? `${summary.label} · ${activeDay.tempMinC}°–${activeDay.tempMaxC}°C`
                : `Typical Jan: ${activeDay.tempMinC}°–${activeDay.tempMaxC}°C${
                    data.currentTempC !== undefined ? ` (Now ${data.currentTempC}°C)` : ''
                  }`}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/70 px-2 py-1 text-[11px] font-semibold text-slate-600">
            <Droplets className="w-3 h-3 text-sky-600" />
            {activeDay.precipProbMax}%
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/70 px-2 py-1 text-[11px] font-semibold text-slate-600">
            <Wind className="w-3 h-3 text-slate-500" />
            {activeDay.windMaxKmh} km/h
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {expanded && (
        <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-slate-100 space-y-3">
          {data.mode === 'forecast' && activeDay.hourly.length > 0 && (
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {activeDay.hourly.map((slot) => {
                const slotDesc = describeWmoCode(slot.weatherCode);
                return (
                  <div
                    key={slot.time}
                    className="rounded-xl bg-slate-50/90 border border-slate-100 py-2 px-1.5 text-center space-y-1"
                  >
                    <div className="text-[10.5px] font-semibold text-slate-500 tabular-nums">
                      {slot.time}
                    </div>
                    <div className="flex justify-center text-sky-700">
                      <WeatherIcon kind={slotDesc.kind} className="w-4 h-4" />
                    </div>
                    <div className="text-xs font-semibold text-slate-900 tabular-nums">
                      {slot.tempC}°C
                    </div>
                    <div className="text-[10px] text-sky-700 font-medium tabular-nums">
                      {slot.precipProb}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {data.mode === 'seasonal' && data.currentTempC !== undefined && (
            <div className="rounded-xl bg-sky-50/70 border border-sky-100 px-3 py-2 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Live in Ostend right now:</strong> {data.currentTempC}°C
                {data.currentWeatherCode !== undefined
                  ? ` · ${describeWmoCode(data.currentWeatherCode).label}`
                  : ''}
              </span>
              {data.currentWindKmh !== undefined && (
                <span className="inline-flex items-center gap-1 text-sky-800 font-semibold">
                  <Wind className="w-3.5 h-3.5" />
                  {data.currentWindKmh} km/h
                </span>
              )}
            </div>
          )}

          {!compact && (
            <p className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
              {coastalTip}
            </p>
          )}
        </div>
      )}
    </section>
  );
}

function WeatherIcon({
  kind,
  className,
}: {
  kind: 'sun' | 'cloud' | 'rain' | 'snow' | 'storm';
  className?: string;
}) {
  if (kind === 'sun') return <Sun className={className} />;
  if (kind === 'rain') return <CloudRain className={className} />;
  if (kind === 'snow') return <CloudSnow className={className} />;
  if (kind === 'storm') return <CloudLightning className={className} />;
  return <Cloud className={className} />;
}
