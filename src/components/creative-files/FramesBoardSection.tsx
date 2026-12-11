import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, ChevronDown, ChevronUp, Maximize2, X } from 'lucide-react';
import type { StillsItem } from '../../types/portfolio';
import {
  GridSlot,
  MaskingTape,
  PushPin,
  SectionFileHeader,
  StickerSurface,
} from './TactileProps';

interface FramesBoardSectionProps {
  stills: StillsItem[];
}

const INITIAL_STILLS_COUNT = 6;

// Detect raw upload/timecode filenames like "1795372856341_3d3dag_..." or "View_00_03_30_12"
function getCleanFrameCaption(still: StillsItem, index: number): string {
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

export function FramesBoardSection({ stills }: FramesBoardSectionProps) {
  const [activeStill, setActiveStill] = useState<{ item: StillsItem; caption: string } | null>(null);
  const [showAll, setShowAll] = useState(false);

  // Lock background scroll & close on Escape when fullscreen zoom is open
  useEffect(() => {
    if (!activeStill) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStill(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeStill]);

  if (!stills || stills.length === 0) return null;

  const visibleStills = showAll ? stills : stills.slice(0, INITIAL_STILLS_COUNT);

  return (
    <section
      id="khung-hinh"
      className="py-[var(--space-xl)] sm:py-[var(--space-2xl)] border-b border-[var(--border-grid)]"
    >
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <SectionFileHeader
          fileCode="02"
          tag="những lát cắt ánh sáng"
          title="Khung hình"
          accentWord="tiêu biểu."
          subtitle="Tuyển chọn những khung hình quay dựng nổi bật nhất — bấm vào từng ảnh để xem rõ ánh sáng, bố cục và màu sắc trong Cinema Mode."
          rightSlot={
            <span className="dinco-meta px-3 py-1.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] border border-[var(--accent-cobalt)]/25 whitespace-nowrap">
              {String(visibleStills.length).padStart(2, '0')} / {String(stills.length).padStart(2, '0')} khung hình
            </span>
          }
        />

        {/* Stills Pinboard Grid: gap 20px, 6px white sticker border, GridSlot + StickerSurface, locked 4/3 aspect-ratio for CLS=0 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[20px]">
          {visibleStills.map((still, idx) => {
            const caption = getCleanFrameCaption(still, idx);
            return (
              <GridSlot key={still.id}>
                <button
                  type="button"
                  onClick={() => setActiveStill({ item: still, caption })}
                  className="group block w-full text-left cursor-pointer"
                >
                  <StickerSurface
                    interactive
                    className="relative p-[6px] pb-3.5"
                  >
                    {idx % 2 === 0 ? (
                      <MaskingTape
                        className="absolute -top-3 left-1/2 -translate-x-1/2 z-10"
                        rotation={idx % 4 === 0 ? '-3deg' : '3deg'}
                      />
                    ) : (
                      <PushPin
                        color={idx % 3 === 0 ? 'azure' : 'cobalt'}
                        className="w-6 h-6 absolute -top-3 left-1/2 -translate-x-1/2 z-10"
                      />
                    )}

                    {/* Locked aspect-ratio 4/3 with loading="lazy" -> CLS = 0 */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[10px] bg-[var(--ink-navy)]">
                      <img
                        src={still.src}
                        alt={caption}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover transition-transform duration-[var(--duration-medium)] ease-[var(--ease-cinema)] group-hover:scale-105"
                      />
                      <div className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-[var(--ink-navy)]/85 text-[var(--bg-sticker)] border border-white/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Maximize2 className="w-4 h-4" />
                      </div>
                    </div>

                    <div className="mt-3 flex items-baseline justify-between gap-2 px-2">
                      <div className="text-sm font-bold text-[var(--ink-navy)] line-clamp-1">
                        {caption}
                      </div>
                      {still.year && (
                        <span className="dinco-meta text-[var(--ink-muted)] shrink-0">
                          {still.year}
                        </span>
                      )}
                    </div>
                  </StickerSurface>
                </button>
              </GridSlot>
            );
          })}
        </div>

        {/* Show All + Funnel Bridge to Projects */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {stills.length > INITIAL_STILLS_COUNT && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex items-center gap-2 px-6 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold text-[var(--ink-navy)] transition-colors cursor-pointer"
            >
              {showAll ? (
                <>
                  <span>Thu gọn bộ khung hình</span>
                  <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Xem toàn bộ {stills.length} khung hình</span>
                  <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          )}
          <a
            href="#ho-so"
            className="inline-flex items-center gap-2 px-6 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold text-[var(--bg-sticker)] transition-colors"
          >
            <span>Người đứng sau khung hình</span>
            <ArrowDownRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Cinema Mode Fullscreen Frame Lightbox (#152238) */}
      <AnimatePresence>
        {activeStill && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setActiveStill(null)}
            className="fixed inset-0 z-50 bg-[var(--ink-navy)]/96 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeStill.caption}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[var(--bg-paper)] p-3 sm:p-4 rounded-[var(--radius-sticker)] border-2 border-[var(--border-ink)] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveStill(null)}
                aria-label="Đóng ảnh"
                className="absolute -top-4 -right-4 w-11 h-11 rounded-full bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] flex items-center justify-center cursor-pointer shadow-lg"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative rounded-[10px] overflow-hidden bg-[var(--ink-navy)] max-h-[76vh] flex items-center justify-center">
                <img
                  src={activeStill.item.src}
                  alt={activeStill.caption}
                  className="max-h-[76vh] w-auto object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between gap-3 px-2">
                <span className="font-display font-bold text-base text-[var(--ink-navy)] line-clamp-1">
                  {activeStill.caption}
                </span>
                <span className="dinco-meta text-[var(--ink-muted)] shrink-0">
                  {activeStill.item.year ? `Khung hình · ${activeStill.item.year}` : 'ESC để đóng'}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
