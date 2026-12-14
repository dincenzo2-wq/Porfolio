import { Settings } from 'lucide-react';
import dincoLogo from '../assets/images/dinco-logo.png';
import { SITE_NAV_ITEMS } from './Navbar';
import type { SiteProfileData } from '../types/portfolio';
import { SparkleMark } from './creative-files/TactileProps';

interface FooterProps {
  profile: SiteProfileData;
  onOpenContact: () => void;
  onNavigateAdmin: () => void;
}

export function Footer({ profile, onOpenContact, onNavigateAdmin }: FooterProps) {
  return (
    <footer className="bg-[var(--bg-torn-black)] text-white border-t border-white/12 pt-12 pb-10">
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/12">
          {/* Brand Column */}
          <div className="md:col-span-5 flex items-start gap-4">
            <div className="p-1.5 rounded-[var(--radius-tag)] bg-white shrink-0">
              <img
                src={dincoLogo}
                alt="dinco — Capturing Every Moment"
                loading="lazy"
                className="w-12 h-12 object-contain"
              />
            </div>
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-display font-bold text-lg text-white">
                <span>{profile.fullName}</span>
                <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)]" />
              </div>
              <p className="text-sm font-medium text-white/70 max-w-sm">
                {profile.roleTitle || 'Videographer & Video Editor'} —{' '}
                {profile.location || 'TP. Hồ Chí Minh'}.
              </p>
            </div>
          </div>

          {/* Contact Column (min 44px touch targets) */}
          <div className="md:col-span-4 space-y-2">
            <div className="dinco-meta text-white/55">Liên hệ</div>
            <ul className="space-y-1 text-sm font-semibold text-white/75">
              {profile.email && (
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] hover:text-[var(--accent-washi)] transition-colors break-all"
                  >
                    {profile.email}
                  </a>
                </li>
              )}
              {(profile.zalo || profile.phone) && (
                <li className="py-1 tabular-nums">
                  Zalo / SĐT: {profile.zalo || profile.phone}
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-[var(--accent-washi)] font-bold hover:text-white hover:underline cursor-pointer"
                >
                  Gửi yêu cầu báo giá →
                </button>
              </li>
            </ul>
          </div>

          {/* Navigate Column — synced with Navbar */}
          <div className="md:col-span-3 space-y-2">
            <div className="dinco-meta text-white/55">Điều hướng</div>
            <ul className="space-y-0.5 text-sm font-semibold text-white/75">
              {SITE_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] hover:text-white transition-colors"
                  >
                    <span className="dinco-meta text-[var(--accent-washi)] inline-block w-5 shrink-0">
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
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-white/60">
          <div className="tabular-nums">
            © {new Date().getFullYear()} dinco · {profile.fullName} — Capturing Every Moment
          </div>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-[var(--radius-tag)] text-white/75 hover:bg-white/10 hover:text-[var(--accent-washi)] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Quản trị (/admin)</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
