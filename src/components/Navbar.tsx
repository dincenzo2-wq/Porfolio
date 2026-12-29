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
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const availability = profile?.availabilityText?.trim() || 'Đang nhận lịch quay dựng';

  // Scroll-spy tracks the same section order as the page and the floating pill.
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

  // Strengthen the glass pill once the page leaves the top.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-[3px] lg:hidden"
          />
        )}
      </AnimatePresence>

      <header
        ref={headerRef}
        className="fixed inset-x-0 top-0 z-50 px-3 pt-[calc(12px+var(--safe-top))] sm:px-6 sm:pt-[calc(20px+var(--safe-top))] lg:px-8"
      >
        <div
          data-scrolled={scrolled || mobileOpen ? 'true' : 'false'}
          className="glass-nav relative mx-auto flex h-14 w-full items-center justify-between gap-2 rounded-full pl-2 pr-2 sm:h-[58px] lg:w-fit lg:max-w-[calc(100vw-32px)] lg:gap-3 lg:pl-2 lg:pr-2"
        >
          <a
            href="#top"
            onClick={handleNavClick('#top')}
            aria-label={`${branding?.brandName?.trim() || profile?.shortMark?.trim() || 'Portfolio'} — về đầu trang`}
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-2 sm:min-h-10"
          >
            <BrandLogo
              branding={branding}
              height={Math.min(Math.max(branding?.logoHeight || 22, 18), 26)}
            />
            {branding?.showBrandName && branding.brandName?.trim() && (
              <span className="type-small hidden whitespace-nowrap font-semibold tracking-tight text-white sm:inline">
                {branding.brandName.trim()}
              </span>
            )}
          </a>

          {/* Desktop navigation: hugs pill width (Superwhisper compact floating pill). */}
          <nav aria-label="Điều hướng chính" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {SITE_NAV_ITEMS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      onClick={handleNavClick(item.href)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`type-small relative inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 font-medium transition-colors duration-150 ${
                        isActive
                          ? 'text-white'
                          : 'text-[var(--app-text-2)] hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          aria-hidden="true"
                          transition={{ duration: 0.28, ease: APP_EASE }}
                          className="pointer-events-none absolute inset-0 rounded-full bg-white/[0.08]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="relative z-10 h-1.5 w-1.5 rounded-full bg-[var(--app-accent)]"
                        />
                      )}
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
                className="btn-primary btn-primary--compact whitespace-nowrap"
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
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/12 bg-white/[0.04] text-white transition-colors duration-150 hover:bg-white/10 lg:hidden"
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
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.985 }}
              transition={{ duration: 0.2, ease: APP_EASE }}
              className="fixed inset-x-3 top-[calc(76px+var(--safe-top))] z-50 max-h-[calc(100svh-96px-var(--safe-top)-var(--safe-bottom))] overflow-y-auto overscroll-contain rounded-[24px] border border-white/10 bg-[#0f0f10]/97 p-3 pb-[calc(12px+var(--safe-bottom))] shadow-[0_28px_70px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:inset-x-6 sm:top-[calc(96px+var(--safe-top))] lg:hidden"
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
                          className={`type-subtitle flex min-h-14 items-center justify-between rounded-[16px] px-4 transition-colors ${
                            isActive
                              ? 'bg-[var(--app-accent-soft)] text-white'
                              : 'text-[var(--app-text-2)] hover:bg-white/[0.05] hover:text-white'
                          }`}
                        >
                          <span>{item.label}</span>
                          {isActive && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-[var(--app-accent)]"
                            />
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="type-small mt-4 flex items-center gap-2 border-t border-white/10 px-2 pt-4 text-[var(--app-text-2)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--app-accent)]" />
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
