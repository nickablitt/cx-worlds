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
import { describeWmoCode, useRaceWeather } from '../hooks/useRaceWeather';

interface WeatherWidgetProps {
  compact?: boolean;
}

export function WeatherWidget({ compact = false }: WeatherWidgetProps) {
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
        {error ?? 'Live weather forecast will appear here when online.'}
      </div>
    );
  }

  const summary = describeWmoCode(data.weatherCode);
  const mudTip = data.isSeasonalEstimate
    ? 'Late January on the Belgian North Sea coast averages 2Â°â€“6Â°C with brisk coastal winds. Live 16-day forecast activates mid-January.'
    : data.precipProbMax >= 50 || data.precipSumMm >= 2
      ? 'Wet and windy coastal forecast â€” waterproof boots/wellies and a shell jacket strongly advised.'
      : data.tempMaxC <= 6
        ? 'Cold Belgian North Sea winter day â€” pack thermal layers, hat, and gloves.'
        : 'Chilly January coastal conditions â€” bring warm layers and sturdy footwear for deep beach sand and damp turf.';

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
              Race Day Forecast
            </div>
            <div className="font-display text-sm sm:text-[15px] font-medium text-slate-900 leading-snug truncate">
              {summary.label} Â· {data.tempMinC}Â°â€“{data.tempMaxC}Â°C
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/70 px-2 py-1 text-[11px] font-semibold text-slate-600">
            <Droplets className="w-3 h-3 text-sky-600" />
            {data.precipProbMax}%
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-slate-50 border border-slate-200/70 px-2 py-1 text-[11px] font-semibold text-slate-600">
            <Wind className="w-3 h-3 text-slate-500" />
            {data.windMaxMph} mph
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
          {/* Hourly Race-Window Strip */}
          {data.hourly.length > 0 && (
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {data.hourly.map((slot) => {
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
                      {slot.tempC}Â°C
                    </div>
                    <div className="text-[10px] text-sky-700 font-medium tabular-nums">
                      {slot.precipProb}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {!compact && (
            <p className="text-xs text-slate-600 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
              {mudTip}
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
