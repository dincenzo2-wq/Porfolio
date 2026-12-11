import { Settings } from 'lucide-react';
import dincoLogo from '../assets/images/dinco-logo.png';
import { SITE_NAV_ITEMS } from './Navbar';
import type { SiteProfileData } from '../types/portfolio';

interface FooterProps {
  profile: SiteProfileData;
  onOpenContact: () => void;
  onNavigateAdmin: () => void;
}

export function Footer({ profile, onOpenContact, onNavigateAdmin }: FooterProps) {
  return (
    <footer className="bg-[#FAF8F3] text-[#172542] pt-12 pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#172542]/10">
          {/* Brand Column with transparent dinco PNG logo */}
          <div className="md:col-span-5 flex items-start gap-4">
            <img
              src={dincoLogo}
              alt="dinco — Capturing Every Moment"
              className="w-16 h-16 object-contain shrink-0"
            />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-bricolage font-extrabold text-lg uppercase text-[#172542]">
                <span>{profile.fullName}</span>
                <span aria-hidden="true" className="text-[#0E84F5]">✦</span>
              </div>
              <p className="text-sm text-[#4B5B78] max-w-sm">
                {profile.roleTitle || 'Videographer & Video Editor'} — {profile.location || 'TP. Hồ Chí Minh'}.
              </p>
            </div>
          </div>

          {/* Contact Column (44px touch targets on mobile) */}
          <div className="md:col-span-4 space-y-2">
            <div className="font-bricolage text-xs font-bold tracking-[0.04em] text-[#4B5B78]">
              Liên hệ
            </div>
            <ul className="space-y-1 text-sm text-[#4B5B78]">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] hover:text-[#1356C8] transition-colors"
                >
                  {profile.email}
                </a>
              </li>
              <li className="py-1">Zalo / SĐT: {profile.zalo || profile.phone}</li>
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[32px] text-[#1356C8] font-semibold hover:underline cursor-pointer"
                >
                  Gửi yêu cầu báo giá →
                </button>
              </li>
            </ul>
          </div>

          {/* Navigate Column — 100% synced with Navbar numbering */}
          <div className="md:col-span-3 space-y-2">
            <div className="font-bricolage text-xs font-bold tracking-[0.04em] text-[#4B5B78]">
              Điều hướng
            </div>
            <ul className="space-y-0.5 text-sm text-[#4B5B78]">
              {SITE_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[32px] hover:text-[#172542] transition-colors"
                  >
                    <span className="font-bricolage text-xs text-[#1356C8] font-bold tabular-nums">
                      {item.num}
                    </span>
                    <span>· {item.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Admin Link */}
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#4B5B78]">
          <div className="tabular-nums">
            © {new Date().getFullYear()} dinco · {profile.fullName} — Capturing Every Moment
          </div>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] sm:min-h-[36px] rounded-lg hover:bg-[#EAF2FE] hover:text-[#1356C8] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Quản trị (/admin)</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
