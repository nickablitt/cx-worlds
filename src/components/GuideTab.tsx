import { useEffect, useState } from 'react';
import {
  Accessibility,
  Baby,
  Backpack,
  ChevronDown,
  CloudRain,
  Coffee,
  Droplets,
  ExternalLink,
  Mail,
  ShieldAlert,
  Star,
  Ticket,
  Utensils,
} from 'lucide-react';
import { EVENT_META, FOOD_VENDORS, PROHIBITED_ITEMS, type FoodVendor } from '../data/eventData';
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
          <div
            className="p-2 rounded-xl bg-[#C95D3A]/12 shrink-0"
            title="A nod to Glasgow's Duke of Wellington statue"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              aria-hidden="true"
            >
              {/* Cone base */}
              <rect x="3" y="19" width="18" height="2.6" rx="1.1" fill="#C95D3A" />
              {/* Cone body */}
              <path
                d="M10.2 3.2C10.4 2.5 11.1 2 12 2s1.6.5 1.8 1.2L17.6 19H6.4L10.2 3.2Z"
                fill="#E05A2B"
              />
              {/* Classic UK single wide reflective white sleeve */}
              <path d="M8.6 9h6.8l1.2 5H7.4l1.2-5Z" fill="#FFFDF8" />
            </svg>
          </div>
          <div>
            <h2 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">Unofficial spectator companion</h2>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              This app is an independent, fan-built guide created for spectators attending the{' '}
              <strong>2027 UCI Cyclo-cross World Championships in Ostend, Belgium</strong>. It is
              not affiliated with the UCI, Flanders Classics, Belgian Cycling, or the City of
              Ostend. Always verify critical updates with official sources below.
            </p>
          </div>
        </div>
      </section>

      {/* Live Race-Day Weather Forecast */}
      <WeatherWidget />

      {/* Essential Rules Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Ticket className="w-4 h-4 text-[#8B1538]" />
            Tickets and no re-entry
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>Download your digital ticket before travelling so it scans quickly offline.</li>
            <li>
              <strong>Presale tickets</strong> save up to €19 on Weekend Combi (€51 presale vs €70
              race day); Friday Team Relay is €6 presale (€8 race day).
            </li>
            <li>
              Children aged 0–6 (or 0–12 on Friday) enter free with a zero-cost ticket ordered in
              advance.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Backpack className="w-4 h-4 text-[#8B1538]" />
            Bags and security
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>Expect bag searches at all entrances — allow extra time before Elite races.</li>
            <li>
              Bars and food stalls across the Fan Zone are <strong>cashless</strong> (Bancontact,
              Visa, Mastercard, Apple/Google Pay).
            </li>
            <li>Main approaches: Koningin Astridlaan, Oostende Renbaan, and Beach promenade.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Droplets className="w-4 h-4 text-blue-600" />
            Water and outside food
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>Outside food and liquids cannot be brought into the park.</li>
            <li>
              Bring <strong>one empty 500ml plastic bottle</strong> per person to refill at free
              water points inside.
            </li>
            <li>
              <strong>Leave metal bottles and thermal flasks at home</strong> (prohibited).
            </li>
            <li>
              Medical/allergy food exceptions: email{' '}
              <a
                href={`mailto:${EVENT_META.contacts.parkTravelEmail}`}
                className="text-[#8B1538] underline"
              >
                {EVENT_META.contacts.parkTravelEmail}
              </a>{' '}
              in advance.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <CloudRain className="w-4 h-4 text-slate-700" />
            What to wear
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>Late-January North Sea coastal event in Ostend — dress in warm windproof layers.</li>
            <li>Waterproof jacket, hat, and gloves strongly advised for seafront gusts.</li>
            <li>
              <strong>Sturdy, sand- and mud-friendly footwear</strong> (waterproof boots or wellies)
              — expect deep beach sand and damp Hippodrome turf.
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
              <div className="font-display text-[15px] font-medium tracking-[0.005em] text-slate-900">Prohibited items list</div>
              <div className="text-xs text-slate-500">
                Check before packing (cameras &gt;30cm, flasks, multi-tools, pets…)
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
            <p className="text-[11px] text-slate-500 mt-3">
              Surrendered items cannot be reclaimed.
            </p>
          </div>
        )}
      </section>

      {/* Food & Drink Vendors */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2">
          <Utensils className="w-4 h-4 text-[#8B1538]" />
          <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">Food and drink in the Fan Zone</h3>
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
            Coffee and sweet treats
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

      {/* Accessibility & Families */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Accessibility className="w-4 h-4 text-blue-700" />
            Accessibility
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              <strong>NMBS Station Oostende</strong> has step-free lifts and bookable PRM assistance
              via Belgian Rail.
            </li>
            <li>
              Modern De Lijn <strong>Zeelijner</strong> Kusttrams are low-floor and wheelchair
              accessible at upgraded coastal stops.
            </li>
            <li>
              The seafront Zeedijk &amp; Royal Galleries promenade is paved and flat; check{' '}
              <a
                href={`mailto:${EVENT_META.contacts.generalEmail}`}
                className="text-[#8B1538] underline"
              >
                {EVENT_META.contacts.generalEmail}
              </a>{' '}
              for accessible viewing platform info.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Baby className="w-4 h-4 text-[#8B1538]" />
            Families and pets
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>Children under 2 do not require a ticket (counted in capacity).</li>
            <li>Under-16s must be accompanied by an adult (max 5 minors per adult).</li>
            <li>Buggies and prams are permitted, though grassy areas will be muddy.</li>
            <li>No pets allowed; assistance and guide dogs are welcome.</li>
          </ul>
        </div>
      </section>

      {/* Official Links & Contacts */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">Official sources and contacts</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { label: 'Ostend 2027 Official Website', url: EVENT_META.officialLinks.ostend },
            { label: 'Official 2027 Course Page', url: EVENT_META.officialLinks.course },
            { label: 'UCI Cyclo-cross Hub', url: EVENT_META.officialLinks.uci },
            { label: 'Visit Oostende', url: EVENT_META.officialLinks.visitOstend },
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
            General: {EVENT_META.contacts.generalEmail}
          </a>
          <span className="text-slate-300">•</span>
          <a
            href={`mailto:${EVENT_META.contacts.parkTravelEmail}`}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#8B1538]"
          >
            <Mail className="w-3.5 h-3.5" />
            Park/Travel: {EVENT_META.contacts.parkTravelEmail}
          </a>
        </div>
      </section>

      {/* Feedback & Credits */}
      <section className="rounded-2xl border border-slate-200/90 bg-[#FFFDF8] p-4 shadow-xs space-y-2.5">
        <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
          Feedback and credits
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Spotted an issue, outdated timing, or have feedback on this guide? Email{' '}
          <a
            href="mailto:nickablitt@gmail.com?subject=Ostend%20CX%20Worlds%20Guide%20Feedback"
            className="font-medium text-[#8B1538] hover:underline whitespace-nowrap"
          >
            <Mail className="inline w-3 h-3 mr-1 -mt-0.5" />
            nickablitt@gmail.com
          </a>
          .
        </p>
        <p className="text-xs text-slate-500 leading-relaxed pt-1.5 border-t border-slate-100">
          Main heading set in <span className="font-medium text-slate-700">Hill House</span> by{' '}
          <a
            href="https://hicks.design/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-slate-700 underline decoration-slate-300 hover:text-[#8B1538] hover:decoration-[#8B1538]/50 transition-colors"
          >
            Jon Hicks
          </a>
          , inspired by Charles Rennie Mackintosh&rsquo;s Glasgow Style lettering.
        </p>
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
              {place.userRatingCount ? (
                <span className="font-normal text-slate-400">({place.userRatingCount})</span>
              ) : null}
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
