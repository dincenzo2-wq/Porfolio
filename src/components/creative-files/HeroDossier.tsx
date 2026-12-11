import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import defaultPoster from '../../assets/images/reel_saigon_neon_1794581940924.jpg';
import type { SiteProfileData, StillsItem } from '../../types/portfolio';
import {
  GridSlot,
  MaskingTape,
  SparkleMark,
  StickerSurface,
  WaveDivider,
} from './TactileProps';

interface HeroDossierProps {
  profile: SiteProfileData;
  stills?: StillsItem[];
  onOpenContact: () => void;
}

const SLIDE_INTERVAL_MS = 3800;
const MAX_AMBIENT_SLIDES = 6;
const CINEMA_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function getCleanStillCaption(still: StillsItem, index: number): string {
  const raw = (still.title || still.alt || '').trim();
  const looksLikeRawFile =
    !raw ||
    /^\d{10,}_/.test(raw) ||
    /_frame_\d+s?$/i.test(raw) ||
    /^view[_\s-]\d/i.test(raw) ||
    /^[a-z0-9]+(_[a-z0-9]+){2,}$/i.test(raw) ||
    /\.(webp|jpe?g|png|mp4)$/i.test(raw);

  if (looksLikeRawFile) {
    return `Khung hình #${String(index + 1).padStart(2, '0')}`;
  }
  return raw;
}

