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
  variant: 'landscape' | 'vertical';
  onSelect: (project: PortfolioProject) => void;
}

function ArchiveProjectCard({
  project,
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
        {/* Concentric geometry: outer 16px radius + 8px padding (p-2) -> inner 8px radius, zero double border */}
        <StickerSurface
          interactive
          className="h-full flex flex-col p-2 gap-2.5"
        >
          {/* Media frame: strictly locked aspect-ratio 16/9 or 9/16 + object-cover */}
          <div
            className={`relative w-full overflow-hidden rounded-[8px] bg-[var(--ink-navy)] ${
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

            {/* Minimal duration badge tucked at bottom-right so video artwork stays unobstructed */}
            {durationLabel && (
              <span className="dinco-meta absolute bottom-2 right-2 px-2 py-0.5 rounded-[var(--radius-tag)] bg-[var(--ink-navy)]/82 text-[var(--bg-sticker)] backdrop-blur-xs">
                {durationLabel}
              </span>
            )}

            {/* Center play indicator on hover — auto-hides once 200ms preview video starts playing */}
            {!previewActive && (
              <div className="absolute inset-0 bg-[var(--ink-navy)]/0 group-hover:bg-[var(--ink-navy)]/22 transition-colors flex items-center justify-center">
                <span className="w-11 h-11 rounded-full bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-md opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-[var(--duration-fast)] flex items-center justify-center">
                  {project.videoUrl ? (
                    <Play className="w-4 h-4 fill-current ml-0.5" />
                  ) : (
                    <ArrowUpRight className="w-4 h-4" />
                  )}
                </span>
              </div>
            )}
          </div>

          {/* Compact 2-Line Footer: flush-aligned with media frame across 16:9 and 9:16 cards */}
          <div className="flex-1 flex flex-col justify-between gap-1.5 pb-1">
            <h3 className="font-display font-bold text-[15px] sm:text-base text-[var(--ink-navy)] leading-snug line-clamp-2 group-hover:text-[var(--accent-cobalt)] transition-colors">
              {project.title}
            </h3>

            {metaLine && (
              <div className="flex items-center justify-between gap-2 dinco-meta text-[var(--ink-muted)] pt-0.5">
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
    const names = ['Tất cả', ...(used.length > 0 ? used : base)];
    return names.map((name) => ({
      name,
      count:
        name === 'Tất cả'
          ? visibleProjects.length
          : visibleProjects.filter((p) => isCategoryMatch(p.category, name)).length,
    }));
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

  // Strict Aspect-Ratio Separation: 16:9 landscape grid vs 9:16 vertical tray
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
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-8 sm:space-y-10">
        {/* Clean header without duplicate right-slot total badge (counts live inside filter pills) */}
        <SectionFileHeader
          fileCode="02"
          tag="tuyển tập phim & reels"
          title="Kho lưu trữ"
          accentWord="tác phẩm."
          subtitle={
            subtitle ||
            'Phân tách riêng biệt video màn ảnh ngang (16:9) và định dạng dọc Reels/TikTok (9:16). Di chuột để xem nhanh hoặc bấm mở phòng chiếu Cinema Mode.'
          }
        />

        {/* Category Filter Pills — live item counts + crisp tactile sticker borders */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2.5 pb-1 sm:pb-0">
          {filterTabs.map((tab) => {
            const isSelected = activeCategory === tab.name;
            return (
              <button
                key={tab.name}
                type="button"
                onClick={() => handleCategoryChange(tab.name)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-[var(--radius-pill)] text-xs font-bold transition-all duration-[var(--duration-fast)] cursor-pointer border-2 whitespace-nowrap ${
                  isSelected
                    ? 'bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border-[var(--border-ink)] shadow-[2px_2px_0px_var(--ink-navy)]'
                    : 'bg-[var(--bg-sticker)] text-[var(--ink-navy)] border-[var(--border-ink)]/35 hover:border-[var(--border-ink)] hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_var(--ink-navy)]'
                }`}
              >
                <span>{tab.name}</span>
                <span
                  className={`tabular-nums text-[11px] font-bold ${
                    isSelected ? 'text-[var(--accent-washi)]' : 'text-[var(--ink-muted)]'
                  }`}
                >
                  · {tab.count}
                </span>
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
                  {displayedLandscape.map((project) => (
                    <ArchiveProjectCard
                      key={project.id}
                      project={project}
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

            {/* ZONE 2: Dedicated 4-Column Vertical Reels Shelf inside Sunken Paper Tray (--bg-paper-sunken) */}
            {verticalProjects.length > 0 && (
              <div className="rounded-[var(--radius-sticker)] bg-[var(--bg-paper-sunken)] border border-[var(--border-grid)] p-4 sm:p-6 space-y-[var(--space-lg)]">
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
                  {displayedVertical.map((project) => (
                    <ArchiveProjectCard
                      key={project.id}
                      project={project}
                      variant="vertical"
                      onSelect={onSelectProject}
                    />
                  ))}
                </div>

                {verticalProjects.length > VERTICAL_STEP && (
                  <div className="flex justify-center pt-1">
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
