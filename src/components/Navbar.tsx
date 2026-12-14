import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import dincoLogo from '../assets/images/dinco-logo.png';
import type { SiteBrandingData, SiteProfileData } from '../types/portfolio';
import { SparkleMark } from './creative-files/TactileProps';

interface NavbarProps {
  profile?: SiteProfileData;
  branding?: SiteBrandingData;
  onOpenContact: () => void;
  position?: string;
}

export const SITE_NAV_ITEMS = [
  { num: '01', label: 'Khung hình', id: 'khung-hinh', href: '#khung-hinh' },
  { num: '02', label: 'Dự án', id: 'du-an', href: '#du-an' },
  { num: '03', label: 'Hồ sơ', id: 'ho-so', href: '#ho-so' },
  { num: '04', label: 'Dịch vụ', id: 'dich-vu', href: '#dich-vu' },
  { num: '05', label: 'Liên hệ', id: 'lien-he', href: '#lien-he' },
];

export function Navbar({ profile, onOpenContact }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('');

  const availability = profile?.availabilityText || 'Đang nhận lịch';
  const location = profile?.location || 'TP.HCM';

  // Accurate active section scroll spy
  useEffect(() => {
    const ids = SITE_NAV_ITEMS.map((i) => i.id);

    const updateActive = () => {
      const scrollAnchor = window.scrollY + window.innerHeight * 0.32;
      let current = '';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.offsetTop <= scrollAnchor) {
          current = id;
        }
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    window.addEventListener('resize', updateActive, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateActive);
      window.removeEventListener('resize', updateActive);
    };
  }, []);

  // Close mobile drawer on Escape
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--accent-cobalt)] text-white border-b-[3px] border-[var(--border-ink)] shadow-[0_6px_20px_rgba(15,23,42,0.22)]">
      {/* Bold anchor height: 68px (mobile) -> 84px (desktop) */}
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] h-[68px] md:h-[84px] flex items-center justify-between gap-3">
        {/* Left: dinco Brand Mark */}
        <a
          href="#top"
          className="inline-flex items-center gap-3 group shrink-0 whitespace-nowrap"
        >
          <span className="inline-flex items-center justify-center p-1.5 rounded-[var(--radius-tag)] bg-white border-2 border-[var(--border-ink)] shrink-0 transition-transform duration-[var(--duration-fast)] group-hover:scale-105">
            <img
              src={dincoLogo}
              alt="dinco — Capturing Every Moment"
              className="h-8 w-8 md:h-9 md:w-9 object-contain shrink-0"
            />
          </span>
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="font-display font-bold text-xl md:text-2xl tracking-tight text-white">
              dinco
            </span>
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)]" />
            <span className="hidden lg:inline text-xs font-bold uppercase tracking-wider text-white/85 group-hover:text-white transition-colors whitespace-nowrap">
              Archive
            </span>
          </div>
        </a>

        {/* Center: Max 5 nav links, strictly single-line, hidden below 768px (md) */}
        <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-1.5 shrink-0">
          {SITE_NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`px-3 lg:px-3.5 py-2 rounded-[var(--radius-tag)] text-sm font-bold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[var(--ink-navy)] text-white'
                    : 'text-white/95 hover:text-white hover:bg-white/15'
                }`}
              >
                <span className="dinco-meta text-[var(--accent-washi)]">
                  {item.num}
                </span>
                <span className="whitespace-nowrap">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right: 1 High-Contrast White Primary CTA + Mobile Drawer Trigger (<768px) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenContact}
            className="hidden md:inline-flex items-center gap-1.5 px-6 min-h-[46px] rounded-[var(--radius-pill)] bg-white hover:bg-[var(--accent-washi)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] text-sm font-extrabold whitespace-nowrap shrink-0 transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
          >
            <span>Liên hệ</span>
            <span aria-hidden="true">→</span>
          </button>

          {/* Mobile Drawer Trigger (< 768px) — min 44x44px */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[var(--radius-tag)] border-2 border-[var(--border-ink)] bg-white text-[var(--ink-navy)] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer (< 768px) */}
      {mobileOpen && (
        <div className="md:hidden border-t-2 border-[var(--border-ink)] bg-[var(--bg-sticker)] px-[var(--space-md)] py-[var(--space-md)] space-y-3 shadow-[var(--shadow-sticker)]">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-washi)] border border-[var(--accent-cobalt)]/25 text-xs font-semibold text-[var(--ink-navy)]">
            <span className="w-2 h-2 rounded-full bg-[var(--accent-rec)] animate-rec-blink shrink-0" />
            <span>
              {location === 'TP. Hồ Chí Minh' ? 'TP.HCM' : location} · {availability}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {SITE_NAV_ITEMS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2 px-3.5 min-h-[44px] rounded-[var(--radius-tag)] border text-sm font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-[var(--accent-washi)] border-[var(--accent-cobalt)] text-[var(--accent-cobalt)]'
                      : 'bg-[var(--bg-paper)] border-[var(--border-grid)] text-[var(--ink-navy)] hover:bg-[var(--accent-washi)]/60'
                  }`}
                >
                  <span className="dinco-meta text-[var(--accent-cobalt)]">
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </a>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenContact();
            }}
            className="w-full min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] text-sm font-bold cursor-pointer"
          >
            Gửi yêu cầu báo giá →
          </button>
        </div>
      )}
    </header>
  );
}
