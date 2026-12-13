import { useState } from 'react';
import {
  Accessibility,
  AlertTriangle,
  Backpack,
  Bike,
  ChevronDown,
  CloudRain,
  Dog,
  Droplets,
  ExternalLink,
  Mail,
  PlayCircle,
  ShieldAlert,
  Ticket,
  Utensils,
} from 'lucide-react';
import { EVENT_META, FOOD_VENDORS, PROHIBITED_ITEMS } from '../data/eventData';
import { WeatherWidget } from './WeatherWidget';

export function GuideTab() {
  const [showProhibited, setShowProhibited] = useState(false);

  return (
    <div className="space-y-5">
      {/* Unofficial Notice */}
      <section className="card-surface rounded-3xl p-5">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-50 border border-amber-200/70 text-amber-700 shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
              Unofficial spectator companion
            </h2>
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

      {/* Course Preview Video */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900">
              <PlayCircle className="w-4 h-4 text-[#123849]" />
              Official course recon video
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Ostend 2027 course tour with local actor Sebastien Dewaele (from ostend2027.com)
            </p>
          </div>
          <a
            href="https://www.youtube.com/watch?v=RuuiJIHKIig"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 hover:border-[#123849]/40 hover:bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-[#123849] shrink-0 transition-colors"
          >
            <span>YouTube</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-slate-200/80 bg-slate-900">
          <iframe
            src="https://www.youtube-nocookie.com/embed/RuuiJIHKIig?rel=0"
            title="2027 UCI Cyclo-cross World Championships Ostend — Official Course Recon"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        </div>
      </section>

      {/* UCI Cyclo-cross Rules Explained */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900">
          <Bike className="w-4 h-4 text-[#123849]" />
          UCI cyclo-cross rules at a glance
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-slate-600 leading-relaxed">
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
            <div className="font-semibold text-slate-900">33 mm max tyre width</div>
            <p>
              Tyres must measure no wider than <strong>33 mm</strong> inflated (checked with a
              gauge by commissaires). Spikes and studs are banned, so riders run very low pressures
              for sand and turf grip.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
            <div className="font-semibold text-slate-900">Drop bars and no suspension</div>
            <p>
              Riders use rigid cyclo-cross bikes with drop handlebars (max 50 cm wide) and a minimum
              weight of 6.8 kg — no mountain bike bars or suspension forks allowed.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
            <div className="font-semibold text-slate-900">Pit lane bike swaps</div>
            <p>
              Bike changes, wheel swaps, and mechanical help are only allowed inside the{' '}
              <strong>double-sided pit lane</strong>. Mechanics pressure-wash spare bikes between
              laps; outside help anywhere else means disqualification.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
            <div className="font-semibold text-slate-900">Barriers and running sections</div>
            <p>
              Man-made barriers (wooden planks) are up to <strong>40 cm high</strong> and 4–6 m
              apart. Riders may dismount and shoulder their bike at any time — though the top pros
              often bunny-hop them at full speed.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
            <div className="font-semibold text-slate-900">Laps set after lap 2</div>
            <p>
              Races target a set duration (~40 min Junior, ~50 min U23/Women Elite, ~60 min Men
              Elite). Commissaires calculate total laps from the leader&apos;s pace and post laps
              to go at the <strong>end of lap 2</strong>, ringing the bell for the final lap.
            </p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 space-y-1">
            <div className="font-semibold text-slate-900">The 80% rule</div>
            <p>
              Riders falling behind by <strong>80% of the leader&apos;s lap time</strong> (or about
              to be lapped) are pulled off in the finish zone and given a ranked finish so leaders
              keep a clear track.
            </p>
          </div>
        </div>
      </section>

      {/* Essential Rules Grid (Official Ostend 2027 FAQ) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Ticket className="w-4 h-4 text-[#123849]" />
            Tickets and re-entry
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              <strong>Re-entry is allowed:</strong> when you leave the event site, you receive a
              wristband that lets you re-enter later.
            </li>
            <li>
              <strong>Presale discounts</strong> apply vs. race-day prices (Weekend Combi €51
              presale / €70 race day; Friday €6 presale / €8 race day).
            </li>
            <li>No limit per order; tickets are non-refundable and non-exchangeable.</li>
            <li>
              Ticket issues:{' '}
              <a
                href={`mailto:${EVENT_META.contacts.generalEmail}`}
                className="text-[#123849] underline"
              >
                {EVENT_META.contacts.generalEmail}
              </a>
              .
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Backpack className="w-4 h-4 text-[#123849]" />
            Lockers, flags and smoking
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              <strong>No lockers</strong> are available at the event site.
            </li>
            <li>
              <strong>Flags with (telescopic) poles</strong> are not allowed.
            </li>
            <li>
              <strong>Smoking</strong> is permitted only in the designated smoking areas indicated
              by the organisation.
            </li>
            <li>Bag size limits and entrance security details: <strong>TBC</strong>.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Droplets className="w-4 h-4 text-blue-600" />
            Drinks and sustainability
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              <strong>Bringing your own drinks onto the event site is not permitted.</strong>
            </li>
            <li>
              <strong>Reusable cups</strong> are used throughout the event to protect the beach
              and minimise litter.
            </li>
            <li>Outside food rules &amp; payment methods: <strong>TBC</strong>.</li>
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

      {/* Prohibited & Restricted Items Collapsible */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <button
          onClick={() => setShowProhibited((v) => !v)}
          className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-50 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            <div>
              <div className="font-display text-[15px] font-medium tracking-[0.005em] text-slate-900">
                Confirmed restrictions
              </div>
              <div className="text-xs text-slate-500">
                Own drinks, flagpoles, smoking zones (full prohibited list TBC)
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

      {/* Food, Drink & Party Tent (TBC) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-[#123849]" />
            <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
              Food, drink and party tent
            </h3>
          </div>
          <span className="rounded-full bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10.5px] font-semibold text-slate-600">
            TBC
          </span>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed">{FOOD_VENDORS.barsNote}</p>
        <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 border border-slate-100">
          Live performances and DJs are confirmed for the <strong>party tent</strong> — the full
          entertainment programme and catering list will be announced on{' '}
          <a
            href={EVENT_META.officialLinks.ostend}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#123849] font-semibold underline"
          >
            ostend2027.com
          </a>
          .
        </p>
      </section>

      {/* Accessibility & Dogs/Families (Official Ostend 2027 FAQ) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Accessibility className="w-4 h-4 text-blue-700" />
            Accessibility (vzw Inter)
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              In collaboration with <strong>vzw Inter</strong>: dedicated car park, accessible
              toilets, designated course-view area at Wellington Hippodrome, and Inter volunteers.
            </li>
            <li>
              To apply, email{' '}
              <a
                href={`mailto:${EVENT_META.contacts.parkTravelEmail}?subject=2027%20Cyclo-cross%20World%20Championships%20Ostend`}
                className="text-[#123849] underline"
              >
                {EVENT_META.contacts.parkTravelEmail}
              </a>{' '}
              stating <em>&ldquo;2027 Cyclo-cross World Championships Ostend&rdquo;</em> with proof
              of disability.
            </li>
            <li>Both visitor and any accompanying person must hold a valid admission ticket.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 font-display text-[15px] font-medium tracking-[0.005em] text-slate-900 mb-2">
            <Dog className="w-4 h-4 text-[#123849]" />
            Dogs and families
          </div>
          <ul className="text-xs text-slate-600 space-y-1.5 leading-relaxed list-disc pl-4">
            <li>
              <strong>Dogs are allowed</strong> on the event site provided they are kept on a leash
              at all times.
            </li>
            <li>
              <strong>No dogs in VIP areas.</strong>
            </li>
            <li>
              Children aged 0–6 (Sat/Sun) and 0–12 (Friday) enter free with a zero-cost ticket
              ordered in advance.
            </li>
          </ul>
        </div>
      </section>

      {/* Official Links & Contacts */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">
          Official sources and contacts
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { label: 'Ostend 2027 Official Website', url: EVENT_META.officialLinks.ostend },
            { label: 'Official Ostend 2027 FAQ', url: EVENT_META.officialLinks.faq },
            { label: 'Official 2027 Course Page', url: EVENT_META.officialLinks.course },
            { label: 'Official Mobility Page', url: EVENT_META.officialLinks.mobility },
            { label: 'UCI Cyclo-cross Hub', url: EVENT_META.officialLinks.uci },
            { label: 'Visit Oostende', url: EVENT_META.officialLinks.visitOstend },
          ].map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 hover:border-[#123849]/40 hover:bg-slate-50 px-3 py-2.5 text-xs font-medium text-slate-800 transition-colors"
            >
              <span>{link.label}</span>
              <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </a>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 pt-1 text-xs">
          <a
            href={`mailto:${EVENT_META.contacts.generalEmail}`}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#123849]"
          >
            <Mail className="w-3.5 h-3.5" />
            Tickets: {EVENT_META.contacts.generalEmail}
          </a>
          <span className="text-slate-300">•</span>
          <a
            href={`mailto:${EVENT_META.contacts.parkTravelEmail}`}
            className="inline-flex items-center gap-1.5 text-slate-600 hover:text-[#123849]"
          >
            <Mail className="w-3.5 h-3.5" />
            Accessibility (Inter): {EVENT_META.contacts.parkTravelEmail}
          </a>
        </div>
      </section>

      {/* Feedback */}
      <section className="rounded-2xl border border-slate-200/90 bg-[#FCF8F0] p-4 shadow-xs space-y-2.5">
        <h3 className="text-[15px] font-medium tracking-[0.005em] text-slate-900">Feedback</h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          Spotted an issue, outdated timing, or have feedback on this guide? Email{' '}
          <a
            href="mailto:nickablitt@gmail.com?subject=Ostend%20CX%20Worlds%20Guide%20Feedback"
            className="font-medium text-[#123849] hover:underline whitespace-nowrap"
          >
            <Mail className="inline w-3 h-3 mr-1 -mt-0.5" />
            nickablitt@gmail.com
          </a>
          .
        </p>
      </section>
    </div>
  );
}
