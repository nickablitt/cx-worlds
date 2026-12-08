import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Info,
  Trophy,
  Users,
} from 'lucide-react';
import {
  DEFENDING_CHAMPIONS_2026,
  RIDERS,
  START_LIST_META,
  type ChampionCode,
  type JerseyStyle,
  type RiderProfile,
} from '../data/ridersData';

interface StartListTabProps {
  category?: 'men-elite' | 'women-elite';
  onCategoryChange?: (category: 'men-elite' | 'women-elite') => void;
}

const CHAMPION_LABELS: Record<ChampionCode, string> = {
  WCh: 'Defending World Champion',
  NCh: 'National Champion',
  CCh: 'Continental Champion',
  WCL: 'World Cup Leader',
};

export function StartListTab({
  category: controlledCategory,
  onCategoryChange,
}: StartListTabProps = {}) {
  const [internalCategory, setInternalCategory] = useState<'men-elite' | 'women-elite'>(
    'women-elite'
  );
  const category = controlledCategory ?? internalCategory;
  const setCategory = onCategoryChange ?? setInternalCategory;
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const categoryRiders = useMemo(
    () => RIDERS.filter((r) => r.category === category),
    [category]
  );

  const counts = START_LIST_META.counts[category];

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Provisional Start List Notice & Official Links */}
      <section className="card-surface rounded-3xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#8B1538]/10 text-[#8B1538] shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
                {START_LIST_META.isOfficialFinal
                  ? 'Official start list'
                  : 'Provisional contenders & riders to watch'}
              </h2>
              <span className="text-[11px] font-medium text-slate-400">
                Updated {START_LIST_META.lastUpdated}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{START_LIST_META.note}</p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <a
                href={START_LIST_META.ostendUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#8B1538]/10 hover:bg-[#8B1538]/15 px-2.5 py-1.5 text-xs font-semibold text-[#8B1538] transition-colors"
              >
                <span>Ostend 2027 Official Site</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
              <a
                href={START_LIST_META.uciEntryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-1.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#8B1538] hover:underline transition-colors"
              >
                <span>UCI Cyclo-cross Hub</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Category Switcher */}
      <div className="card-surface rounded-2xl p-1.5 grid grid-cols-2 gap-1.5">
        <button
          onClick={() => setCategory('women-elite')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            category === 'women-elite'
              ? 'bg-[#8B1538] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Women&apos;s Elite · Sat 15:10</span>
        </button>
        <button
          onClick={() => setCategory('men-elite')}
          className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
            category === 'men-elite'
              ? 'bg-[#8B1538] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Men&apos;s Elite · Sun 15:10</span>
        </button>
      </div>

      {/* Rider Count & Cards */}
      <div className="space-y-1.5">
        <div className="px-1 flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span>
            {counts.entries} featured contenders · {counts.nations} nations
          </span>
          <span className="text-[#8B1538] font-semibold">National team kits</span>
        </div>

        <div className="space-y-1">
          {categoryRiders.map((rider) => (
            <RiderCard
              key={rider.id}
              rider={rider}
              expanded={Boolean(expandedIds[rider.id])}
              onToggle={() => toggleExpand(rider.id)}
            />
          ))}
        </div>
      </div>

      {/* Defending 2026 Hulst World Champions Strip */}
      <section className="card-surface rounded-2xl p-4 space-y-2.5">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-[#8B1538]" />
          <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
            Defending 2026 World Champions (Hulst)
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {DEFENDING_CHAMPIONS_2026.map((champ) => (
            <div
              key={champ.category}
              className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                  {champ.category}
                </div>
                <div className="font-semibold text-slate-900">{champ.rider}</div>
              </div>
              <CountryFlag code={champ.nation} name={champ.nation} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function RaceNumberBadge({ bib }: { bib: number }) {
  return (
    <div
      style={{ backgroundColor: '#FFFFFF' }}
      className="w-[30px] h-[30px] rounded-[4px] bg-[#FFFFFF] border-[1.5px] border-black/75 flex items-center justify-center shrink-0 select-none"
      aria-label={`Seed ${bib}`}
      title={`Provisional seed #${bib}`}
    >
      <span className="text-[15px] font-bold text-black leading-none tabular-nums tracking-tight">
        {bib}
      </span>
    </div>
  );
}

function RiderCard({
  rider,
  expanded,
  onToggle,
}: {
  rider: RiderProfile;
  expanded: boolean;
  onToggle: () => void;
}) {
  const subtitle = rider.team ? `${rider.countryName} · ${rider.team}` : rider.countryName;

  return (
    <article className="card-surface rounded-xl overflow-hidden transition-all">
      <button
        onClick={onToggle}
        className="w-full text-left px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer"
      >
        <div className="min-w-0 flex items-center gap-2 sm:gap-2.5 flex-1">
          <RaceNumberBadge bib={rider.bib} />
          <CountryFlag code={rider.countryCode} name={rider.countryName} />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0 leading-tight">
              <h3 className="text-[13.5px] font-medium text-slate-950 truncate">{rider.name}</h3>
              {rider.champion && (
                <span className="hidden sm:inline-flex items-center rounded-full bg-[#8B1538]/10 px-1.5 py-0.5 text-[9.5px] font-bold text-[#8B1538] shrink-0">
                  {rider.champion}
                </span>
              )}
              {rider.tag && !rider.champion && (
                <span className="hidden sm:inline-flex items-center rounded-full bg-[#8B1538]/10 px-2 py-0.5 text-[10px] font-bold text-[#8B1538] shrink-0">
                  {rider.tag}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate leading-tight">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 text-[10.5px] font-medium text-slate-400 tabular-nums">
            <span>Seed #{rider.uciRank}</span>
          </div>
          <RiderJersey jersey={rider.jersey} />
          <ChevronDown
            className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
              expanded ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {expanded && (
        <div className="px-3.5 sm:px-4 pb-4 pt-2 border-t border-slate-100 space-y-3 bg-slate-50/40">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Nation
              </div>
              <div className="text-sm font-semibold text-slate-900">{rider.countryCode}</div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Born
              </div>
              <div className="text-sm font-semibold text-slate-900 tabular-nums">{rider.yob}</div>
            </div>
            <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Status
              </div>
              <div className="text-xs font-semibold text-slate-900 mt-0.5">
                {rider.status === 'confirmed' ? 'Confirmed' : 'Contender'}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {rider.status === 'confirmed' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                <CheckCircle2 className="w-3 h-3" />
                Official entry
              </span>
            )}
            {rider.champion && (
              <span className="inline-flex items-center rounded-full bg-[#8B1538]/10 px-2 py-0.5 text-[10.5px] font-bold text-[#8B1538]">
                {CHAMPION_LABELS[rider.champion]}
              </span>
            )}
            {rider.tag && (!rider.champion || !rider.tag.includes('Champion')) && (
              <span className="inline-flex items-center rounded-full bg-[#8B1538]/10 px-2 py-0.5 text-[10.5px] font-bold text-[#8B1538]">
                {rider.tag}
              </span>
            )}
            <span className="text-[11px] text-slate-500">{rider.jersey.label}</span>
          </div>

          {rider.careerSummary && (
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {rider.careerSummary}
            </p>
          )}

          {rider.careerHighlights && rider.careerHighlights.length > 0 && (
            <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                <Award className="w-3.5 h-3.5 text-[#8B1538]" />
                Championship highlights
              </div>
              <ul className="space-y-1.5 text-xs text-slate-600 list-disc pl-4 leading-relaxed">
                {rider.careerHighlights.map((hl) => (
                  <li key={hl}>{hl}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function RiderJersey({ jersey }: { jersey: JerseyStyle }) {
  return (
    <svg
      viewBox="0 0 36 32"
      className="w-6 h-5.5 shrink-0 drop-shadow-[0_1px_1px_rgba(0,0,0,0.12)]"
      role="img"
      aria-label={jersey.label}
    >
      <title>{jersey.label}</title>
      <path
        d="M11 4 L3 10 L7 16 L11 13 Z"
        fill={jersey.sleeves}
        stroke="#2B2620"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M25 4 L33 10 L29 16 L25 13 Z"
        fill={jersey.sleeves}
        stroke="#2B2620"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M11 4 L14.5 4 C15.2 6.5 20.8 6.5 21.5 4 L25 4 L25 29 L11 29 Z"
        fill={jersey.base}
        stroke="#2B2620"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {jersey.variant === 'rainbow' ? (
        <>
          <rect x="11.5" y="10.5" width="13" height="1.7" fill="#0085C7" />
          <rect x="11.5" y="12.2" width="13" height="1.7" fill="#DF0024" />
          <rect x="11.5" y="13.9" width="13" height="1.7" fill="#111827" />
          <rect x="11.5" y="15.6" width="13" height="1.7" fill="#F4C300" />
          <rect x="11.5" y="17.3" width="13" height="1.7" fill="#009F3D" />
        </>
      ) : jersey.variant === 'full-tricolor' ? (
        <>
          <path
            d="M11.3 4.3 L14.5 4.3 C15.2 6.8 20.8 6.8 21.5 4.3 L24.7 4.3 L24.7 12.5 L11.3 12.5 Z"
            fill={jersey.band || '#AE1C28'}
          />
          <rect x="11.3" y="12.5" width="13.4" height="8" fill={jersey.band2 || '#FFFFFF'} />
          <rect x="11.3" y="20.5" width="13.4" height="8.2" fill={jersey.band3 || '#21468B'} />
        </>
      ) : jersey.variant === 'tricolor' ? (
        <>
          <rect x="11.5" y="10.5" width="13" height="3" fill={jersey.band || '#012169'} />
          <rect x="11.5" y="13.5" width="13" height="3" fill={jersey.band2 || '#FFFFFF'} />
          <rect x="11.5" y="16.5" width="13" height="3" fill={jersey.band3 || '#C8102E'} />
        </>
      ) : (
        <>
          {jersey.band && <rect x="11.5" y="12" width="13" height="4.5" fill={jersey.band} />}
          {jersey.band2 && <rect x="11.5" y="16.5" width="13" height="2.5" fill={jersey.band2} />}
        </>
      )}
      <path
        d="M14.5 4 C15.4 7 20.6 7 21.5 4"
        fill="none"
        stroke="#2B2620"
        strokeOpacity="0.4"
        strokeWidth="1.1"
      />
    </svg>
  );
}

function CountryFlag({ code, name }: { code: string; name: string }) {
  const cls =
    'w-6 h-4 rounded-[3px] overflow-hidden border border-black/15 shadow-2xs shrink-0 inline-block';

  switch (code) {
    case 'GBR':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="40" fill="#012169" />
          <path d="M0 0 L60 40 M60 0 L0 40" stroke="#FFFFFF" strokeWidth="8" />
          <path d="M0 0 L60 40 M60 0 L0 40" stroke="#C8102E" strokeWidth="4" />
          <path d="M30 0 V40 M0 20 H60" stroke="#FFFFFF" strokeWidth="12" />
          <path d="M30 0 V40 M0 20 H60" stroke="#C8102E" strokeWidth="7" />
        </svg>
      );
    case 'BEL':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="20" height="40" x="0" fill="#111111" />
          <rect width="20" height="40" x="20" fill="#FDDA24" />
          <rect width="20" height="40" x="40" fill="#EF3340" />
        </svg>
      );
    case 'NED':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="13.34" y="0" fill="#AE1C28" />
          <rect width="60" height="13.34" y="13.33" fill="#FFFFFF" />
          <rect width="60" height="13.34" y="26.66" fill="#21468B" />
        </svg>
      );
    case 'LUX':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="13.34" y="0" fill="#EF3340" />
          <rect width="60" height="13.34" y="13.33" fill="#FFFFFF" />
          <rect width="60" height="13.34" y="26.66" fill="#00A3E0" />
        </svg>
      );
    case 'ITA':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="20" height="40" x="0" fill="#009246" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#CE2B37" />
        </svg>
      );
    case 'FRA':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="20" height="40" x="0" fill="#002395" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#ED2939" />
        </svg>
      );
    case 'ESP':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="10" y="0" fill="#AA151B" />
          <rect width="60" height="20" y="10" fill="#F1BF00" />
          <rect width="60" height="10" y="30" fill="#AA151B" />
        </svg>
      );
    case 'SUI':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="40" fill="#D52B1E" />
          <rect x="26" y="9" width="8" height="22" fill="#FFFFFF" />
          <rect x="19" y="16" width="22" height="8" fill="#FFFFFF" />
        </svg>
      );
    case 'CZE':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="20" y="0" fill="#FFFFFF" />
          <rect width="60" height="20" y="20" fill="#D7141A" />
          <polygon points="0,0 28,20 0,40" fill="#11457E" />
        </svg>
      );
    case 'HUN':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="13.34" y="0" fill="#CD2A3E" />
          <rect width="60" height="13.34" y="13.33" fill="#FFFFFF" />
          <rect width="60" height="13.34" y="26.66" fill="#436F4D" />
        </svg>
      );
    default:
      return (
        <span className="inline-flex items-center justify-center rounded-[3px] bg-slate-100 border border-slate-200 w-6 h-4 text-[8.5px] font-bold text-slate-700 shrink-0">
          {code}
        </span>
      );
  }
}