export function HeroDossier({ profile, stills = [], onOpenContact }: HeroDossierProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const slides = useMemo(() => {
    const valid = stills.filter((s) => typeof s.src === 'string' && s.src.trim().length > 0);
    if (valid.length === 0) {
      return [
        {
          id: 'fallback-hero-frame',
          src: defaultPoster,
          alt: 'Khung hình tiêu biểu',
          title: 'Khung hình tiêu biểu',
          year: '2026',
        } satisfies StillsItem,
      ];
    }
    return valid.slice(0, MAX_AMBIENT_SLIDES);
  }, [stills]);

  const totalStillsCount = stills.length > 0 ? stills.length : slides.length;
  const safeIndex = activeIndex % slides.length;
  const currentSlide = slides[safeIndex];
  const currentCaption = getCleanStillCaption(currentSlide, safeIndex);

  // Ambient crossfade interval (pauses on hover, lightbox open, or prefers-reduced-motion)
  useEffect(() => {
    if (slides.length <= 1 || isPaused || lightboxIndex !== null || prefersReducedMotion) {
      return;
    }
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, SLIDE_INTERVAL_MS);

    return () => clearInterval(timer);
  }, [slides.length, isPaused, lightboxIndex, prefersReducedMotion]);

  // Cinema Mode Lightbox keyboard & background scroll lock
  useEffect(() => {
    if (lightboxIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % slides.length));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + slides.length) % slides.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, slides.length]);

  const activeLightboxSlide =
    lightboxIndex !== null ? slides[lightboxIndex % slides.length] : null;
  const activeLightboxCaption =
    lightboxIndex !== null && activeLightboxSlide
      ? getCleanStillCaption(activeLightboxSlide, lightboxIndex % slides.length)
      : '';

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

        {/* Centerpiece Ambient Crossfade Showreel Sticker Frame (locked 16:9, CLS = 0) */}
        <div className="max-w-4xl mx-auto pt-2">
          <GridSlot className="relative">
            <StickerSurface className="relative p-2.5 sm:p-3.5 bg-[var(--bg-sticker)]">
              {/* Translucent Washi Tape across top edge */}
              <MaskingTape
                className="w-28 sm:w-36 h-7 absolute -top-3.5 left-1/2 -translate-x-1/2 z-20"
                rotation="-2deg"
              />

              {/* Interactive Ambient Crossfade Frame — Click opens Cinema Mode */}
              <button
                type="button"
                onClick={() => setLightboxIndex(safeIndex)}
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
                onFocus={() => setIsPaused(true)}
                onBlur={() => setIsPaused(false)}
                aria-label={`Mở Cinema Mode cho ${currentCaption}`}
                className="group relative block w-full aspect-video overflow-hidden rounded-[10px] border border-[var(--border-ink)]/15 bg-[var(--ink-navy)] cursor-pointer text-left"
              >
                <AnimatePresence initial={false} mode="sync">
                  <motion.div
                    key={currentSlide.id || `${currentSlide.src}-${safeIndex}`}
                    initial={{ opacity: 0, scale: prefersReducedMotion ? 1 : 1 }}
                    animate={{
                      opacity: 1,
                      scale: prefersReducedMotion ? 1 : 1.04,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{
                      opacity: { duration: 0.9, ease: CINEMA_EASE },
                      scale: { duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' },
                    }}
                    className="absolute inset-0 w-full h-full will-change-transform"
                  >
                    <img
                      src={currentSlide.src}
                      alt={currentCaption}
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle hover zoom cue */}
                <div className="pointer-events-none absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-[var(--ink-navy)]/80 text-[var(--bg-sticker)] border border-white/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Maximize2 className="w-4 h-4" />
                </div>

                {/* Small die-cut dinco logo sticker at bottom-right corner */}
                <div className="pointer-events-none absolute bottom-2.5 right-2.5 sm:bottom-3.5 sm:right-3.5 z-20 p-1.5 rounded-[var(--radius-sticker)] bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] -rotate-3">
                  <img
                    src={dincoLogo}
                    alt="dinco"
                    className="w-9 h-9 sm:w-11 sm:h-11 object-contain"
                  />
                </div>
              </button>

              {/* Dynamic Bottom Info Bar: Progress dot + Live Frame Meta + Jump Link to Stills */}
              <div className="mt-3 px-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div className="inline-flex items-center gap-2 min-w-0 max-w-full">
                  <span
                    aria-hidden="true"
                    className={`w-2 h-2 rounded-full bg-[var(--accent-cobalt)] shrink-0 ${
                      isPaused || prefersReducedMotion ? 'opacity-45' : 'animate-pulse'
                    }`}
                  />
                  <span className="dinco-meta text-[var(--ink-navy)] truncate">
                    {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')} · {currentCaption}
                    {currentSlide.year ? ` · ${currentSlide.year}` : ''}
                  </span>
                </div>

                <a
                  href="#khung-hinh"
                  className="inline-flex items-center gap-1 dinco-meta text-[var(--accent-cobalt)] hover:text-[var(--accent-cobalt-deep)] hover:underline shrink-0 whitespace-nowrap"
                >
                  <span>Xem đủ {totalStillsCount} khung hình ↓</span>
                </a>
              </div>
            </StickerSurface>
          </GridSlot>
        </div>
      </div>

      {/* Soft Cobalt Wave Divider transitioning into Video Archive */}
      <WaveDivider className="mt-10 sm:mt-14" />

      {/* Cinema Mode Lightbox (#152238) for the currently displayed Hero Still */}
      <AnimatePresence>
        {lightboxIndex !== null && activeLightboxSlide && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: CINEMA_EASE }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-[var(--ink-navy)]/97 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeLightboxCaption}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: CINEMA_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[var(--bg-paper)] p-3 sm:p-4 rounded-[var(--radius-sticker)] border-2 border-[var(--border-ink)] shadow-2xl space-y-3"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Đóng Cinema Mode"
                className="absolute -top-4 -right-4 w-11 h-11 rounded-full bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] flex items-center justify-center cursor-pointer shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="relative rounded-[10px] overflow-hidden bg-[var(--ink-navy)] max-h-[75vh] flex items-center justify-center">
                <img
                  src={activeLightboxSlide.src}
                  alt={activeLightboxCaption}
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[var(--ink-navy)] truncate">
                    {activeLightboxCaption}
                  </div>
                  <div className="dinco-meta text-[var(--ink-muted)]">
                    {String((lightboxIndex % slides.length) + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                    {activeLightboxSlide.year ? ` · ${activeLightboxSlide.year}` : ''}
                  </div>
                </div>

                {slides.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (prev) => (prev === null ? 0 : (prev - 1 + slides.length) % slides.length)
                        )
                      }
                      aria-label="Khung hình trước"
                      className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] text-[var(--ink-navy)] cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex(
                          (prev) => (prev === null ? 0 : (prev + 1) % slides.length)
                        )
                      }
                      aria-label="Khung hình tiếp theo"
                      className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] border-2 border-[var(--border-ink)] text-[var(--bg-sticker)] cursor-pointer transition-colors"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
