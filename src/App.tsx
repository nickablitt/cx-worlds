import { useEffect, useRef, useState } from 'react';
import {
  CalendarDays,
  Compass,
  Download,
  Info,
  Map as MapIcon,
  MapPin,
  Share,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { ScheduleTab } from './components/ScheduleTab';
import { StartListTab } from './components/StartListTab';
import { CourseMapTab } from './components/CourseMapTab';
import { TravelTab } from './components/TravelTab';
import { GuideTab } from './components/GuideTab';
import { useGeolocation } from './hooks/useGeolocation';
import { EVENT_META } from './data/eventData';

type TabId = 'schedule' | 'riders' | 'map' | 'travel' | 'guide';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('schedule');
  const [tabSlideDir, setTabSlideDir] = useState<'from-right' | 'from-left' | null>(null);
  const [startListCategory, setStartListCategory] = useState<'men-elite' | 'women-elite'>('women-elite');
  const [now, setNow] = useState<Date>(() => new Date());
  const [isOffline, setIsOffline] = useState<boolean>(() => !navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosInstallHelp, setShowIosInstallHelp] = useState(false);
  const [isIos] = useState<boolean>(() => {
    const ua = navigator.userAgent;
    return (
      /iPad|iPhone|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    );
  });
  const [isIosBrowser] = useState<boolean>(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone);
    return isIos && !isStandalone;
  });
  const isIosChrome = /CriOS/i.test(navigator.userAgent);
  const bannerWrapRef = useRef<HTMLDivElement | null>(null);
  const bannerImgRef = useRef<HTMLImageElement | null>(null);
  const tabScrollRef = useRef<Partial<Record<TabId, number>>>({});
  const geo = useGeolocation();

  const getDefaultTabTop = (tab: TabId): number => {
    const isDesktop = window.innerWidth >= 640;
    if ((tab === 'map' && !isDesktop) || isIos) return 0;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return 0;
    const wrap = bannerWrapRef.current;
    if (!wrap || wrap.offsetHeight === 0) return 0;
    const targetVisible = isDesktop
      ? Math.min(224, Math.round(wrap.offsetWidth * (5.5 / 16)))
      : Math.round(wrap.offsetWidth * (7 / 16));
    const wrapTop = wrap.getBoundingClientRect().top + window.scrollY;
    return Math.max(0, Math.round(wrapTop + wrap.offsetHeight - targetVisible));
  };

  const switchTab = (
    nextTab: TabId,
    options?: { resetScroll?: boolean; slideDir?: 'from-right' | 'from-left' | null }
  ) => {
    if (nextTab === activeTab) return;
    if (!(activeTab === 'map' && window.innerWidth < 640)) {
      tabScrollRef.current[activeTab] = window.scrollY;
    }
    if (options?.resetScroll) {
      delete tabScrollRef.current[nextTab];
    }
    setTabSlideDir(options?.slideDir ?? null);
    setActiveTab(nextTab);
    const gc = (
      window as Window & {
        goatcounter?: { count?: (opts: { path: string; title?: string }) => void };
      }
    ).goatcounter;
    gc?.count?.({
      path: `/cx-worlds/${nextTab}`,
      title: `CX Worlds — ${nextTab}`,
    });
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || isIos) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const img = bannerImgRef.current;
      const wrap = bannerWrapRef.current;
      if (!img || !wrap) return;
      // Only start shifting the image downward once the banner's top edge has scrolled
      // past the top of the viewport, so the rounded top border never exposes background behind it.
      const scrolledPastTop = Math.max(0, -wrap.getBoundingClientRect().top);
      const offset = Math.min(scrolledPastTop * 0.5, 420);
      img.style.transform = `translate3d(0, ${offset}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateParallax();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [activeTab, isIos]);

  // Restore each tab's own scroll position if visited earlier in this session;
  // otherwise start from the top (or the 16:7 middle banner crop on Android mobile).
  useEffect(() => {
    const isMobileMap = activeTab === 'map' && window.innerWidth < 640;
    const saved = tabScrollRef.current[activeTab];
    const targetY = isMobileMap
      ? 0
      : saved !== undefined
        ? saved
        : getDefaultTabTop(activeTab);

    const raf = window.requestAnimationFrame(() => {
      window.scrollTo(0, targetY);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [activeTab, isIos]);

  // Mobile horizontal swipe to switch between tabs.
  // Works over the bottom floating menu bar on all tabs (including Course Map),
  // while skipping touches on the Leaflet map itself so map panning still works.
  useEffect(() => {
    const TAB_ORDER: TabId[] = ['schedule', 'riders', 'map', 'travel', 'guide'];
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let tracking = false;
    let startedOnNav = false;

    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 640 || e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      const onBottomNav = Boolean(target?.closest('nav[aria-label="Primary"]'));

      if (!onBottomNav) {
        if (activeTab === 'map') return;
        if (
          target?.closest(
            '.leaflet-container, input, textarea, select, [role="slider"], [data-no-tab-swipe]'
          )
        ) {
          return;
        }
      }

      // Avoid hijacking edge back/forward browser swipe gestures (within 24px of screen edges)
      const x = e.touches[0].clientX;
      if (!onBottomNav && (x < 24 || x > window.innerWidth - 24)) return;

      startX = x;
      startY = e.touches[0].clientY;
      startTime = Date.now();
      startedOnNav = onBottomNav;
      tracking = true;
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!tracking || e.changedTouches.length !== 1) return;
      tracking = false;

      const dt = Date.now() - startTime;
      if (dt > 600) return;

      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const minHorizontal = startedOnNav ? 44 : 64;

      if (Math.abs(dx) < minHorizontal || Math.abs(dy) > 64 || Math.abs(dx) < Math.abs(dy) * 1.5) {
        return;
      }

      const idx = TAB_ORDER.indexOf(activeTab);
      if (idx === -1) return;
      const nextIdx = dx < 0 ? idx + 1 : idx - 1;
      if (nextIdx >= 0 && nextIdx < TAB_ORDER.length) {
        switchTab(TAB_ORDER[nextIdx], {
          slideDir: dx < 0 ? 'from-right' : 'from-left',
        });
      }
    };

    const onTouchCancel = () => {
      tracking = false;
    };

    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchCancel, { passive: true });
    return () => {
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchCancel);
    };
  }, [activeTab]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => setInstallPrompt(null);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setInstallPrompt(null);
      }
      return;
    }
    if (isIosBrowser) {
      setShowIosInstallHelp(true);
    }
  };

  const tabs: { id: TabId; label: string; icon: typeof CalendarDays }[] = [
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'riders', label: 'Start List', icon: Users },
    { id: 'map', label: 'Course', icon: MapIcon },
    { id: 'travel', label: 'Travel', icon: Compass },
    { id: 'guide', label: 'Guide', icon: Info },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#EAE0CE] text-slate-900">
      {/* Subtle 2.5px UCI Rainbow Top Hairline */}
      <div className="h-[3px] w-full uci-stripe sticky top-0 z-50" />

      {/* Panoramic Hero Banner Header (hidden on mobile when viewing Course Map for max screen space) */}
      <header
        className={`w-full max-w-4xl mx-auto sm:px-5 sm:pt-4 ${
          activeTab === 'map' ? 'hidden sm:block' : ''
        }`}
      >
        <div className="relative overflow-hidden sm:rounded-3xl border-b sm:border border-[#234D61] bg-[#123849] shadow-[0_14px_38px_-16px_rgba(14,38,50,0.38)]">
          {/* Full-Bleed Crisp Art Deco Banner (half-speed parallax as page closes the window) */}
          <div
            ref={bannerWrapRef}
            className={`relative w-full bg-[#123849] overflow-hidden ${
              isIos ? 'aspect-[16/7] sm:aspect-[16/5.5] max-h-56' : 'aspect-[1376/768]'
            }`}
          >
            <img
              ref={bannerImgRef}
              src="./hero-banner.jpg"
              alt="Art Deco poster of cyclo-cross racing on the North Sea beach in Ostend, Belgium"
              className={`absolute inset-0 w-full h-full object-cover object-[center_42%] select-none ${
                isIos ? '' : 'will-change-transform'
              }`}
            />
          </div>

          {/* Deep Ocean Title & Status Band Below Artwork */}
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#123849] flex flex-wrap items-start justify-between gap-3 border-t-2 border-[#C85A34]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-display">
                <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#EBB35E]">
                  UCI World Championships
                </span>
                <span className="text-white/30 text-[11px]">·</span>
                <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#B8CED9]">
                  Unofficial App
                </span>
                {isOffline && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-200 text-amber-900 px-2 py-0.5 text-[10px] font-semibold">
                    <WifiOff className="w-3 h-3" />
                    Offline
                  </span>
                )}
              </div>
              <h1 className="font-ostend uppercase whitespace-nowrap tracking-[0.025em] sm:tracking-[0.03em] text-[clamp(27px,8vw,36px)] sm:text-[36px] font-bold text-[#FBF7EE] leading-[1.06] mt-1">
                Ostend Cyclo-cross<span className="hidden sm:inline"> Worlds</span>
              </h1>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] sm:text-[13px] font-medium text-[#C5D8E2] leading-tight mt-2">
                <span className="inline-flex items-center gap-1 text-[#EAF2F6]">
                  <MapPin className="w-3 h-3 text-[#EBB35E]" />
                  Wellington Hippodrome &amp; Beach, Ostend
                </span>
                <span className="text-white/30 hidden sm:inline">•</span>
                <span>{EVENT_META.dateDisplay}</span>
              </div>
            </div>

            {(installPrompt || isIosBrowser) && (
              <button
                onClick={() => void handleInstallClick()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C85A34] hover:bg-[#B24D2A] text-white px-3.5 py-1.5 text-xs font-semibold shadow-xs transition-colors cursor-pointer shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Install App
              </button>
            )}
          </div>

          {/* Desktop / Tablet Integrated Pill Tab Bar */}
          <div className="hidden sm:block px-4 py-2.5 bg-[#0E2D3B] border-t border-[#234D61]">
            <div className="grid grid-cols-5 gap-1 bg-[#0A222D]/80 p-1 rounded-2xl">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => switchTab(tab.id)}
                    className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1E5269] text-white shadow-xs ring-1 ring-white/15'
                        : 'text-[#9AB5C2] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main
        className={`flex-1 w-full max-w-4xl mx-auto overflow-x-clip ${
          activeTab === 'map'
            ? 'px-2 sm:px-5 pt-2 sm:pt-4 pb-24 sm:pb-10'
            : 'px-4 sm:px-5 pt-3.5 pb-28 sm:pb-12'
        }`}
      >
        <div
          key={activeTab}
          className={
            tabSlideDir === 'from-right'
              ? 'tab-slide-from-right'
              : tabSlideDir === 'from-left'
                ? 'tab-slide-from-left'
                : undefined
          }
        >
          {activeTab === 'schedule' && (
            <ScheduleTab
              now={now}
              onNavigateTab={(tab) => switchTab(tab)}
              onOpenStartList={(cat) => {
                setStartListCategory(cat);
                switchTab('riders', { resetScroll: true });
              }}
            />
          )}
          {activeTab === 'riders' && (
            <StartListTab
              category={startListCategory}
              onCategoryChange={setStartListCategory}
            />
          )}
          {activeTab === 'map' && <CourseMapTab geo={geo} />}
          {activeTab === 'travel' && <TravelTab now={now} geo={geo} />}
          {activeTab === 'guide' && <GuideTab />}
        </div>
      </main>

      {/* Mobile Floating Glass Pill Bottom Navigation */}
      <nav
        aria-label="Primary"
        className="sm:hidden fixed bottom-0 inset-x-0 z-50 px-2.5 pb-safe pointer-events-none"
      >
        <div className="pointer-events-auto max-w-md mx-auto grid grid-cols-5 gap-0.5 p-1.5 rounded-2xl bg-[#123849]/95 backdrop-blur-xl border border-[#234D61] shadow-[0_12px_32px_-6px_rgba(14,38,50,0.35)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => switchTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-2 rounded-xl transition-all cursor-pointer ${
                  active
                    ? 'bg-[#1E5269] text-[#FBF7EE]'
                    : 'text-[#9AB5C2] hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                <span className={`text-[10.5px] ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      {/* iOS Add to Home Screen Guide Modal */}
      {showIosInstallHelp && (
        <div
          className="fixed inset-0 z-[60] bg-slate-950/45 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-4"
          onClick={() => setShowIosInstallHelp(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#FCFEFF] border border-[#CFE0EC] p-5 shadow-2xl space-y-3.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-base font-medium text-slate-900">
                  Add to home screen
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Install for quick offline access on race day.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIosInstallHelp(false)}
                aria-label="Close"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-2.5 text-xs text-slate-700">
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#0C4A6E]/10 text-[#0C4A6E] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                  1
                </span>
                <span>
                  Tap the{' '}
                  <span className="font-semibold text-slate-900 whitespace-nowrap">
                    <Share className="inline w-3.5 h-3.5 text-[#0C4A6E] mr-1 -mt-0.5" />
                    Share
                  </span>{' '}
                  button in {isIosChrome ? 'the top address bar' : 'the browser toolbar'}.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#0C4A6E]/10 text-[#0C4A6E] font-semibold flex items-center justify-center shrink-0 text-[11px]">
                  2
                </span>
                <span>
                  Scroll down and tap{' '}
                  <strong className="font-semibold text-slate-900">Add to Home Screen</strong>, then{' '}
                  <strong className="font-semibold text-slate-900">Add</strong>.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosInstallHelp(false)}
              className="w-full rounded-xl bg-[#0C4A6E] hover:bg-[#083A57] text-white text-xs font-semibold py-2.5 transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
