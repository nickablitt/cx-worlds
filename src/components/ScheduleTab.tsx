import { useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Flag,
  Info,
  Sparkles,
  Timer,
} from 'lucide-react';
import { EVENT_DAYS, EVENT_META, SCHEDULE, type DayId, type ScheduleItem } from '../data/eventData';
import { WeatherWidget } from './WeatherWidget';
import {
  getCountdownParts,
  getCurrentAndNextEvent,
  getDefaultDayId,
  getScheduleStatus,
  raceDayDate,
} from '../utils/time';

interface ScheduleTabProps {
  now: Date;
  onNavigateTab: (tab: 'schedule' | 'map' | 'travel' | 'guide') => void;
  onOpenStartList: (category: 'men-elite' | 'women-elite') => void;
}

export function ScheduleTab({ now, onNavigateTab, onOpenStartList }: ScheduleTabProps) {
  const [selectedDay, setSelectedDay] = useState<DayId>(() => getDefaultDayId(now));
  const [filter, setFilter] = useState<'all' | 'race' | 'training'>('all');

  const { current, next } = getCurrentAndNextEvent(now);
  const doorsDate = raceDayDate(EVENT_META.firstEventTime, EVENT_META.dateIso);
  const isBeforeEvent = now < doorsDate;
  const isAfterEvent = now > raceDayDate('17:00', EVENT_META.endDateIso);
  const countdown = getCountdownParts(
    next ? raceDayDate(next.time, next.dateIso) : doorsDate,
    now
  );

  const filtered = SCHEDULE.filter((item) => {
    if (item.dayId !== selectedDay) return false;
    if (filter === 'all') return true;
    if (filter === 'race') return item.category === 'race';
    return item.category === 'training' || item.category === 'venue';
  });

  return (
    <div className="space-y-4">
      {/* Modern Live Status & Countdown Card */}
      <section className="card-surface rounded-2xl px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E8DEC9]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-display text-[11px] uppercase tracking-[0.09em]">
            {current ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Happening Now
              </span>
            ) : isBeforeEvent ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#123849]">
                <Timer className="w-3.5 h-3.5 shrink-0" />
                <span>
                  <span className="hidden sm:inline">Countdown to </span>Race Day
                </span>
              </span>
            ) : isAfterEvent ? (
              <span className="font-semibold text-slate-600">Racing Concluded</span>
            ) : (
              <span className="font-semibold text-amber-800">Race Day Active</span>
            )}
            {next && !isAfterEvent && (
              <>
                <span className="text-slate-300">·</span>
                <span className="font-medium text-slate-500">
                  <span className="hidden sm:inline">Next at </span>
                  {next.time} CET
                </span>
              </>
            )}
          </div>

          {!isAfterEvent && next && (
            <div className="inline-flex items-baseline gap-2.5 font-display tabular-nums whitespace-nowrap shrink-0">
              {countdown.days > 0 && (
                <InlineCountdownUnit value={String(countdown.days)} label="d" accent />
              )}
              <InlineCountdownUnit value={String(countdown.hours).padStart(2, '0')} label="h" />
              <InlineCountdownUnit value={String(countdown.minutes).padStart(2, '0')} label="m" />
            </div>
          )}
        </div>

        <div className="space-y-0.5">
          <h2 className="font-display text-[16.5px] sm:text-[18px] font-medium tracking-[0.005em] leading-snug text-slate-950">
            {current ? current.title : next ? next.title : 'Thank you, Ostend!'}
          </h2>
          <p className="text-[13.5px] sm:text-sm text-slate-600 leading-snug">
            {current
              ? current.subtitle
              : next
                ? next.subtitle
                : EVENT_META.officialName}
          </p>
        </div>
      </section>

      {/* Live Ostend Race-Day Weather */}
      <WeatherWidget />

      {/* 3-Day Switcher */}
      <div className="card-surface rounded-2xl p-1.5 grid grid-cols-3 gap-1.5">
        {EVENT_DAYS.map((day) => (
          <button
            key={day.id}
            onClick={() => setSelectedDay(day.id)}
            className={`rounded-xl py-2 px-2 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
              selectedDay === day.id
                ? 'bg-[#123849] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            {day.shortLabel}
          </button>
        ))}
      </div>

      {/* Programme Header & Segmented Filter */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <h3 className="text-base font-medium tracking-[0.005em] text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#123849]" />
            Race day programme
          </h3>
          <div className="inline-flex rounded-xl bg-slate-200/75 p-1 text-xs font-semibold">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'race', label: 'Races' },
                { id: 'training', label: 'Doors and Training' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                onClick={() => setFilter(opt.id)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  filter === opt.id
                    ? 'bg-white text-slate-950 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Vertical Timeline */}
        <div className="relative pl-5 sm:pl-6 space-y-2 before:content-[''] before:absolute before:left-[9px] sm:before:left-[11px] before:top-4 before:bottom-4 before:w-px before:bg-slate-200">
          {filtered.map((item) => (
            <ScheduleRow
              key={item.id}
              item={item}
              now={now}
              onOpenStartList={onOpenStartList}
            />
          ))}
        </div>
      </section>

      {/* Essential Gate Reminders Banner */}
      <button
        onClick={() => onNavigateTab('guide')}
        className="w-full text-left card-surface rounded-2xl p-4 hover:border-[#123849]/30 transition-all cursor-pointer group"
      >
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-700 shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="text-xs text-slate-600 space-y-1 flex-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-semibold text-sm text-slate-900">Essential gate reminders</span>
              <span className="text-[#123849] font-semibold inline-flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                Full guide <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <p className="leading-relaxed">
              <strong className="text-slate-800">Re-entry allowed</strong> with wristband ·{' '}
              <strong className="text-slate-800">No own drinks</strong> or lockers on site ·{' '}
              <strong className="text-slate-800">No flagpoles</strong> · Take the{' '}
              <strong className="text-slate-800">De Lijn Kusttram</strong> to Koninginnelaan or
              Renbaan.
            </p>
          </div>
        </div>
      </button>
    </div>
  );
}

function InlineCountdownUnit({
  value,
  label,
  accent,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <span className="inline-flex items-baseline gap-0.5">
      <span
        className={`text-lg sm:text-[19px] font-medium leading-none ${
          accent ? 'text-[#123849]' : 'text-slate-900'
        }`}
      >
        {value}
      </span>
      <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-slate-500">
        {label}
      </span>
    </span>
  );
}

function ScheduleRow({
  item,
  now,
  onOpenStartList,
}: {
  item: ScheduleItem;
  now: Date;
  onOpenStartList: (category: 'men-elite' | 'women-elite') => void;
}) {
  const status = getScheduleStatus(item, now);
  const isRace = item.category === 'race';
  const startListCategory: 'men-elite' | 'women-elite' | null =
    item.id === 'race-women' ? 'women-elite' : item.id === 'race-men' ? 'men-elite' : null;

  const cardBody = (
    <div className="flex items-stretch gap-3 sm:gap-3.5">
      <div className="w-[62px] shrink-0 flex flex-col items-center justify-between gap-1.5 pt-0.5">
        <div
          className={`font-display text-[15px] font-semibold tabular-nums leading-none ${
            status === 'live'
              ? 'text-emerald-700'
              : isRace
                ? 'text-[#123849]'
                : 'text-slate-700'
          }`}
        >
          {item.time}
        </div>
        {isRace && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#123849]/10 px-2 py-0.5 text-[10px] font-semibold text-[#123849] leading-tight">
            <Flag className="w-2.5 h-2.5" />
            Race
          </span>
        )}
        {item.category === 'training' && (
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600 leading-tight">
            Training
          </span>
        )}
        {item.category === 'venue' && (
          <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-700 leading-tight">
            <Sparkles className="w-2.5 h-2.5" />
            Venue
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <h4 className="font-display text-sm sm:text-[15px] font-medium text-slate-900 leading-snug">
              {item.title}
            </h4>
            {status === 'live' && (
              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                Live now
              </span>
            )}
            {status === 'completed' && (
              <span className="text-[11px] font-medium text-slate-400">Finished</span>
            )}
          </div>
          {startListCategory && (
            <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#123849] shrink-0 pt-0.5 group-hover:translate-x-0.5 transition-transform">
              Start list
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          )}
        </div>
        <p className="text-xs sm:text-[13px] text-slate-500 mt-0.5 leading-snug">
          {item.subtitle}
        </p>
        {item.notes && (
          <p className="text-xs text-slate-600 mt-1.5 bg-slate-50/90 rounded-lg px-2.5 py-1.5 border border-slate-100 leading-snug">
            {item.notes}
          </p>
        )}
      </div>
    </div>
  );

  const cardClass = `card-surface rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 transition-all ${
    status === 'live'
      ? '!border-emerald-300 !bg-emerald-50/40'
      : startListCategory
        ? 'hover:border-[#123849]/40 cursor-pointer group w-full text-left'
        : isRace
          ? 'hover:border-slate-300'
          : 'bg-white/85'
  } ${status === 'completed' ? 'opacity-60' : ''}`;

  return (
    <div className="relative">
      {/* Timeline Dot */}
      <span
        className={`absolute -left-5 sm:-left-6 top-4 w-3 h-3 rounded-full ring-4 ring-[#EAE0CE] ${
          status === 'live'
            ? 'bg-emerald-500'
            : isRace
              ? 'bg-[#123849]'
              : 'bg-slate-300'
        }`}
      />

      {startListCategory ? (
        <button
          type="button"
          onClick={() => onOpenStartList(startListCategory)}
          className={cardClass}
        >
          {cardBody}
        </button>
      ) : (
        <article className={cardClass}>{cardBody}</article>
      )}
    </div>
  );
}
