import { useMemo, useState } from 'react';
import { ArrowDownRight, Volume2, VolumeX } from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import defaultPoster from '../../assets/images/reel_saigon_neon_1794581940924.jpg';
import type { SiteProfileData } from '../../types/portfolio';
import { parseVideoUrl } from '../../utils/videoEmbed';
import {
  GridSlot,
  MaskingTape,
  SparkleMark,
  StickerSurface,
  WaveDivider,
} from './TactileProps';

interface HeroDossierProps {
  profile: SiteProfileData;
  onOpenContact: () => void;
}

export function HeroDossier({ profile, onOpenContact }: HeroDossierProps) {
  const [isMuted, setIsMuted] = useState(true);

  const showreelSource = useMemo(() => {
    const raw =
      (profile.showreelUrl || profile.heroBgUrl || '/videos/dem-khong-ngu.mp4').trim();
    return parseVideoUrl(raw, { loop: true });
  }, [profile.showreelUrl, profile.heroBgUrl]);

  const posterSrc =
    profile.heroPosterUrl && !profile.heroPosterUrl.startsWith('/media/')
      ? profile.heroPosterUrl
      : defaultPoster;

  return (
    <section
      id="top"
      className="relative overflow-x-clip pt-8 sm:pt-12 pb-6 sm:pb-10"
    >
      <div className="w-full max-w-5xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-8 sm:space-y-10">
        {/* Editorial Art Zine Opening */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center justify-center gap-2">
            <SparkleMark className="w-4 h-4 text-[var(--accent-cobalt)]" />
            <span className="dinco-handnote">
              nhật ký khung hình thủ công · {profile.fullName || 'Trần Quốc Vinh'}
            </span>
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
          </div>

          <h1
            className="font-display font-bold text-[var(--ink-navy)] leading-[1.06] tracking-tight break-words"
            style={{ fontSize: 'var(--text-hero)' }}
          >
            Kể chuyện bằng{' '}
            <span className="italic text-[var(--accent-cobalt)]">
              nhịp khung hình.
            </span>
          </h1>

          {profile.heroIntro?.trim() && (
            <p className="text-[var(--text-body)] sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-[58ch] mx-auto">
              {profile.heroIntro}
            </p>
          )}

          {/* 1 Primary CTA + 1 Minimal Secondary Link */}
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

        {/* Centerpiece Scrapbook Showreel Frame (locked 16:9, muted autoplay loop) */}
        <div className="max-w-4xl mx-auto pt-2">
          <GridSlot className="relative">
            <StickerSurface className="relative p-2.5 sm:p-3.5 bg-[var(--bg-sticker)]">
              {/* Translucent Washi Tape across top edge */}
              <MaskingTape
                className="w-28 sm:w-36 h-7 absolute -top-3.5 left-1/2 -translate-x-1/2 z-20"
                rotation="-2deg"
              />

              {/* Locked 16:9 Showreel Stage */}
              <div className="relative aspect-video w-full overflow-hidden rounded-[10px] border border-[var(--border-ink)]/15 bg-[var(--ink-navy)]">
                {showreelSource.type === 'direct' && showreelSource.directUrl ? (
                  <video
                    src={showreelSource.directUrl}
                    poster={posterSrc}
                    autoPlay
                    muted={isMuted}
                    loop
                    playsInline
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : showreelSource.embedUrl ? (
                  <iframe
                    src={showreelSource.embedUrl}
                    title={profile.showreelLabel || 'Dinco Showreel'}
                    className="w-full h-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <img
                    src={posterSrc}
                    alt={profile.showreelLabel || 'Dinco Showreel'}
                    className="w-full h-full object-cover"
                  />
                )}

                {/* Subtle Mute / Unmute control for direct MP4 showreel */}
                {showreelSource.type === 'direct' && (
                  <button
                    type="button"
                    onClick={() => setIsMuted((m) => !m)}
                    aria-label={isMuted ? 'Bật âm thanh showreel' : 'Tắt âm thanh showreel'}
                    className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-[var(--radius-pill)] bg-[var(--ink-navy)]/80 hover:bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border border-white/25 backdrop-blur-xs dinco-meta transition-colors cursor-pointer"
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Bật tiếng</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Đang phát</span>
                      </>
                    )}
                  </button>
                )}

                {/* Small die-cut dinco logo sticker at bottom-right corner */}
                <div className="pointer-events-none absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 z-20 p-1.5 rounded-[var(--radius-sticker)] bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] -rotate-3">
                  <img
                    src={dincoLogo}
                    alt="dinco"
                    className="w-9 h-9 sm:w-11 sm:h-11 object-contain"
                  />
                </div>
              </div>

              {/* Handwritten Scrapbook Caption beneath the frame */}
              <div className="mt-2.5 px-1.5 flex items-center justify-between gap-2">
                <span className="dinco-handnote truncate">
                  {profile.showreelLabel || 'Showreel tuyển chọn — quay & dựng thủ công'}
                </span>
                <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)] shrink-0" />
              </div>
            </StickerSurface>
          </GridSlot>
        </div>
      </div>

      {/* Soft Cobalt Wave Divider transitioning into Video Archive */}
      <WaveDivider className="mt-10 sm:mt-14" />
    </section>
  );
}
