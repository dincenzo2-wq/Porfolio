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
    <footer className="bg-[var(--bg-paper-sunken)] text-[var(--ink-navy)] border-t border-[var(--border-grid)] pt-12 pb-10">
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[var(--border-grid)]">
          {/* Brand Column */}
          <div className="md:col-span-5 flex items-start gap-4">
            <img
              src={dincoLogo}
              alt="dinco — Capturing Every Moment"
              loading="lazy"
              className="w-16 h-16 object-contain shrink-0"
            />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 font-display font-bold text-lg text-[var(--ink-navy)]">
                <span>{profile.fullName}</span>
                <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
              </div>
              <p className="text-sm font-medium text-[var(--ink-muted)] max-w-sm">
                {profile.roleTitle || 'Videographer & Video Editor'} —{' '}
                {profile.location || 'TP. Hồ Chí Minh'}.
              </p>
            </div>
          </div>

          {/* Contact Column (min 44px touch targets) */}
          <div className="md:col-span-4 space-y-2">
            <div className="dinco-meta text-[var(--ink-muted)]">Liên hệ</div>
            <ul className="space-y-1 text-sm font-semibold text-[var(--ink-muted)]">
              {profile.email && (
                <li>
                  <a
                    href={`mailto:${profile.email}`}
                    className="inline-flex items-center min-h-[44px] sm:min-h-[36px] hover:text-[var(--accent-cobalt)] transition-colors break-all"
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
                  className="inline-flex items-center min-h-[44px] sm:min-h-[36px] text-[var(--accent-cobalt)] font-bold hover:underline cursor-pointer"
                >
                  Gửi yêu cầu báo giá →
                </button>
              </li>
            </ul>
          </div>

          {/* Navigate Column — synced with Navbar */}
          <div className="md:col-span-3 space-y-2">
            <div className="dinco-meta text-[var(--ink-muted)]">Điều hướng</div>
            <ul className="space-y-0.5 text-sm font-semibold text-[var(--ink-muted)]">
              {SITE_NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-[36px] hover:text-[var(--ink-navy)] transition-colors"
                  >
                    <span className="dinco-meta text-[var(--accent-cobalt)]">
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
        <div className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold text-[var(--ink-muted)]">
          <div className="tabular-nums">
            © {new Date().getFullYear()} dinco · {profile.fullName} — Capturing Every Moment
          </div>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="inline-flex items-center gap-1.5 px-3 min-h-[44px] rounded-[var(--radius-tag)] hover:bg-[var(--accent-washi)] hover:text-[var(--accent-cobalt)] transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Quản trị (/admin)</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
