import {
  ArrowUpRight,
  AtSign,
  Mail,
  MapPin,
  MessageCircle,
  Settings,
} from 'lucide-react';
import type { SiteBrandingData, SiteProfileData } from '../types/portfolio';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  profile: SiteProfileData;
  branding?: SiteBrandingData;
  onOpenContact: () => void;
  onNavigateAdmin: () => void;
}

function isUsableValue(value?: string): boolean {
  const v = (value || '').trim();
  return Boolean(v) && !v.includes('[');
}

function formatLocation(location?: string): string {
  const raw = (location || '').trim();
  if (!raw) return 'TP.HCM, Việt Nam';
  if (/h[ồo]\s*ch[íi]\s*minh/i.test(raw)) return 'TP.HCM, Việt Nam';
  return raw;
}

function formatPersonName(raw: string): string {
  const letters = raw.replace(/[^A-Za-zÀ-ỹ]/g, '');
  const isCaps =
    letters.length > 0 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
  if (!isCaps) return raw;
  return raw
    .toLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

const FOOTER_LINKS = [
  { href: '#ho-so', label: 'Hồ sơ' },
  { href: '#du-an', label: 'Dự án' },
  { href: '#dich-vu', label: 'Dịch vụ' },
  { href: '#quy-trinh', label: 'Quy trình' },
];

export function Footer({ profile, branding, onOpenContact, onNavigateAdmin }: FooterProps) {
  const fullName = formatPersonName((profile.fullName || 'Trần Quốc Vinh').trim());
  const brandLabel = branding?.brandName?.trim() || fullName;
  const availability = profile.availabilityText?.trim() || 'Đang nhận lịch quay dựng';

  const zaloRaw = (profile.zalo || profile.phone || '').trim();
  const zaloDigits = zaloRaw.replace(/\D/g, '');
  const zaloHref = zaloDigits.length >= 8 ? `https://zalo.me/${zaloDigits}` : undefined;
  const zaloLabel = isUsableValue(zaloRaw) ? zaloRaw : undefined;

  const telegram = isUsableValue(profile.telegram) ? profile.telegram.trim() : undefined;
  const telegramHref = telegram
    ? `https://t.me/${telegram.replace(/^@/, '')}`
    : undefined;

  const linkClass =
    'type-small inline-flex min-h-11 min-w-11 items-center text-[var(--app-text-2)] transition-colors duration-150 hover:text-white sm:min-h-9 sm:min-w-0';

  return (
    <footer className="border-t border-white/10 bg-black px-5 pb-[calc(40px+var(--safe-bottom))] pt-14 text-white sm:px-8 sm:pt-16">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Brand summary */}
          <div className="space-y-4 lg:col-span-5">
            <a
              href="#top"
              aria-label={`${brandLabel} — về đầu trang`}
              className="inline-flex min-h-11 min-w-11 items-center gap-3 rounded-lg sm:min-h-0"
            >
              <BrandLogo branding={branding} height={36} />
              {(branding?.showBrandName !== false) && (
                <span className="type-subtitle font-semibold tracking-tight text-white">
                  {brandLabel}
                </span>
              )}
            </a>
            {profile.positioning?.trim() && (
              <p className="type-small max-w-[38ch] text-[var(--app-text-2)]">
                {profile.positioning}
              </p>
            )}
            <div className="type-small inline-flex items-center gap-2 text-[var(--app-text-2)]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--app-accent-bright)]" />
              <span>{availability}</span>
            </div>
          </div>

          {/* Explore */}
          <nav aria-label="Khám phá" className="space-y-3 lg:col-span-3">
            <div className="type-small font-medium text-white">Khám phá</div>
            <ul className="space-y-0.5 sm:space-y-2">
              {FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className={linkClass}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div className="space-y-3 lg:col-span-4">
            <div className="type-small font-medium text-white">Liên hệ</div>
            <ul className="type-small space-y-0.5 sm:space-y-2">
              {profile.email && (
                <li>
                  <a
                    href={`mailto:${profile.email.replace(/\s+/g, '')}`}
                    className={`gap-2.5 ${linkClass}`}
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                    <span className="[overflow-wrap:anywhere]">{profile.email}</span>
                  </a>
                </li>
              )}
              {(zaloHref || zaloLabel) && (
                <li>
                  {zaloHref ? (
                    <a
                      href={zaloHref}
                      target="_blank"
                      rel="noreferrer"
                      className={`gap-2.5 ${linkClass}`}
                    >
                      <MessageCircle className="h-4 w-4 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                      <span className="tabular-nums">{zaloLabel || zaloRaw}</span>
                    </a>
                  ) : (
                    <span className="type-small inline-flex min-h-11 items-center gap-2.5 text-[var(--app-text-2)] sm:min-h-0">
                      <MessageCircle className="h-4 w-4 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                      <span className="tabular-nums">{zaloLabel}</span>
                    </span>
                  )}
                </li>
              )}
              {telegramHref && (
                <li>
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noreferrer"
                    className={`gap-2.5 ${linkClass}`}
                  >
                    <AtSign className="h-4 w-4 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                    <span>{telegram}</span>
                  </a>
                </li>
              )}
              <li className="type-small inline-flex min-h-11 items-center gap-2.5 text-[var(--app-text-2)] sm:min-h-0">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                <span>{formatLocation(profile.location)}</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={onOpenContact}
              className="type-small inline-flex min-h-11 cursor-pointer items-center gap-2 font-medium text-white underline decoration-[var(--app-accent-bright)] decoration-[1.5px] underline-offset-[6px] transition-colors duration-150 hover:text-white sm:pt-1"
            >
              Gửi brief dự án
              <ArrowUpRight className="h-4 w-4 text-[var(--app-accent-bright)]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-6">
          <span className="type-small text-[var(--app-text-3)]">
            © {new Date().getFullYear()} {fullName}
          </span>
          <button
            type="button"
            onClick={onNavigateAdmin}
            className="type-meta inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-medium text-[var(--app-text-3)] underline-offset-4 transition-colors duration-150 hover:text-white hover:underline sm:min-h-8"
          >
            <Settings className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Quản trị</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
