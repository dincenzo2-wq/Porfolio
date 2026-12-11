import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronUp, Play } from 'lucide-react';
import type { PortfolioProject } from '../../types/portfolio';
import { isCategoryMatch } from '../../utils/portfolioLogic';
import { parseVideoUrl } from '../../utils/videoEmbed';
import {
  GridSlot,
  SectionFileHeader,
  SparkleMark,
  StickerSurface,
} from './TactileProps';

interface ProjectArchiveSectionProps {
  projects: PortfolioProject[];
  categories?: string[];
  subtitle?: string;
  onSelectProject: (project: PortfolioProject) => void;
}

const LANDSCAPE_STEP = 6;
const VERTICAL_STEP = 4;

function isVerticalProject(project: PortfolioProject): boolean {
  if (project.aspectRatio === '9:16') return true;
  return /9\s*:\s*16|social\s*9|reels?|tiktok|shorts?/i.test(project.category || '');
}

interface ArchiveProjectCardProps {
  project: PortfolioProject;
  indexNumber: number;
  variant: 'landscape' | 'vertical';
  onSelect: (project: PortfolioProject) => void;
}

function ArchiveProjectCard({
  project,
  indexNumber,
  variant,
  onSelect,
}: ArchiveProjectCardProps) {
  const [previewActive, setPreviewActive] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const directVideoUrl = useMemo(() => {
    if (!project.videoUrl) return null;
    const parsed = parseVideoUrl(project.videoUrl);
    return parsed.type === 'direct' && parsed.directUrl ? parsed.directUrl : null;
  }, [project.videoUrl]);

  const handleMouseEnter = () => {
    if (!directVideoUrl) return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    // Spec: video preview only activates after 200ms hover
    hoverTimerRef.current = setTimeout(() => {
      setPreviewActive(true);
    }, 200);
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    setPreviewActive(false);
  };

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const numLabel = `#${String(indexNumber).padStart(3, '0')}`;
  const durationLabel = project.duration?.trim();
  const metaLine = [project.category?.trim(), project.year?.trim()]
    .filter(Boolean)
    .join(' · ');

  return (
    <GridSlot className="h-full">
      <button
        type="button"
        onClick={() => onSelect(project)}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        aria-label={`Mở hồ sơ dự án ${project.title}`}
        className="group block w-full h-full text-left cursor-pointer"
      >
        <StickerSurface
          interactive
          className="h-full flex flex-col p-2.5 sm:p-3 gap-2.5"
        >
          {/* Media frame: strictly locked aspect-ratio 16/9 or 9/16 + object-cover */}
          <div
            className={`relative w-full overflow-hidden rounded-[10px] border border-[var(--border-ink)]/15 bg-[var(--ink-navy)] ${
              variant === 'vertical' ? 'aspect-[9/16]' : 'aspect-[16/9]'
            }`}
          >
            <img
              src={project.coverImage}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className={`w-full h-full object-cover transition-transform duration-[var(--duration-medium)] ease-[var(--ease-cinema)] group-hover:scale-[1.03] ${
                variant === 'vertical' ? 'object-top' : 'object-center'
              }`}
            />

            {/* 200ms Hover Video Preview for direct MP4 streams */}
            {previewActive && directVideoUrl && (
              <video
                src={directVideoUrl}
                muted
                loop
                autoPlay
                playsInline
                preload="metadata"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}

            {/* Top-left handwritten index sticker */}
            <span className="dinco-handnote absolute top-2 left-2 px-2 py-0.5 rounded-[var(--radius-tag)] bg-[var(--bg-paper)]/95 border border-[var(--border-ink)]/30 shadow-xs">
              {numLabel}
            </span>

            {/* Top-right duration/ratio pill */}
            {(durationLabel || project.aspectRatio) && (
              <span className="dinco-meta absolute top-2 right-2 px-2 py-0.5 rounded-[var(--radius-tag)] bg-[var(--ink-navy)]/85 text-[var(--bg-sticker)] backdrop-blur-xs">
                {durationLabel || project.aspectRatio}
              </span>
            )}

            {/* Center play indicator on hover */}
            <div className="absolute inset-0 bg-[var(--ink-navy)]/0 group-hover:bg-[var(--ink-navy)]/25 transition-colors flex items-center justify-center">
              <span className="w-11 h-11 rounded-full bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-md opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-[var(--duration-fast)] flex items-center justify-center">
                {project.videoUrl ? (
                  <Play className="w-4 h-4 fill-current ml-0.5" />
                ) : (
                  <ArrowUpRight className="w-4 h-4" />
                )}
              </span>
            </div>
          </div>

          {/* Compact 2-Line Footer: Line 1 Title (Fraunces, line-clamp-2), Line 2 Category · Year (.dinco-meta) */}
          <div className="flex-1 flex flex-col justify-between gap-1 px-1 pb-0.5">
            <h3 className="font-display font-bold text-base text-[var(--ink-navy)] leading-snug line-clamp-2 group-hover:text-[var(--accent-cobalt)] transition-colors">
              {project.title}
            </h3>

            {metaLine && (
              <div className="flex items-center justify-between gap-2 dinco-meta text-[var(--ink-muted)]">
                <span className="truncate">{metaLine}</span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--accent-cobalt)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            )}
          </div>
        </StickerSurface>
      </button>
    </GridSlot>
  );
}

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
    const base =
      categories && categories.length > 0
        ? categories
        : ['TVC', 'Social 9:16', 'Event Recap'];
    const used = base.filter((c) =>
      visibleProjects.some((p) => isCategoryMatch(p.category, c))
    );
    return ['Tất cả', ...(used.length > 0 ? used : base)];
  }, [categories, visibleProjects]);

  const [activeCategory, setActiveCategory] = useState<string>('Tất cả');
  const [landscapeLimit, setLandscapeLimit] = useState<number>(LANDSCAPE_STEP);
  const [verticalLimit, setVerticalLimit] = useState<number>(VERTICAL_STEP);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setLandscapeLimit(LANDSCAPE_STEP);
    setVerticalLimit(VERTICAL_STEP);
  };

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'Tất cả') return visibleProjects;
    return visibleProjects.filter((p) =>
      isCategoryMatch(p.category, activeCategory)
    );
  }, [visibleProjects, activeCategory]);

  // Strict Aspect-Ratio Separation: 16:9 landscape grid vs 9:16 vertical strip
  const landscapeProjects = useMemo(
    () => filteredProjects.filter((p) => !isVerticalProject(p)),
    [filteredProjects]
  );

  const verticalProjects = useMemo(
    () => filteredProjects.filter((p) => isVerticalProject(p)),
    [filteredProjects]
  );

  const displayedLandscape = landscapeProjects.slice(0, landscapeLimit);
  const remainingLandscape = Math.max(0, landscapeProjects.length - displayedLandscape.length);

  const displayedVertical = verticalProjects.slice(0, verticalLimit);
  const remainingVertical = Math.max(0, verticalProjects.length - displayedVertical.length);

  return (
    <section
      id="du-an"
      className="py-[var(--space-xl)] sm:py-[var(--space-2xl)] border-b border-[var(--border-grid)]"
    >
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <SectionFileHeader
          fileCode="02"
          tag="tuyển tập phim & reels"
          title="Kho lưu trữ"
          accentWord="tác phẩm."
          subtitle={
            subtitle ||
            'Phân tách riêng biệt video màn ảnh ngang (16:9) và định dạng dọc Reels/TikTok (9:16). Di chuột để xem nhanh hoặc bấm mở phòng chiếu Cinema Mode.'
          }
          rightSlot={
            <div className="dinco-meta px-3 py-1.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] border border-[var(--accent-cobalt)]/25 whitespace-nowrap">
              {String(filteredProjects.length).padStart(2, '0')} tác phẩm
            </div>
          }
        />

        {/* Category Filter Tabs — smooth horizontal scroll on mobile, 44px touch height */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pb-1 sm:pb-0">
          {filterTabs.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`shrink-0 px-4 min-h-[44px] rounded-[var(--radius-pill)] text-xs font-bold transition-all duration-[var(--duration-fast)] cursor-pointer border-2 whitespace-nowrap ${
                  isSelected
                    ? 'bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border-[var(--border-ink)] shadow-[2px_2px_0px_var(--ink-navy)]'
                    : 'bg-[var(--bg-sticker)] text-[var(--ink-muted)] border-[var(--border-grid)] hover:border-[var(--border-ink)] hover:text-[var(--ink-navy)]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {filteredProjects.length === 0 ? (
          <div className="rounded-[var(--radius-sticker)] border-2 border-dashed border-[var(--border-grid)] bg-[var(--bg-paper-sunken)]/60 p-12 text-center text-sm font-semibold text-[var(--ink-muted)]">
            Chưa có dự án nào trong danh mục này.
          </div>
        ) : (
          <div className="space-y-[var(--space-xl)]">
            {/* ZONE 1: 3-Column Aligned Landscape Grid (16:9) — Default 6 items (2 rows x 3 cols) */}
            {landscapeProjects.length > 0 && (
              <div className="space-y-[var(--space-lg)]">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                    <span className="dinco-meta text-[var(--ink-navy)]">
                      Màn ảnh ngang · Tỷ lệ 16:9
                    </span>
                  </div>
                  <span className="dinco-meta text-[var(--ink-muted)]">
                    {String(displayedLandscape.length).padStart(2, '0')} / {String(landscapeProjects.length).padStart(2, '0')} video
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[var(--space-lg)] items-stretch">
                  {displayedLandscape.map((project, idx) => (
                    <ArchiveProjectCard
                      key={project.id}
                      project={project}
                      indexNumber={idx + 1}
                      variant="landscape"
                      onSelect={onSelectProject}
                    />
                  ))}
                </div>

                {landscapeProjects.length > LANDSCAPE_STEP && (
                  <div className="flex justify-center pt-2">
                    {remainingLandscape > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLandscapeLimit((prev) =>
                            Math.min(prev + LANDSCAPE_STEP, landscapeProjects.length)
                          )
                        }
                        className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
                      >
                        <span>Xem thêm (+{remainingLandscape} tác phẩm)</span>
                        <ChevronDown className="w-4 h-4 text-[var(--accent-cobalt)]" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setLandscapeLimit(LANDSCAPE_STEP)}
                        className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
                      >
                        <span>Thu gọn</span>
                        <ChevronUp className="w-4 h-4 text-[var(--accent-cobalt)]" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ZONE 2: Dedicated 4-Column Vertical Strip (9:16 Reels / TikTok) — Default 4 items (1 row x 4 cols) */}
            {verticalProjects.length > 0 && (
              <div className="space-y-[var(--space-lg)] pt-2">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2">
                    <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                    <span className="dinco-meta text-[var(--ink-navy)]">
                      Reels &amp; TikTok · Tỷ lệ dọc 9:16
                    </span>
                  </div>
                  <span className="dinco-meta text-[var(--ink-muted)]">
                    {String(displayedVertical.length).padStart(2, '0')} / {String(verticalProjects.length).padStart(2, '0')} video
                  </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-[var(--space-md)] sm:gap-[var(--space-lg)] items-stretch">
                  {displayedVertical.map((project, idx) => (
                    <ArchiveProjectCard
                      key={project.id}
                      project={project}
                      indexNumber={landscapeProjects.length + idx + 1}
                      variant="vertical"
                      onSelect={onSelectProject}
                    />
                  ))}
                </div>

                {verticalProjects.length > VERTICAL_STEP && (
                  <div className="flex justify-center pt-2">
                    {remainingVertical > 0 ? (
                      <button
                        type="button"
                        onClick={() =>
                          setVerticalLimit((prev) =>
                            Math.min(prev + VERTICAL_STEP, verticalProjects.length)
                          )
                        }
                        className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
                      >
                        <span>Xem thêm Reels (+{remainingVertical})</span>
                        <ChevronDown className="w-4 h-4 text-[var(--accent-cobalt)]" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setVerticalLimit(VERTICAL_STEP)}
                        className="inline-flex items-center gap-2 px-6 min-h-[46px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
                      >
                        <span>Thu gọn</span>
                        <ChevronUp className="w-4 h-4 text-[var(--accent-cobalt)]" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
