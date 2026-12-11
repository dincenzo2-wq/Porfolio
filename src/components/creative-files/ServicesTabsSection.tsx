import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, Clock, Tag } from 'lucide-react';
import type { AgencyServiceItem, StillsItem } from '../../types/portfolio';
import { MaskingTape, SectionFileHeader } from './TactileProps';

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
    <section id="dich-vu" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <SectionFileHeader
          fileCode="FILE 006"
          tag="DỊCH VỤ QUAY & DỰNG"
          title="CHỌN ĐÚNG"
          accentWord="hạng mục."
          subtitle={
            subtitle ||
            'Mỗi tab là một gói dịch vụ rõ ràng. Bấm vào từng tab để xem đầu ra bàn giao và thời gian thực hiện dự kiến.'
          }
        />

        <div>
          {/* Top Ice-Blue Folder Tabs — full width stack on mobile, inline tabs on sm+ */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-end gap-2 sm:pl-2">
            {services.map((svc, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`w-full sm:w-auto min-h-[46px] px-4 sm:px-5 py-2.5 rounded-xl sm:rounded-b-none sm:rounded-t-xl border-2 font-bricolage text-xs font-bold transition-all cursor-pointer flex items-center gap-2 tabular-nums ${
                    isActive
                      ? 'bg-white border-[#172542] text-[#1356C8] sm:border-b-0 sm:relative sm:z-10 sm:-mb-[2px] sm:pb-3'
                      : 'bg-[#EAF2FE] border-[#172542]/15 text-[#4B5B78] hover:bg-[#D8E7FC] hover:text-[#172542]'
                  }`}
                >
                  <span>{svc.index || String(idx + 1).padStart(2, '0')}</span>
                  <span className="font-sans font-bold text-sm">
                    {svc.title}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Folder Content Panel */}
          <div className="mt-2 sm:mt-0 rounded-2xl sm:rounded-tl-none bg-white border-2 border-[#172542] folder-shadow p-6 sm:p-8 md:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
              >
                <div className="lg:col-span-7 space-y-6">
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-[#1356C8] tabular-nums">
                      Hạng mục {activeService.index} / 0{services.length} · {activeService.tagline}
                    </div>
                    <h3 className="font-bricolage text-2xl sm:text-3xl font-extrabold text-[#172542]">
                      {activeService.title}
                    </h3>
                    <p className="text-sm sm:text-base text-[#4B5B78] leading-relaxed">
                      {activeService.description}
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="text-xs font-semibold text-[#4B5B78]">
                      Đầu ra bàn giao
                    </div>
                    <ul
                      className={`grid grid-cols-1 gap-2.5 ${
                        activeService.deliverables.length >= 4 ? 'sm:grid-cols-2' : ''
                      }`}
                    >
                      {activeService.deliverables.map((item, idx) => (
                        <li
                          key={idx}
                          className={`flex items-start gap-2 text-xs sm:text-sm text-[#172542] bg-[#FAF8F3] p-3 rounded-lg border border-[#172542]/8 ${
                            activeService.deliverables.length >= 4 &&
                            activeService.deliverables.length % 2 === 1 &&
                            idx === activeService.deliverables.length - 1
                              ? 'sm:col-span-2'
                              : ''
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#0E84F5] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-dashed border-[#172542]/15">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-medium tabular-nums">
                      <div className="inline-flex items-center gap-1.5 text-[#172542]">
                        <Clock className="w-4 h-4 text-[#1356C8]" />
                        <span>{activeService.timeline || '2 – 5 ngày'}</span>
                      </div>
                      <div className="inline-flex items-center gap-1.5 text-[#172542]">
                        <Tag className="w-4 h-4 text-[#0E84F5]" />
                        <span className="font-semibold">
                          {activeService.startingPrice || 'Báo giá theo dự án'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={onOpenContact}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>Nhận báo giá gói này</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2 Taped Sample Frame Thumbnails (generous spacing prevents tape overlap) */}
                <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-8 lg:gap-9 pt-2">
                  {sampleImages.slice(0, 2).map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      className={`relative bg-white p-2.5 pb-5 border border-[#172542]/12 shadow-md rounded-sm ${
                        idx === 0 ? '-rotate-1' : 'rotate-1'
                      }`}
                    >
                      <MaskingTape
                        className="absolute -top-3 left-1/2 -translate-x-1/2 z-10"
                        rotation={idx === 0 ? '-3deg' : '3deg'}
                      />
                      <div className="aspect-[16/10] w-full overflow-hidden bg-[#EAF2FE]">
                        <img
                          src={src}
                          alt={`Mẫu dịch vụ ${activeService.title} ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="mt-2 text-xs font-medium text-[#4B5B78] flex justify-between tabular-nums">
                        <span>Mẫu 0{idx + 1}</span>
                        <span>{activeService.index}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
