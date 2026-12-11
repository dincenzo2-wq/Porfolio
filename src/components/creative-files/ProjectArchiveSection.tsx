import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, ChevronDown, ChevronUp, Film, Image as ImageIcon } from 'lucide-react';
import type { PortfolioProject } from '../../types/portfolio';
import { formatDeliverableRoles, isCategoryMatch } from '../../utils/portfolioLogic';
import { PaperClip, SectionFileHeader, ViewfinderCorners } from './TactileProps';

interface ProjectArchiveSectionProps {
  projects: PortfolioProject[];
  categories?: string[];
  subtitle?: string;
  onSelectProject: (project: PortfolioProject) => void;
}

const INITIAL_VISIBLE_COUNT = 6;

export function ProjectArchiveSection({
  projects,
  categories,
  subtitle,
  onSelectProject,
}: ProjectArchiveSectionProps) {
  const visibleProjects = useMemo(
    () => projects.filter((p) => !p.hidden),
    [projects]
  );

  const filterTabs = useMemo(() => {
    const base = categories && categories.length > 0 ? categories : ['TVC', 'Social 9:16', 'Event Recap'];
    const used = base.filter((c) => visibleProjects.some((p) => isCategoryMatch(p.category, c)));
    return ['Tất cả', ...(used.length > 0 ? used : base)];
  }, [categories, visibleProjects]);

  const [activeCategory, setActiveCategory] = useState<string>('Tất cả');
  const [showAll, setShowAll] = useState(false);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Tất cả') return visibleProjects;
    return visibleProjects.filter((p) => isCategoryMatch(p.category, activeCategory));
  }, [visibleProjects, activeCategory]);

  const displayedProjects = showAll
    ? filteredProjects
    : filteredProjects.slice(0, INITIAL_VISIBLE_COUNT);

  const [selectedId, setSelectedId] = useState<string>(() => visibleProjects[0]?.id ?? '');

  const activeProject =
    filteredProjects.find((p) => p.id === selectedId) || filteredProjects[0] || null;

  const activeIndex = activeProject
    ? filteredProjects.findIndex((p) => p.id === activeProject.id)
    : 0;

  return (
    <section id="du-an" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <SectionFileHeader
          fileCode="FILE 003"
          tag="HỒ SƠ DỰ ÁN"
          title="KHO LƯU TRỮ"
          accentWord="dự án."
          subtitle={
            subtitle ||
            'Chọn từng tập hồ sơ bên trái để xem khung hình tiêu biểu, vai trò quay dựng và mở chi tiết dự án.'
          }
          rightSlot={
            <div className="font-bricolage text-xs px-3 py-1.5 rounded-lg bg-[#EAF2FE] text-[#1356C8] border border-[#1356C8]/15 font-bold whitespace-nowrap tabular-nums">
              {String(filteredProjects.length).padStart(2, '0')} hồ sơ
            </div>
          }
        />

        {/* Category Filter Tabs — WCAG 44px min touch height on mobile */}
        <div className="flex flex-wrap items-center gap-2">
          {filterTabs.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setActiveCategory(cat);
                  setShowAll(false);
                  const nextList =
                    cat === 'Tất cả'
                      ? visibleProjects
                      : visibleProjects.filter((p) => isCategoryMatch(p.category, cat));
                  if (nextList[0]) setSelectedId(nextList[0].id);
                }}
                className={`px-4 min-h-[44px] sm:min-h-[36px] rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                  isSelected
                    ? 'bg-[#1356C8] text-white border-[#1356C8] shadow-xs'
                    : 'bg-white text-[#4B5B78] border-[#172542]/14 hover:border-[#1356C8]/40 hover:text-[#172542]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Stacked Folders + Sticky Right Dossier Preview */}
        {activeProject ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT: Stacked Folders (default 6 with expand button) */}
            <div className="lg:col-span-5 space-y-2.5">
              {displayedProjects.map((project, idx) => {
                const isActive = project.id === activeProject.id;
                const num = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedId(project.id)}
                    className={`w-full text-left rounded-xl border-2 transition-all cursor-pointer p-4 min-h-[68px] relative ${
                      isActive
                        ? 'bg-white border-[#1356C8] lg:translate-x-1.5 paper-card-shadow'
                        : 'bg-[#EAF2FE]/80 border-[#172542]/12 hover:bg-[#EAF2FE] lg:hover:translate-x-0.5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span
                          className={`font-bricolage text-xs font-bold shrink-0 tabular-nums ${
                            isActive ? 'text-[#1356C8]' : 'text-[#4B5B78]'
                          }`}
                        >
                          {num}
                        </span>
                        <div className="min-w-0">
                          <div className="font-bricolage font-bold text-base text-[#172542] line-clamp-1">
                            {project.title}
                          </div>
                          <div className="text-xs text-[#4B5B78] truncate mt-0.5 tabular-nums">
                            {project.category} · {project.year}
                          </div>
                        </div>
                      </div>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded font-bricolage text-[11px] font-bold ${
                          isActive
                            ? 'bg-[#1356C8] text-white'
                            : 'bg-[#172542]/[0.08] text-[#4B5B78]'
                        }`}
                      >
                        {project.videoUrl ? (
                          <>
                            <Film className="w-3 h-3" />
                            <span>VIDEO</span>
                          </>
                        ) : (
                          <>
                            <ImageIcon className="w-3 h-3" />
                            <span>FRAME</span>
                          </>
                        )}
                      </span>
                    </div>
                  </button>
                );
              })}

              {filteredProjects.length > INITIAL_VISIBLE_COUNT && (
                <button
                  type="button"
                  onClick={() => setShowAll((v) => !v)}
                  className="w-full min-h-[44px] mt-2 rounded-xl border border-dashed border-[#1356C8]/40 bg-white hover:bg-[#EAF2FE] text-xs font-semibold text-[#1356C8] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {showAll ? (
                    <>
                      <span>Thu gọn danh sách</span>
                      <ChevronUp className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      <span>
                        Xem thêm {filteredProjects.length - INITIAL_VISIBLE_COUNT} dự án khác (Tổng {filteredProjects.length})
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>

            {/* RIGHT: Sticky Active Project Dossier Sheet (zero ~1000px dead whitespace!) */}
            <div className="lg:col-span-7 lg:sticky lg:top-24">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProject.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="rounded-2xl bg-white border-2 border-[#172542] folder-shadow p-5 sm:p-7 space-y-5 relative"
                >
                  <PaperClip className="w-7 h-16 absolute -top-5 left-7 z-20" />
                  <button
                    type="button"
                    onClick={() => onSelectProject(activeProject)}
                    aria-label={`Mở hồ sơ dự án ${activeProject.title}`}
                    className="relative block w-full group cursor-pointer rounded-xl overflow-hidden border border-[#172542]/15 bg-[#131E36] aspect-[16/10] text-left"
                  >
                    <img
                      src={activeProject.coverImage}
                      alt={activeProject.title}
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${
                        activeProject.aspectRatio === '9:16' ? 'object-top' : 'object-center'
                      }`}
                    />
                    <ViewfinderCorners color="border-white/75" />

                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded bg-[#172542]/85 backdrop-blur-xs text-white font-bricolage text-[11px] font-bold tracking-[0.04em] tabular-nums">
                      FIG. {String(activeIndex + 1).padStart(2, '0')} · {activeProject.year}
                    </div>

                    <div className="absolute inset-0 bg-[#172542]/0 group-hover:bg-[#172542]/25 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 rounded-full bg-[#1356C8] text-white text-xs font-semibold shadow-lg inline-flex items-center gap-1.5">
                        <span>Mở hồ sơ chi tiết</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>

                  {/* Metadata Row — omit Khách hàng if blank on non-personal categories */}
                  <div
                    className={`grid grid-cols-1 gap-3 py-3.5 border-y border-dashed border-[#172542]/15 text-xs ${
                      activeProject.clientOrAgency?.trim() || /cá\s*nhân/i.test(activeProject.category || '')
                        ? 'sm:grid-cols-3'
                        : 'sm:grid-cols-2'
                    }`}
                  >
                    {(activeProject.clientOrAgency?.trim() || /cá\s*nhân/i.test(activeProject.category || '')) && (
                      <div>
                        <div className="text-[11px] font-medium text-[#4B5B78]">Khách hàng</div>
                        <div className="font-semibold text-[#172542] mt-0.5">
                          {activeProject.clientOrAgency?.trim() || 'Dự án cá nhân'}
                        </div>
                      </div>
                    )}
                    <div>
                      <div className="text-[11px] font-medium text-[#4B5B78]">Vai trò</div>
                      <div className="font-semibold text-[#1356C8] mt-0.5">
                        {formatDeliverableRoles(activeProject.deliverableRole)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] font-medium text-[#4B5B78]">Định dạng</div>
                      <div className="font-semibold text-[#172542] mt-0.5 tabular-nums">
                        {activeProject.category} · {activeProject.aspectRatio}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h3 className="font-bricolage text-2xl sm:text-3xl font-extrabold text-[#172542]">
                      {activeProject.title}
                    </h3>
                    {activeProject.agencyBrief && activeProject.agencyBrief.trim() && (
                      <p className="text-sm sm:text-base text-[#4B5B78] leading-relaxed">
                        {activeProject.agencyBrief}
                      </p>
                    )}
                  </div>

                  <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onSelectProject(activeProject)}
                      className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <span>Mở hồ sơ dự án</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <span className="text-xs font-medium text-[#4B5B78]">
                      {activeProject.videoUrl
                        ? 'Có video + khung hình'
                        : 'Bộ khung hình tiêu biểu'}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#172542]/20 p-12 text-center text-sm text-[#4B5B78]">
            Chưa có dự án nào trong danh mục này.
          </div>
        )}
      </div>
    </section>
  );
}
