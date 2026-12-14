import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock, Tag } from 'lucide-react';
import type { AgencyServiceItem, StillsItem } from '../../types/portfolio';
import {
  GridSlot,
  MaskingTape,
  SectionFileHeader,
  StickerSurface,
} from './TactileProps';

interface ServicesTabsSectionProps {
  services: AgencyServiceItem[];
  stills: StillsItem[];
  subtitle?: string;
  onOpenContact: () => void;
}

export function ServicesTabsSection({
  services,
  stills,
  subtitle,
  onOpenContact,
}: ServicesTabsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (!services || services.length === 0) return null;

  const activeService = services[activeIndex] || services[0];
  const sampleImages =
    activeService.sampleImages && activeService.sampleImages.length > 0
      ? activeService.sampleImages
      : stills.slice(activeIndex * 2, activeIndex * 2 + 2).map((s) => s.src);

  return (
    <section
      id="dich-vu"
      className="py-[var(--space-xl)] sm:py-[var(--space-2xl)] border-b border-[var(--border-grid)]"
    >
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <SectionFileHeader
          fileCode="05"
          tag="hạng mục quay & dựng"
          title="Chọn đúng"
          accentWord="gói phù hợp."
          subtitle={
            subtitle ||
            'Mỗi tab là một gói dịch vụ rõ ràng. Chạm hoặc trượt ngang trên điện thoại để xem đầu ra bàn giao và thời gian dự kiến.'
          }
        />

        <div>
          {/* Mobile: Smooth horizontal scroll tab bar; Desktop: folder tabs */}
          <div
            role="tablist"
            aria-label="Danh mục gói dịch vụ"
            className="flex flex-nowrap overflow-x-auto no-scrollbar items-end gap-2 pb-1 sm:pb-0"
          >
            {services.map((svc, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={svc.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveIndex(idx)}
                  className={`shrink-0 min-h-[44px] px-4 sm:px-5 py-2.5 rounded-[var(--radius-tag)] sm:rounded-b-none sm:rounded-t-[var(--radius-tag)] border-2 transition-all duration-[var(--duration-fast)] cursor-pointer flex items-center gap-2 whitespace-nowrap ${
                    isActive
                      ? 'bg-[var(--bg-sticker)] border-[var(--border-ink)] text-[var(--accent-cobalt)] sm:border-b-0 sm:relative sm:z-10 sm:-mb-[2px] sm:pb-[14px]'
                      : 'bg-[var(--accent-washi)]/80 border-[var(--border-grid)] text-[var(--ink-muted)] hover:bg-[var(--accent-washi)] hover:text-[var(--ink-navy)]'
                  }`}
                >
                  <span className="dinco-meta">
                    {svc.index || String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-sans font-bold text-sm">{svc.title}</span>
                </button>
              );
            })}
          </div>

          {/* Folder Content Panel */}
          <div className="mt-2 sm:mt-0 rounded-[var(--radius-sticker)] sm:rounded-tl-none bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] p-5 sm:p-8 md:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch"
              >
                <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                  <div className="space-y-6">
                    <div className="space-y-2 max-w-[65ch]">
                      <div className="dinco-meta text-[var(--accent-cobalt)]">
                        Hạng mục {activeService.index} / 0{services.length}
                        {activeService.tagline ? ` · ${activeService.tagline}` : ''}
                      </div>
                      <h3
                        className="font-display font-bold text-[var(--ink-navy)]"
                        style={{ fontSize: 'var(--text-title)' }}
                      >
                        {activeService.title}
                      </h3>
                      {activeService.description?.trim() && (
                        <p className="text-[length:var(--text-body)] text-[var(--ink-muted)] leading-relaxed">
                          {activeService.description}
                        </p>
                      )}
                    </div>

                    {activeService.deliverables && activeService.deliverables.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="dinco-meta text-[var(--ink-muted)]">
                          Đầu ra bàn giao
                        </div>
                        <ul
                          className={`grid grid-cols-1 gap-2.5 items-stretch ${
                            activeService.deliverables.length >= 4 ? 'sm:grid-cols-2' : ''
                          }`}
                        >
                          {activeService.deliverables.map((item, idx) => (
                            <li
                              key={idx}
                              className={`flex items-start gap-2 text-xs sm:text-sm font-semibold text-[var(--ink-navy)] bg-[var(--bg-paper)] p-3 rounded-[var(--radius-tag)] border border-[var(--border-grid)] ${
                                activeService.deliverables.length >= 4 &&
                                activeService.deliverables.length % 2 === 1 &&
                                idx === activeService.deliverables.length - 1
                                  ? 'sm:col-span-2'
                                  : ''
                              }`}
                            >
                              <CheckCircle2 className="w-4 h-4 text-[var(--accent-cobalt)] shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-dashed border-[var(--border-grid)]">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold tabular-nums">
                      <div className="inline-flex items-center gap-1.5 text-[var(--ink-navy)]">
                        <Clock className="w-4 h-4 text-[var(--accent-cobalt)]" />
                        <span>{activeService.timeline || '2 – 5 ngày'}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-[var(--ink-navy)]">
                        <Tag className="w-4 h-4 text-[var(--accent-cobalt)]" />
                        <span className="font-bold">
                          {activeService.startingPrice || 'Báo giá theo dự án'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenContact}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] text-[var(--bg-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
                    >
                      <span>Nhận báo giá gói này</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2 Taped Sample Frame Thumbnails inside GridSlot + StickerSurface */}
                {sampleImages.length > 0 && (
                  <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-[var(--space-lg)] pt-2">
                    {sampleImages.slice(0, 2).map((src, idx) => (
                      <GridSlot key={`${src}-${idx}`}>
                        <StickerSurface
                          interactive
                          className="relative p-[6px] pb-3.5"
                        >
                          <MaskingTape
                            className="absolute -top-3 left-1/2 -translate-x-1/2 z-10"
                            rotation={idx === 0 ? '-3deg' : '3deg'}
                          />
                          <div className="aspect-[16/9] w-full overflow-hidden rounded-[10px] bg-[var(--accent-washi)]">
                            <img
                              src={src}
                              alt={`Mẫu dịch vụ ${activeService.title} ${idx + 1}`}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="mt-2.5 px-1.5 dinco-meta text-[var(--ink-muted)] flex justify-between">
                            <span>Mẫu 0{idx + 1}</span>
                            <span>{activeService.index}</span>
                          </div>
                        </StickerSurface>
                      </GridSlot>
                    ))}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
