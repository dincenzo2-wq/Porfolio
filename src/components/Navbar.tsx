import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import dincoLogo from '../assets/images/dinco-logo.png';
import type { SiteBrandingData, SiteProfileData } from '../types/portfolio';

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

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F3]/95 backdrop-blur-md border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* dinco Brand Mark (transparent PNG — zero beige box) */}
        <a
          href="#top"
          className="inline-flex items-center gap-2.5 group shrink-0 whitespace-nowrap"
        >
          <img
            src={dincoLogo}
            alt="dinco — Capturing Every Moment"
            className="h-11 w-11 object-contain shrink-0 transition-transform group-hover:scale-105"
          />
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span className="font-bricolage font-extrabold text-base tracking-tight text-[#1356C8]">
              dinco
            </span>
            <span aria-hidden="true" className="text-[#0E84F5] text-xs leading-none">
              ✦
            </span>
            <span className="hidden sm:inline text-xs font-medium text-[#4B5B78] group-hover:text-[#172542] transition-colors whitespace-nowrap">
              Quay &amp; Dựng
            </span>
          </div>
        </a>

        {/* Desktop Nav Links — strictly single-line with active highlight */}
        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1 shrink-0">
          {SITE_NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.href}
                href={item.href}
                className={`px-3 py-2 rounded-lg text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#EAF2FE] text-[#1356C8] font-semibold'
                    : 'text-[#4B5B78] hover:text-[#172542] hover:bg-[#EAF2FE]/60'
                }`}
              >
                <span className="font-bricolage text-xs text-[#1356C8] font-bold tabular-nums">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Right Status + Contact Pill */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden xl:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#172542]/12 text-xs text-[#172542] whitespace-nowrap shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-rec-blink shrink-0" />
            <span className="font-semibold">
              {location === 'TP. Hồ Chí Minh' ? 'TP.HCM' : location}
            </span>
            <span aria-hidden="true" className="text-[#172542]/25">
              ·
            </span>
            <span className="text-[#4B5B78]">{availability}</span>
          </div>

          <button
            type="button"
            onClick={onOpenContact}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-white text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-xs"
          >
            <span>Liên hệ</span>
            <span aria-hidden="true">→</span>
          </button>

          {/* Mobile Hamburger — WCAG 44x44px touch target */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-[#172542]/15 bg-white text-[#172542] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#172542]/10 bg-white px-4 py-4 space-y-3 shadow-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#EAF2FE] border border-[#1356C8]/15 text-xs font-medium text-[#172542]">
            <span className="w-2 h-2 rounded-full bg-[#DC2626] animate-rec-blink shrink-0" />
            <span>
              {location} · {availability}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {SITE_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 px-3.5 min-h-[44px] rounded-xl bg-[#FAF8F3] hover:bg-[#EAF2FE] text-sm font-medium text-[#172542] transition-colors"
              >
                <span className="font-bricolage text-xs text-[#1356C8] font-bold tabular-nums">
                  {item.num}
                </span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenContact();
            }}
            className="w-full min-h-[44px] rounded-xl bg-[#1356C8] hover:bg-[#0F46A6] text-white text-sm font-semibold cursor-pointer"
          >
            Gửi yêu cầu báo giá →
          </button>
        </div>
      )}
    </header>
  );
}
