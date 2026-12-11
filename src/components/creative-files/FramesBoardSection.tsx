import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Maximize2, X } from 'lucide-react';
import type { StillsItem } from '../../types/portfolio';
import {
  GridSlot,
  MaskingTape,
  SectionFileHeader,
  SparkleMark,
  StickerSurface,
  WaveDivider,
} from './TactileProps';

interface FramesBoardSectionProps {
  stills: StillsItem[];
}

const CINEMA_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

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

interface IndexedStill {
  item: StillsItem;
  originalIndex: number;
  caption: string;
}

function buildSeamlessRow(items: IndexedStill[]): IndexedStill[] {
  if (items.length === 0) return [];
  let expanded = [...items];
  while (expanded.length < 5) {
    expanded = [...expanded, ...items];
  }
  return expanded;
}

export function FramesBoardSection({ stills }: FramesBoardSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const indexedStills = useMemo<IndexedStill[]>(
    () =>
      (stills || [])
        .filter((s) => typeof s.src === 'string' && s.src.trim().length > 0)
        .map((item, idx) => ({
          item,
          originalIndex: idx,
          caption: getCleanFrameCaption(item, idx),
        })),
    [stills]
  );

  // Split evenly into 2 opposite-direction rows (top -> left, bottom -> right)
  const { topRow, bottomRow } = useMemo(() => {
    const top: IndexedStill[] = [];
    const bottom: IndexedStill[] = [];
    indexedStills.forEach((entry, idx) => {
      if (idx % 2 === 0) {
        top.push(entry);
      } else {
        bottom.push(entry);
      }
    });
    return {
      topRow: buildSeamlessRow(top.length > 0 ? top : indexedStills),
      bottomRow: buildSeamlessRow(bottom.length > 0 ? bottom : indexedStills),
    };
  }, [indexedStills]);

  // Cinema Mode Lightbox keyboard & scroll lock
  useEffect(() => {
    if (lightboxIndex === null || indexedStills.length === 0) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev + 1) % indexedStills.length
        );
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + indexedStills.length) % indexedStills.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxIndex, indexedStills.length]);

  if (indexedStills.length === 0) return null;

  const activeEntry =
    lightboxIndex !== null
      ? indexedStills[lightboxIndex % indexedStills.length]
      : null;

  const renderCard = (entry: IndexedStill, keyPrefix: string, idx: number) => (
    <div
      key={`${keyPrefix}-${entry.item.id}-${idx}`}
      className="w-[260px] sm:w-[320px] lg:w-[356px] shrink-0"
    >
      <GridSlot>
        <button
          type="button"
          onClick={() => setLightboxIndex(entry.originalIndex)}
          aria-label={`Phóng to ${entry.caption} trong Cinema Mode`}
          className="group block w-full text-left cursor-pointer"
        >
          <StickerSurface
            interactive
            className="relative p-[6px] pb-3 bg-[var(--bg-sticker)]"
          >
            <MaskingTape
              className="w-20 h-5 absolute -top-2.5 left-1/2 -translate-x-1/2 z-10"
              rotation={idx % 2 === 0 ? '-3deg' : '3deg'}
            />

            {/* Locked 16/10 aspect-ratio with loading="lazy" -> CLS = 0 */}
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] bg-[var(--ink-navy)]">
              <img
                src={entry.item.src}
                alt={entry.caption}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="w-full h-full object-cover transition-transform duration-[var(--duration-medium)] ease-[var(--ease-cinema)] group-hover:scale-105"
              />
              <div className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[var(--ink-navy)]/85 text-[var(--bg-sticker)] border border-white/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Maximize2 className="w-3.5 h-3.5" />
              </div>
            </div>

            <div className="mt-2.5 flex items-baseline justify-between gap-2 px-1.5">
              <span className="dinco-meta text-[var(--ink-navy)] truncate">
                {entry.caption}
              </span>
              {entry.item.year && (
                <span className="dinco-meta text-[var(--ink-muted)] shrink-0">
                  {entry.item.year}
                </span>
              )}
            </div>
          </StickerSurface>
        </button>
      </GridSlot>
    </div>
  );

  const copies = prefersReducedMotion ? [0] : [0, 1];

  return (
    <section
      id="khung-hinh"
      className="pt-4 pb-[var(--space-xl)] sm:pb-[var(--space-2xl)] border-b border-[var(--border-grid)]"
    >
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] mb-6 sm:mb-8">
        <SectionFileHeader
          fileCode="01"
          tag="những lát cắt ánh sáng"
          title="Khung hình"
          accentWord="highlight."
          rightSlot={
            <span className="dinco-meta px-3 py-1.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] border border-[var(--accent-cobalt)]/25 whitespace-nowrap">
              {String(indexedStills.length).padStart(2, '0')} khung hình
            </span>
          }
        />
      </div>

      {/* Dual-Row Seamless Opposite-Direction Sticker Marquee (generous py-4 prevents 4px/6px shadow & hover tilt clipping) */}
      <div className="space-y-2 sm:space-y-3">
        {/* ROW 1: Drifts Left (pauses on hover/focus) */}
        <div className="frames-marquee-row relative w-full [overflow-x:clip] py-4">
          <div
            className={`flex w-max ${
              prefersReducedMotion ? 'px-4 gap-[20px]' : 'animate-frames-marquee-left'
            }`}
          >
            {copies.map((copyIdx) => (
              <div
                key={`top-copy-${copyIdx}`}
                aria-hidden={copyIdx > 0}
                className="flex shrink-0 items-stretch gap-[20px] pr-[20px]"
              >
                {topRow.map((entry, idx) => renderCard(entry, `top-${copyIdx}`, idx))}
              </div>
            ))}
          </div>
        </div>

        {/* ROW 2: Drifts Right (pauses on hover/focus) */}
        <div className="frames-marquee-row relative w-full [overflow-x:clip] py-4">
          <div
            className={`flex w-max ${
              prefersReducedMotion ? 'px-4 gap-[20px]' : 'animate-frames-marquee-right'
            }`}
          >
            {copies.map((copyIdx) => (
              <div
                key={`bottom-copy-${copyIdx}`}
                aria-hidden={copyIdx > 0}
                className="flex shrink-0 items-stretch gap-[20px] pr-[20px]"
              >
                {bottomRow.map((entry, idx) => renderCard(entry, `bottom-${copyIdx}`, idx))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Handwritten Interaction Cue (replaces "Xem toàn bộ" button) */}
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] mt-5 flex items-center justify-center gap-2 text-center">
        <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
        <span className="dinco-handnote">
          Rê chuột vào từng hàng để dừng · Bấm vào ảnh để phóng to trong Cinema Mode
        </span>
        <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
      </div>

      <WaveDivider className="mt-10 sm:mt-14" />

      {/* Cinema Mode Fullscreen Frame Lightbox (#152238) with Prev / Next across ALL stills */}
      <AnimatePresence>
        {activeEntry && (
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
              aria-label={activeEntry.caption}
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
                  src={activeEntry.item.src}
                  alt={activeEntry.caption}
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="min-w-0">
                  <div className="font-display font-bold text-base text-[var(--ink-navy)] truncate">
                    {activeEntry.caption}
                  </div>
                  <div className="dinco-meta text-[var(--ink-muted)]">
                    {String(activeEntry.originalIndex + 1).padStart(2, '0')} / {String(indexedStills.length).padStart(2, '0')}
                    {activeEntry.item.year ? ` · ${activeEntry.item.year}` : ''}
                  </div>
                </div>

                {indexedStills.length > 1 && (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev - 1 + indexedStills.length) % indexedStills.length
                        )
                      }
                      aria-label="Khung hình trước"
                      className="inline-flex items-center gap-1 px-3.5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] dinco-meta text-[var(--ink-navy)] cursor-pointer transition-colors"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      <span>Trước</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? 0 : (prev + 1) % indexedStills.length
                        )
                      }
                      aria-label="Khung hình tiếp theo"
                      className="inline-flex items-center gap-1 px-3.5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] border-2 border-[var(--border-ink)] dinco-meta text-[var(--bg-sticker)] cursor-pointer transition-colors"
                    >
                      <span>Tiếp</span>
                      <ChevronRight className="w-4 h-4" />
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
