import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import type { SiteBrandingData, SiteProfileData } from '../types/portfolio';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  profile?: SiteProfileData;
  branding?: SiteBrandingData;
  onOpenContact: () => void;
  position?: string;
}

/** Section order follows the page reading order: hero → profile → projects → services → process → contact. */
export const SITE_NAV_ITEMS = [
  { label: 'Hồ sơ', id: 'ho-so', href: '#ho-so' },
  { label: 'Dự án', id: 'du-an', href: '#du-an' },
  { label: 'Dịch vụ', id: 'dich-vu', href: '#dich-vu' },
  { label: 'Quy trình', id: 'quy-trinh', href: '#quy-trinh' },
  { label: 'Liên hệ', id: 'lien-he', href: '#lien-he' },
];

const APP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function Navbar({ profile, branding, onOpenContact }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');
  const [hoveredId, setHoveredId] = useState<string>('');
  // Morphing scroll navbar (inspired by the 21st.dev pattern, written from
  // scratch): transparent over the dark hero, then a floating light capsule
  // once the page scrolls. Deep downward scroll compacts it a step further;
  // scrolling back up restores it immediately. It never hides entirely, so
  // navigation is always reachable.
  const [capsule, setCapsule] = useState(false);
  const [compact, setCompact] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const availability = profile?.availabilityText?.trim() || 'Đang nhận lịch quay dựng';

  // Scroll-spy tracks the same section order as the page.
  useEffect(() => {
    const spyIds = SITE_NAV_ITEMS.map((item) => item.id);
    let frame = 0;

    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const atBottom = window.innerHeight + window.scrollY >= doc.scrollHeight - 4;
      if (atBottom) {
        setActiveId(SITE_NAV_ITEMS[SITE_NAV_ITEMS.length - 1].id);
        return;
      }

      const probeY = 148;
      let current = '';
      for (const id of spyIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probeY) {
          current = id;
        }
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, []);

  // Morph state follows scroll position + direction. Threshold sits just
  // past the hero's first screenful of movement so the bar is already a
  // capsule before the light sections arrive underneath it.
  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      lastY = y;
      setCapsule(y > 96);
      if (y <= 560 || dy < -4) {
        setCompact(false);
      } else if (dy > 4) {
        setCompact(true);
      }
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener('scroll', requestUpdate);
    };
  }, []);

  // Mobile sheet is a modal while open: lock background scroll, move focus inside,
  // keep Tab/Shift+Tab inside the sheet, close on Escape or outside tap and restore focus.
  useEffect(() => {
    if (!mobileOpen) return;
    const root = document.documentElement;
    const prevHtmlOverflow = root.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    root.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    const getPanelItems = () => {
      const panel = menuRef.current;
      if (!panel) return [] as HTMLElement[];
      return [...panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter(
        (el) => el.getClientRects().length > 0
      );
    };

    // Move focus to the first menu item once the sheet has mounted.
    const focusTimer = window.setTimeout(() => {
      getPanelItems()[0]?.focus({ preventScroll: true });
    }, 60);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMobileOpen(false);
        menuToggleRef.current?.focus();
        return;
      }
      if (e.key !== 'Tab') return;
      const panelItems = getPanelItems();
      if (panelItems.length === 0) return;
      // Cycle follows DOM order: visible close toggle → sheet links + CTA → back to toggle.
      const toggle = menuToggleRef.current;
      const cycle = toggle ? [toggle, ...panelItems] : panelItems;
      const first = cycle[0];
      const last = cycle[cycle.length - 1];
      const active = document.activeElement as HTMLElement | null;
      if (!active || !cycle.includes(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.clearTimeout(focusTimer);
      root.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  // Close the sheet automatically when resizing up to desktop.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const scrollToHash = useCallback((href: string) => {
    const id = href.replace(/^#/, '');
    const el = document.getElementById(id);
    if (!el) return;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    if (window.history?.replaceState) {
      window.history.replaceState(null, '', `#${id}`);
    }
  }, []);

  const handleNavClick = (href: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (mobileOpen) {
      setMobileOpen(false);
      window.requestAnimationFrame(() => scrollToHash(href));
    } else {
      scrollToHash(href);
    }
  };

  // Opening the mobile sheet forces the capsule look so the bar and the
  // light sheet read as one surface even at the very top of the hero.
  const isCapsule = capsule || mobileOpen;
  const onHero = !isCapsule;
  const pillId = hoveredId || activeId;
  const focusRing = onHero
    ? 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white'
    : 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111111]';

  return (
    <>
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-backdrop"
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: APP_EASE }}
            className="fixed inset-0 z-40 bg-black/25 lg:hidden"
          />
        )}
      </AnimatePresence>

      <header
        ref={headerRef}
        onFocusCapture={() => setCompact(false)}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
          isCapsule ? 'px-3 sm:px-6' : 'px-0'
        }`}
      >
        <div
          className={`pointer-events-auto mx-auto flex w-full items-center justify-between gap-3 border transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            isCapsule
              ? `mt-[calc(12px+var(--safe-top))] max-w-[1100px] rounded-full border-[rgba(17,17,17,0.08)] bg-[rgba(247,246,243,0.8)] pl-5 pr-2 shadow-[0_12px_40px_rgba(17,17,17,0.10)] backdrop-blur-xl backdrop-saturate-150 sm:pl-6 ${
                  compact ? 'h-12' : 'h-14'
                }`
              : 'mt-[var(--safe-top)] h-[72px] max-w-[1240px] rounded-none border-transparent bg-transparent px-5 shadow-none sm:px-8'
          }`}
        >
          <a
            href="#top"
            onClick={handleNavClick('#top')}
            aria-label={`${branding?.brandName?.trim() || profile?.shortMark?.trim() || 'Portfolio'} — về đầu trang`}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full pr-2 ${focusRing}`}
          >
            <BrandLogo
              branding={branding}
              tone={onHero ? 'light' : 'ink'}
              height={Math.min(Math.max(branding?.logoHeight || 22, 18), 26)}
              className={
                onHero ? '[filter:drop-shadow(0_1px_10px_rgba(0,0,0,0.45))]' : ''
              }
            />
            {branding?.showBrandName && branding.brandName?.trim() && (
              <span
                className={`type-small hidden whitespace-nowrap font-semibold tracking-tight transition-colors duration-300 sm:inline ${
                  onHero
                    ? 'text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]'
                    : 'text-[#111111]'
                }`}
              >
                {branding.brandName.trim()}
              </span>
            )}
          </a>

          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:block"
            onMouseLeave={() => setHoveredId('')}
          >
            <ul className="flex items-center gap-1">
              {SITE_NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                const showPill = pillId === item.id;
                return (
                  <li key={item.href} onMouseEnter={() => setHoveredId(item.id)}>
                    <a
                      href={item.href}
                      onClick={handleNavClick(item.href)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`type-small relative inline-flex min-h-10 items-center whitespace-nowrap rounded-full px-3.5 font-medium transition-colors duration-200 ${focusRing} ${
                        onHero
                          ? `${
                              isActive || showPill ? 'text-white' : 'text-white/85'
                            } [text-shadow:0_1px_14px_rgba(0,0,0,0.65)] hover:text-white`
                          : isActive || showPill
                            ? 'text-[#111111]'
                            : 'text-[var(--app-text-2)] hover:text-[#111111]'
                      }`}
                    >
                      {showPill && (
                        <motion.span
                          layoutId="nav-pill"
                          aria-hidden="true"
                          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          className={`absolute inset-0 rounded-full ${
                            onHero ? 'bg-white/15' : 'bg-[rgba(17,17,17,0.06)]'
                          }`}
                        />
                      )}
                      <span className="relative">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <button
                type="button"
                onClick={onOpenContact}
                className={`type-small inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 font-medium transition-colors duration-300 ${focusRing} ${
                  onHero
                    ? 'bg-white text-[#111111] shadow-[0_10px_30px_rgba(0,0,0,0.22)] hover:bg-[#efede8]'
                    : 'bg-[#111111] text-[#f7f6f3] hover:bg-[#2b2b2b]'
                }`}
              >
                <span>Bắt đầu dự án</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            <button
              ref={menuToggleRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className={`inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-300 lg:hidden ${focusRing} ${
                onHero
                  ? 'border-white/25 bg-white/10 text-white backdrop-blur-md hover:bg-white/20'
                  : 'border-[var(--app-border-control)] bg-white text-[#111111] hover:bg-[#efede8]'
              }`}
            >
              {mobileOpen ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              key="mobile-menu"
              ref={menuRef}
              id="mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Menu điều hướng"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: APP_EASE }}
              className="fixed inset-x-3 top-[calc(76px+var(--safe-top))] z-50 max-h-[calc(100svh-96px-var(--safe-top)-var(--safe-bottom))] overflow-y-auto overscroll-contain rounded-[24px] border border-[var(--app-border)] bg-white p-3 pb-[calc(12px+var(--safe-bottom))] shadow-[0_24px_60px_rgba(17,17,17,0.14)] sm:inset-x-6 lg:hidden"
            >
              <nav aria-label="Điều hướng di động">
                <ul className="space-y-1">
                  {SITE_NAV_ITEMS.map((item) => {
                    const isActive = activeId === item.id;
                    return (
                      <li key={item.href}>
                        <a
                          href={item.href}
                          onClick={handleNavClick(item.href)}
                          aria-current={isActive ? 'location' : undefined}
                          className={`type-subtitle flex min-h-14 items-center justify-between rounded-[14px] px-4 transition-colors ${
                            isActive
                              ? 'bg-[#efede8] text-[#111111]'
                              : 'text-[var(--app-text-2)] hover:bg-[#f7f6f3] hover:text-[#111111]'
                          }`}
                        >
                          <span>{item.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-[#111111]"
                            />
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="type-small mt-4 flex items-center gap-2 border-t border-[var(--app-border)] px-2 pt-4 text-[var(--app-text-2)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                <span>{availability}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenContact();
                }}
                className="btn-primary mt-4 w-full"
              >
                <span>Bắt đầu dự án</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
