import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, ChevronDown, ChevronUp, Maximize2, X } from 'lucide-react';
import type { StillsItem } from '../../types/portfolio';
import { MaskingTape, PushPin, SectionFileHeader, ViewfinderCorners } from './TactileProps';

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

  // Close zoom modal with Escape key
  useEffect(() => {
    if (!activeStill) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveStill(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeStill]);

  if (!stills || stills.length === 0) return null;

  const rotations = ['-1.5deg', '1.2deg', '-0.8deg', '1.5deg', '-1.2deg', '0.8deg'];
  const visibleStills = showAll ? stills : stills.slice(0, INITIAL_STILLS_COUNT);

  return (
    <section id="khung-hinh" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <SectionFileHeader
          fileCode="FILE 002"
          tag="HIGHLIGHT KHUNG HÌNH"
          title="KHUNG HÌNH"
          accentWord="tiêu biểu."
          subtitle="Tuyển chọn những khung hình quay dựng nổi bật nhất — bấm vào từng ảnh để xem rõ chi tiết ánh sáng, bố cục và màu sắc."
          rightSlot={
            <span className="font-bricolage text-xs px-3 py-1.5 rounded-lg bg-[#EAF2FE] text-[#1356C8] border border-[#1356C8]/15 font-bold whitespace-nowrap tabular-nums">
              {String(visibleStills.length).padStart(2, '0')} / {String(stills.length).padStart(2, '0')} khung hình
            </span>
          }
        />

        {/* Polaroid / Film Stills Pinboard Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {visibleStills.map((still, idx) => {
            const caption = getCleanFrameCaption(still, idx);
            return (
              <motion.button
                key={still.id}
                type="button"
                onClick={() => setActiveStill({ item: still, caption })}
                whileHover={{ y: -5, rotate: 0, scale: 1.015 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                style={{ rotate: rotations[idx % rotations.length] }}
                className="group relative text-left bg-white p-3 pb-4 rounded-sm border border-[#172542]/14 paper-card-shadow cursor-pointer"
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

                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#131E36]">
                  <img
                    src={still.src}
                    alt={caption}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <ViewfinderCorners
                    color="border-white/0 group-hover:border-white/80 transition-colors"
                  />
                  <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#172542]/85 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Maximize2 className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2 px-1">
                  <div className="text-sm font-semibold text-[#172542] truncate">
                    {caption}
                  </div>
                  <span className="text-xs font-medium text-[#4B5B78] shrink-0 tabular-nums">
                    {still.year || '2025'}
                  </span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Show All + Funnel Bridge to Projects */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {stills.length > INITIAL_STILLS_COUNT && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex items-center gap-2 px-6 min-h-[44px] rounded-full bg-white hover:bg-[#EAF2FE] border-2 border-[#172542] text-sm font-semibold text-[#172542] transition-colors cursor-pointer"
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
            href="#du-an"
            className="inline-flex items-center gap-2 px-6 min-h-[44px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-sm font-semibold text-white transition-colors"
          >
            <span>Xem hồ sơ các dự án</span>
            <ArrowDownRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Fullscreen Frame Lightbox */}
      <AnimatePresence>
        {activeStill && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveStill(null)}
            className="fixed inset-0 z-50 bg-[#172542]/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={activeStill.caption}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-white p-3 sm:p-4 rounded-xl border-2 border-[#172542] shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setActiveStill(null)}
                aria-label="Đóng ảnh"
                className="absolute -top-4 -right-4 w-11 h-11 rounded-full bg-[#1356C8] text-white border-2 border-[#172542] flex items-center justify-center cursor-pointer shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative rounded-lg overflow-hidden bg-[#131E36] max-h-[75vh] flex items-center justify-center">
                <img
                  src={activeStill.item.src}
                  alt={activeStill.caption}
                  className="max-h-[75vh] w-auto object-contain"
                />
              </div>
              <div className="mt-3 flex items-center justify-between px-1">
                <span className="font-bricolage font-bold text-sm sm:text-base text-[#172542]">
                  {activeStill.caption}
                </span>
                <span className="text-xs font-medium text-[#4B5B78] tabular-nums">
                  Khung hình · {activeStill.item.year || '2025'}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
