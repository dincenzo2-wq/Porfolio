import { ArrowDownRight } from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import type { SiteProfileData } from '../../types/portfolio';
import { SparkleMark } from './TactileProps';

interface HeroDossierProps {
  profile: SiteProfileData;
  onOpenContact: () => void;
}

export function HeroDossier({ profile, onOpenContact }: HeroDossierProps) {
  return (
    <section
      id="top"
      className="relative overflow-x-clip pt-8 pb-6 sm:pt-12 sm:pb-8 lg:min-h-[55svh] lg:max-h-[62svh] flex items-center"
    >
      <div className="relative w-full max-w-5xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)]">
        {/* Decorative floating scrapbook stickers — desktop/tablet only (>=768px) so <768px & 360px stay 100% clean */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex items-center gap-2 absolute -top-2 left-4 lg:left-8 -rotate-4 px-3 py-1.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)]"
        >
          <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
          <span className="dinco-handnote text-[var(--ink-navy)]">
            nhật ký thủ công · 2026
          </span>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex items-center gap-2 absolute top-0 right-4 lg:right-8 rotate-3 p-2 rounded-[var(--radius-sticker)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)]"
        >
          <img
            src={dincoLogo}
            alt=""
            className="w-10 h-10 object-contain"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:inline-flex items-center gap-1.5 absolute bottom-2 left-10 rotate-3 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[2px_2px_0px_var(--ink-navy)]"
        >
          <span className="dinco-handnote">quay &amp; dựng bằng cảm xúc</span>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:inline-flex items-center gap-1.5 absolute bottom-3 right-10 -rotate-3 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--bg-paper-sunken)] border-2 border-[var(--border-ink)] shadow-[2px_2px_0px_var(--ink-navy)]"
        >
          <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
          <span className="dinco-handnote">
            {profile.location === 'TP. Hồ Chí Minh' ? 'Sài Gòn, VN' : profile.location || 'Sài Gòn, VN'}
          </span>
        </div>

        {/* Center Editorial Poster Typography */}
        <div className="text-center space-y-5 max-w-3xl mx-auto py-2 sm:py-4">
          {/* Compact inline handnote + SparkleMark (always visible, tidy on mobile) */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2">
            <SparkleMark className="w-4 h-4 text-[var(--accent-cobalt)]" />
            <span className="dinco-handnote">
              {profile.fullName || 'Trần Quốc Vinh'} — capturing every moment
            </span>
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
          </div>

          {/* Oversized Fraunces Editorial Poster Headline */}
          <h1
            className="font-display font-bold text-[var(--ink-navy)] leading-[1.03] tracking-tight break-words"
            style={{ fontSize: 'clamp(2.5rem, 6.2vw, 5.15rem)' }}
          >
            Kể chuyện bằng{' '}
            <span className="italic text-[var(--accent-cobalt)]">
              nhịp khung hình.
            </span>
          </h1>

          {profile.heroIntro?.trim() && (
            <p className="text-[var(--text-body)] sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-[54ch] mx-auto">
              {profile.heroIntro}
            </p>
          )}

          {/* 1 Primary CTA (scrolls to ProjectArchiveSection) + 1 Minimal Secondary Link */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <a
              href="#du-an"
              className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 whitespace-nowrap"
            >
              <span>Khám phá kho phim</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex items-center gap-1.5 px-2 min-h-[44px] text-sm font-bold text-[var(--ink-navy)] hover:text-[var(--accent-cobalt)] underline underline-offset-4 decoration-[var(--accent-cobalt)]/50 hover:decoration-[var(--accent-cobalt)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Trao đổi dự án mới →</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
