import { useEffect, useState } from 'react';
import {
  Accessibility,
  ChevronDown,
  CloudRain,
  Coffee,
  CreditCard,
  ExternalLink,
  Mail,
  ShieldAlert,
  Star,
  Ticket,
  Utensils,
  Waves,
} from 'lucide-react';
import {
  EVENT_META,
  FOOD_VENDORS,
  PROHIBITED_ITEMS,
  TICKET_PRICES,
  type FoodVendor,
} from '../data/eventData';
import {
  loadCachedPlaces,
  resolveCatererPlaces,
  type PlaceReviewInfo,
} from '../utils/googlePlaces';
import { WeatherWidget } from './WeatherWidget';

export function GuideTab() {
  const [showProhibited, setShowProhibited] = useState(false);
  const [placesByVendor, setPlacesByVendor] = useState<Record<string, PlaceReviewInfo | null>>(() =>
    loadCachedPlaces()
  );

  useEffect(() => {
    let cancelled = false;
    const allVendors = [...FOOD_VENDORS.savoury, ...FOOD_VENDORS.sweetAndCoffee];
    void resolveCatererPlaces(allVendors).then((resolved) => {
      if (!cancelled) setPlacesByVendor(resolved);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-5">
      {/* Unofficial Notice */}
      <section className="card-surface rounded-3xl p-5">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-[#0E3B52]/10 text-[#0E3B52] shrink-0">
            <Waves className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
              Unofficial spectator companion
            </h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              This app is an independent, fan-built guide created for spectators attending the{' '}
              <strong>2027 UCI Cyclo-cross World Championships in Ostend, Belgium</strong>. It is
              not affiliated with the UCI, Flanders Classics, Belgian Cycling, or the City of
              Ostend. Always verify critical timetable or ticket updates with the official sources
              below.
            </p>
          </div>
        </div>
      </section>

      {/* Ostend Coastal Weather */}
      <WeatherWidget />

      {/* Tickets & Pricing */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900">
            <Ticket className="w-4 h-4 text-[#8B1538]" />
            Tickets and presale pricing
          </div>
          <a
            href={EVENT_META.officialLinks.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1538] hover:underline"
          >
            <span>ostend2027.com</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <div className="space-y-2">
          {TICKET_PRICES.map((t) => (
            <div
              key={t.label}
              className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5 flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs font-semibold text-slate-900">{t.label}</div>
                <div className="text-[11px] text-slate-500">{t.note}</div>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <div className="text-xs font-bold text-[#8B1538]">{t.presale} presale</div>
                <div className="text-[10.5px] text-slate-400">{t.raceDay} race day</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Essential Rules Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <CreditCard className="w-4 h-4 text-[#8B1538]" />
            Entry and cashless venue
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>Download your digital tickets before arriving so they scan cleanly offline.</li>
            <li>
              Bars and food stalls across the Fan Zone are <strong>cashless</strong> (Bancontact,
              Visa, Mastercard, Apple/Google Pay) with reusable cup deposits.
            </li>
            <li>
              Expect bag checks at Koningin Astridlaan, Renbaan, and Beach entrances.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <CloudRain className="w-4 h-4 text-slate-700" />
            North Sea winter packing
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              Late-January Ostend wind chill along the Zeedijk and beach can feel far colder than
              the air temperature.
            </li>
            <li>Pack a windproof/waterproof outer shell, thermal layers, hat, and gloves.</li>
            <li>
              <strong>Waterproof boots or wellies</strong> — expect deep loose beach sand plus damp
              Hippodrome turf.
            </li>
          </ul>
        </div>
      </section>

      {/* Prohibited Items Collapsible */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <button
          onClick={() => setShowProhibited((v) => !v)}
          className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            <div>
              <div className="font-display text-[15px] font-medium tracking-[0.005em] text-slate-900">
                Prohibited items list
              </div>
              <div className="text-xs text-slate-500">
                Check before packing (glass, flares, drones, air horns, pets…)
              </div>
            </div>
          </div>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform ${
              showProhibited ? 'rotate-180' : ''
            }`}
          />
        </button>
        {showProhibited && (
          <div className="px-4 pb-4 pt-1 border-t border-slate-100">
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700 mt-2">
              {PROHIBITED_ITEMS.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="text-red-500 font-bold">×</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Food & Drink */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-[#8B1538]" />
          <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
            Belgian Worlds food &amp; drink
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {FOOD_VENDORS.savoury.map((v) => (
            <VendorCard
              key={v.name}
              vendor={v}
              place={placesByVendor[v.name]}
              tone="neutral"
            />
          ))}
        </div>
        <div className="pt-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
            <Coffee className="w-3.5 h-3.5 text-amber-700" />
            Waffles, coffee &amp; winter warmers
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {FOOD_VENDORS.sweetAndCoffee.map((v) => (
              <VendorCard
                key={v.name}
                vendor={v}
                place={placesByVendor[v.name]}
                tone="warm"
              />
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
          {FOOD_VENDORS.barsNote}
        </p>
      </section>

      {/* Accessibility */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
          <Accessibility className="w-4 h-4 text-blue-700" />
          Accessibility &amp; step-free travel
        </div>
        <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
          <li>
            <strong>NMBS Station Oostende</strong> has step-free lift access and bookable PRM
            assistance via Belgian Rail.
          </li>
          <li>
            Modern De Lijn <strong>Zeelijner</strong> Kusttrams are low-floor and wheelchair/stroller
            accessible at upgraded coastal platforms.
          </li>
          <li>
            Dedicated accessible entrance and elevated viewing area near the Wellington Hippodrome
            main pavilion; the seafront Zeedijk &amp; Royal Galleries are paved and flat.
          </li>
        </ul>
      </section>

      {/* Official Links */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
          Official sources and links
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { label: 'Ostend 2027 Official Website', url: EVENT_META.officialLinks.website },
            { label: 'UCI Cyclo-cross Hub', url: EVENT_META.officialLinks.uci },
            { label: 'NMBS / Belgian Rail Timetables', url: EVENT_META.officialLinks.nmbs },
            { label: 'De Lijn Kusttram Planner', url: EVENT_META.officialLinks.deLijn },
            { label: 'Visit Oostende', url: EVENT_META.officialLinks.visitOstend },
            { label: 'Flanders Classics', url: EVENT_META.officialLinks.flandersClassics },
          ].map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 hover:border-[#8B1538]/40 hover:bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-800 transition-colors"
            >
              <span>{link.label}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </a>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          <a
            href={`mailto:${EVENT_META.contacts.generalEmail}`}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#8B1538]"
          >
            <Mail className="w-3.5 h-3.5" />
            Event Info: {EVENT_META.contacts.generalEmail}
          </a>
        </div>
      </section>
    </div>
  );
}

function VendorCard({
  vendor,
  place,
  tone,
}: {
  vendor: FoodVendor;
  place?: PlaceReviewInfo | null;
  tone: 'neutral' | 'warm';
}) {
  const boxCls =
    tone === 'warm'
      ? 'bg-amber-50/50 border-amber-100'
      : 'bg-slate-50 border-slate-100';
  const btnBorder = tone === 'warm' ? 'border-amber-200/80' : 'border-slate-200';

  return (
    <div
      className={`rounded-xl border px-3 py-2.5 flex items-center justify-between gap-2 ${boxCls}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-xs font-semibold text-slate-900 truncate">{vendor.name}</span>
          {place?.rating && (
            <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-amber-700 shrink-0">
              <Star className="w-3 h-3 fill-amber-400 text-amber-500" />
              {place.rating.toFixed(1)}
            </span>
          )}
        </div>
        <div className="text-[11px] text-slate-500">{vendor.item}</div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {vendor.website && (
          <a
            href={vendor.website}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-0.5 rounded-lg bg-white border ${btnBorder} hover:border-[#8B1538]/40 px-2 py-1 text-[10.5px] font-semibold text-[#8B1538] transition-colors`}
          >
            Site
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
        {place?.reviewsUrl && (
          <a
            href={place.reviewsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-0.5 rounded-lg bg-white border ${btnBorder} hover:border-slate-300 px-2 py-1 text-[10.5px] font-medium text-slate-600 transition-colors`}
          >
            Reviews
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        )}
      </div>
    </div>
  );
}
