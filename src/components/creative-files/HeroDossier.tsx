import { ArrowDownRight } from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import type { SiteProfileData } from '../../types/portfolio';
import { SparkleMark, TornNote } from './TactileProps';

interface HeroDossierProps {
  profile: SiteProfileData;
  onOpenContact: () => void;
}

export function HeroDossier({ profile, onOpenContact }: HeroDossierProps) {
  return (
    <section
      id="top"
      className="relative overflow-x-clip pt-10 pb-6 sm:pt-14 sm:pb-8 lg:min-h-[54svh] lg:max-h-[64svh] flex items-center"
    >
      <div className="relative w-full max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)]">
        {/* Decorative floating torn-paper notes & Dinco logo sticker — softly toned down so the headline commands focus */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:block absolute -top-3 left-4 lg:left-6 -rotate-4 opacity-70"
        >
          <TornNote tone="washi">
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
            <span className="dinco-handnote text-[var(--ink-navy)]">
              nhật ký thủ công · 2026
            </span>
          </TornNote>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex items-center gap-2 absolute -top-1 right-4 lg:right-6 rotate-3 p-1.5 rounded-[var(--radius-sticker)] bg-[var(--bg-sticker)]/90 border-2 border-[var(--border-ink)]/80 shadow-[3px_3px_0px_var(--ink-navy)] opacity-85"
        >
          <img
            src={dincoLogo}
            alt=""
            className="w-9 h-9 object-contain"
          />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute bottom-1 left-8 rotate-3 opacity-65"
        >
          <TornNote tone="white">
            <span className="dinco-handnote">quay &amp; dựng bằng cảm xúc</span>
          </TornNote>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute bottom-2 right-8 -rotate-3 opacity-65"
        >
          <TornNote tone="sunken">
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
            <span className="dinco-handnote">
              {profile.location === 'TP. Hồ Chí Minh' ? 'Sài Gòn, VN' : profile.location || 'Sài Gòn, VN'}
            </span>
          </TornNote>
        </div>

        {/* Center Editorial Poster Typography — Primary Visual Focal Point */}
        <div className="text-center space-y-6 max-w-4xl mx-auto py-3 sm:py-6">
          {/* Compact inline handnote + SparkleMark */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2 opacity-85">
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
            <span className="dinco-handnote">
              {profile.fullName || 'Trần Quốc Vinh'} — capturing every moment
            </span>
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
          </div>

          {/* Commanding Oversized Fraunces Editorial Poster Headline */}
          <h1
            className="font-display font-bold text-[var(--ink-navy)] leading-[0.98] tracking-[-0.03em] break-words"
            style={{ fontSize: 'clamp(2.85rem, 7.6vw, 6.5rem)' }}
          >
            Kể chuyện bằng{' '}
            <span className="font-bold text-[var(--accent-cobalt)]">
              nhịp khung hình.
            </span>
          </h1>

          {profile.heroIntro?.trim() && (
            <p className="text-[length:var(--text-body)] sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-[54ch] mx-auto">
              {profile.heroIntro}
            </p>
          )}

          {/* 1 Strong Primary CTA + 1 Quieter Secondary Link */}
          <div className="flex flex-wrap items-center justify-center gap-5 pt-2">
            <a
              href="#du-an"
              className="inline-flex items-center gap-2 px-7 min-h-[50px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-[15px] font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 whitespace-nowrap"
            >
              <span>Khám phá kho phim</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>

            <button
              type="button"
              onClick={onOpenContact}
              className="inline-flex items-center gap-1.5 px-2 min-h-[44px] text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--accent-cobalt)] underline underline-offset-4 decoration-[var(--ink-muted)]/40 hover:decoration-[var(--accent-cobalt)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Trao đổi dự án mới →</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
