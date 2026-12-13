import { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileText,
  Info,
  Trophy,
  Users,
} from 'lucide-react';
import { EVENT_META } from '../data/eventData';
import {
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
  WCh: 'World Champion',
  NCh: 'National Champion',
  CCh: 'Continental Champion',
  WCL: 'World Cup Leader',
};

export function StartListTab({
  category: controlledCategory,
  onCategoryChange,
}: StartListTabProps = {}) {
  const [internalCategory, setInternalCategory] = useState<'men-elite' | 'women-elite'>('women-elite');
  const category = controlledCategory ?? internalCategory;
  const setCategory = onCategoryChange ?? setInternalCategory;
  const [sortMode, setSortMode] = useState<'number' | 'grid'>('number');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const categoryRiders = useMemo(
    () => RIDERS.filter((r) => r.category === category),
    [category]
  );

  const ridersByNumber = useMemo(
    () => [...categoryRiders].sort((a, b) => a.bib - b.bib),
    [categoryRiders]
  );

  const gridRows = useMemo(() => {
    const sorted = [...categoryRiders].sort((a, b) => a.uciRank - b.uciRank);
    const rows: { row: number; riders: RiderProfile[] }[] = [];
    for (let i = 0; i < sorted.length; i += 8) {
      rows.push({ row: Math.floor(i / 8) + 1, riders: sorted.slice(i, i + 8) });
    }
    return rows;
  }, [categoryRiders]);

  const counts = START_LIST_META.counts[category];

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Provisional Start List Notice & Official Links */}
      <section className="card-surface rounded-3xl p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#123849]/10 text-[#123849] shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
                {START_LIST_META.isOfficialFinal
                  ? 'Official start list'
                  : 'Provisional start list and riders to watch'}
              </h2>
              <span className="text-[11px] font-medium text-slate-400">
                Updated {START_LIST_META.lastUpdated}
              </span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{START_LIST_META.note}</p>
            <div className="pt-1 flex flex-wrap items-center gap-2">
              <a
                href={START_LIST_META.womenPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#123849]/10 hover:bg-[#123849]/15 px-2.5 py-1.5 text-xs font-semibold text-[#123849] transition-colors"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Ostend 2027 Official Site</span>
                <ExternalLink className="w-3 h-3 opacity-75" />
              </a>
              <a
                href={EVENT_META.officialLinks.uci}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-1.5 py-1.5 text-xs font-semibold text-slate-600 hover:text-[#123849] hover:underline transition-colors"
              >
                <span>UCI Cyclo-cross page</span>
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
              ? 'bg-[#123849] text-white shadow-xs'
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
              ? 'bg-[#123849] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 shrink-0" />
          <span>Men&apos;s Elite · Sun 15:10</span>
        </button>
      </div>

      {/* Rider Count, Sort Toggle & Cards */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-[11px] font-medium text-slate-500">
            {counts.entries} {START_LIST_META.isOfficialFinal ? 'riders' : 'riders to watch'}
            {counts.u23 > 0 ? ` (${counts.u23} U23)` : ''} · {counts.nations} nations
          </span>
          {START_LIST_META.isOfficialFinal && (
            <div className="inline-flex rounded-xl bg-slate-200/75 p-0.5 text-[11px] font-semibold shrink-0">
              <button
                type="button"
                onClick={() => setSortMode('number')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  sortMode === 'number'
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Number
              </button>
              <button
                type="button"
                onClick={() => setSortMode('grid')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  sortMode === 'grid'
                    ? 'bg-white text-slate-950 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Start grid
              </button>
            </div>
          )}
        </div>

        {START_LIST_META.isOfficialFinal && sortMode === 'grid' ? (
          <div className="space-y-3">
            {gridRows.map(({ row, riders }) => (
              <div key={row} className="space-y-1">
                <div className="flex items-center gap-2 px-1">
                  <span className="font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-[#123849]">
                    Row {row}
                    {row === 1 ? ' · Front row' : ''}
                  </span>
                  <span className="h-px flex-1 bg-slate-200/80" />
                </div>
                <div className="space-y-1">
                  {riders.map((rider) => (
                    <RiderCard
                      key={rider.id}
                      rider={rider}
                      expanded={Boolean(expandedIds[rider.id])}
                      onToggle={() => toggleExpand(rider.id)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-1">
            {ridersByNumber.map((rider) => (
              <RiderCard
                key={rider.id}
                rider={rider}
                expanded={Boolean(expandedIds[rider.id])}
                onToggle={() => toggleExpand(rider.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function RaceNumberBadge({
  bib,
  isSubstitute,
}: {
  bib: number;
  isSubstitute?: boolean;
}) {
  return (
    <div
      style={{ backgroundColor: '#FFFFFF' }}
      className={`w-[30px] h-[30px] rounded-[4px] bg-[#FFFFFF] border-[1.5px] flex items-center justify-center shrink-0 select-none ${
        isSubstitute ? 'border-amber-700' : 'border-black/75'
      }`}
      aria-label={`Race number ${bib}${isSubstitute ? ' (Substitute)' : ''}`}
      title={`Race #${bib}${isSubstitute ? ' (Substitute)' : ''}`}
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
  const subtitle = rider.team
    ? rider.team
    : rider.nationalOutfit
      ? `${rider.countryName} · National outfit`
      : rider.countryName;

  const hasEditorial =
    Boolean(rider.careerSummary) ||
    Boolean(rider.recentResults?.length) ||
    Boolean(rider.careerHighlights?.length);

  return (
    <article className="card-surface rounded-xl overflow-hidden transition-all">
      <button
        onClick={onToggle}
        className="w-full text-left px-2.5 sm:px-3 py-1.5 flex items-center justify-between gap-2 hover:bg-slate-50/70 transition-colors cursor-pointer"
      >
        <div className="min-w-0 flex items-center gap-2 sm:gap-2.5 flex-1">
          {START_LIST_META.isOfficialFinal && (
            <RaceNumberBadge
              bib={rider.bib}
              isSubstitute={rider.status === 'substitute'}
            />
          )}

          <CountryFlag code={rider.countryCode} name={rider.countryName} />

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 min-w-0 leading-tight">
              <h3 className="text-[13.5px] font-medium text-slate-950 truncate">{rider.name}</h3>
              {rider.isU23 && (
                <span className="inline-flex items-center rounded bg-slate-100 border border-slate-200/80 px-1 py-[1px] text-[9px] font-semibold text-slate-600 shrink-0">
                  U23
                </span>
              )}
              {rider.status === 'substitute' && (
                <span className="inline-flex items-center rounded bg-amber-50 border border-amber-200 px-1 py-[1px] text-[9px] font-semibold text-amber-800 shrink-0">
                  Sub
                </span>
              )}
              {rider.champion && (
                <span className="hidden sm:inline-flex items-center rounded-full bg-[#123849]/10 px-1.5 py-0.5 text-[9.5px] font-bold text-[#123849] shrink-0">
                  {rider.champion}
                </span>
              )}
              {rider.tag && !rider.champion && (
                <span className="hidden sm:inline-flex items-center rounded-full bg-[#123849]/10 px-2 py-0.5 text-[10px] font-bold text-[#123849] shrink-0">
                  {rider.tag}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 truncate leading-tight">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {START_LIST_META.isOfficialFinal && (
            <div className="hidden sm:flex items-center gap-1.5 text-[10.5px] font-medium text-slate-400 tabular-nums">
              {rider.wcs !== undefined && (
                <span className="rounded-md bg-slate-100/90 px-1.5 py-0.5 text-slate-600">
                  WCS #{rider.wcs}
                </span>
              )}
              <span>UCI #{rider.uciRank}</span>
            </div>
          )}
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
          {/* Official UCI Entry Details Grid */}
          {START_LIST_META.isOfficialFinal ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Race number
                </div>
                <div className="text-sm font-semibold text-slate-900 tabular-nums">
                  #{rider.bib}
                  {rider.status === 'substitute' && (
                    <span className="ml-1 text-[10.5px] font-medium text-amber-700">Sub</span>
                  )}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  UCI rank
                </div>
                <div className="text-sm font-semibold text-slate-900 tabular-nums">
                  #{rider.uciRank}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  World Cup
                </div>
                <div className="text-sm font-semibold text-slate-900 tabular-nums">
                  {rider.wcs !== undefined ? `#${rider.wcs}` : '—'}
                </div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Born
                </div>
                <div className="text-sm font-semibold text-slate-900 tabular-nums">
                  {rider.yob}
                  {rider.isU23 && (
                    <span className="ml-1 text-[10.5px] font-medium text-slate-500">U23</span>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Race number
                </div>
                <div className="text-sm font-semibold text-slate-500">TBC</div>
              </div>
              <div className="rounded-xl bg-white border border-slate-200/80 px-2.5 py-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Born
                </div>
                <div className="text-sm font-semibold text-slate-900 tabular-nums">{rider.yob}</div>
              </div>
            </div>
          )}

          {/* Badges & Jersey Info */}
          <div className="flex flex-wrap items-center gap-1.5">
            {!START_LIST_META.isOfficialFinal ? (
              <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
                Provisional contender
              </span>
            ) : rider.status === 'confirmed' ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                <CheckCircle2 className="w-3 h-3" />
                Official entry
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800">
                Substitute (S)
              </span>
            )}
            {rider.champion && (
              <span className="inline-flex items-center rounded-full bg-[#123849]/10 px-2 py-0.5 text-[10.5px] font-bold text-[#123849]">
                {CHAMPION_LABELS[rider.champion]} ({rider.champion})
              </span>
            )}
            {rider.isU23 && (
              <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700">
                Under 23
              </span>
            )}
            {rider.nationalOutfit && (
              <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700">
                National outfit (N)
              </span>
            )}
            {rider.tag && (!rider.champion || !rider.tag.includes('Champion')) && (
              <span className="inline-flex items-center rounded-full bg-[#123849]/10 px-2 py-0.5 text-[10.5px] font-bold text-[#123849]">
                {rider.tag}
              </span>
            )}
            <span className="text-[11px] text-slate-500">
              {rider.countryName} · {rider.jersey.label}
            </span>
          </div>

          {/* Editorial Rider Profile (where available) */}
          {hasEditorial && (
            <>
              {rider.careerSummary && (
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {rider.careerSummary}
                </p>
              )}

              {(rider.recentResults?.length || rider.careerHighlights?.length) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {rider.recentResults && rider.recentResults.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Trophy className="w-3.5 h-3.5 text-[#123849]" />
                        Recent 2026–27 results
                      </div>
                      <ul className="space-y-2">
                        {rider.recentResults.map((res, idx) => (
                          <li
                            key={`${res.race}-${idx}`}
                            className="flex items-start justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-800">{res.race}</div>
                              <div className="text-[11px] text-slate-400">
                                {res.date}
                                {res.note ? ` · ${res.note}` : ''}
                              </div>
                            </div>
                            <span className="font-semibold text-[#123849] shrink-0 tabular-nums">
                              {res.position}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {rider.careerHighlights && rider.careerHighlights.length > 0 && (
                    <div className="rounded-2xl bg-white border border-slate-200/80 p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                        <Award className="w-3.5 h-3.5 text-[#123849]" />
                        Career highlights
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
            </>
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
      {/* Left & Right Sleeves */}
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
      {/* Main Torso */}
      <path
        d="M11 4 L14.5 4 C15.2 6.5 20.8 6.5 21.5 4 L25 4 L25 29 L11 29 Z"
        fill={jersey.base}
        stroke="#2B2620"
        strokeOpacity="0.28"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Jersey Chest Pattern */}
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
      ) : jersey.variant === 'luminous' ? (
        <>
          <polygon points="11.3,13 24.7,8 24.7,14.5 11.3,19.5" fill={jersey.band || '#14B8A6'} />
          <polygon points="11.3,19.5 24.7,14.5 24.7,20 11.3,25" fill={jersey.band2 || '#EC4899'} />
          <polygon points="11.3,25 24.7,20 24.7,24.5 11.3,28.7" fill={jersey.band3 || '#F97316'} />
        </>
      ) : jersey.variant === 'wc-leader' ? (
        <>
          <rect x="11.5" y="11" width="13" height="5" fill={jersey.band || '#D91E2A'} />
          <rect x="11.5" y="16" width="13" height="2" fill={jersey.band2 || '#1D4ED8'} />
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
      {/* Collar */}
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
    case 'GER':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="13.34" y="0" fill="#111111" />
          <rect width="60" height="13.34" y="13.33" fill="#DD0000" />
          <rect width="60" height="13.34" y="26.66" fill="#FFCE00" />
        </svg>
      );
    case 'IRL':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="20" height="40" x="0" fill="#169B62" />
          <rect width="20" height="40" x="20" fill="#FFFFFF" />
          <rect width="20" height="40" x="40" fill="#FF883E" />
        </svg>
      );
    case 'SWE':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="40" fill="#006AA7" />
          <rect x="17" y="0" width="8" height="40" fill="#FECC00" />
          <rect x="0" y="16" width="60" height="8" fill="#FECC00" />
        </svg>
      );
    case 'DEN':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="40" fill="#C60C30" />
          <rect x="17" y="0" width="7" height="40" fill="#FFFFFF" />
          <rect x="0" y="16.5" width="60" height="7" fill="#FFFFFF" />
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
    case 'USA':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="60" height="40" fill="#FFFFFF" />
          <rect width="60" height="4" y="0" fill="#B22234" />
          <rect width="60" height="4" y="8" fill="#B22234" />
          <rect width="60" height="4" y="16" fill="#B22234" />
          <rect width="60" height="4" y="24" fill="#B22234" />
          <rect width="60" height="4" y="32" fill="#B22234" />
          <rect width="26" height="20" fill="#3C3B6E" />
        </svg>
      );
    case 'CAN':
      return (
        <svg viewBox="0 0 60 40" className={cls} aria-label={name} role="img">
          <rect width="15" height="40" x="0" fill="#FF0000" />
          <rect width="30" height="40" x="15" fill="#FFFFFF" />
          <rect width="15" height="40" x="45" fill="#FF0000" />
          <polygon points="30,10 33,18 39,17 34,22 36,27 31,25 31,31 29,31 29,25 24,27 26,22 21,17 27,18" fill="#FF0000" />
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
