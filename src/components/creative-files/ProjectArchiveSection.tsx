import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, Film, Play } from 'lucide-react';
import type { ContactPrefill, PortfolioProject } from '../../types/portfolio';
import {
  formatDeliverableRoles,
  isCategoryMatch,
  mapCategoryToInquiryType,
  parseDeliverableRoles,
} from '../../utils/portfolioLogic';
import { parseVideoUrl } from '../../utils/videoEmbed';
import { VideoModal, type VideoModalItem } from '../VideoModal';
import { Reveal } from '../ui/reveal';
import { ProjectRoleBadges } from './ProjectRoleBadges';

interface ProjectArchiveSectionProps {
  projects?: PortfolioProject[];
  categories?: string[];
  onOpenContact?: (prefill?: ContactPrefill) => void;
}

const LANDSCAPE_INITIAL = 4; // 2 full rows of 2
const LANDSCAPE_LOAD_MORE = 4; // 2 rows of 2 to keep pairs balanced
const VERTICAL_STEP = 4;
const APP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function formatProjectTitle(title: string): string {
  // Display-level cleanup: collapse stray whitespace without touching the
  // stored data or altering valid Vietnamese spacing around quotation marks.
  const cleaned = title.replace(/\s+/g, ' ').trim();
  const trimmed = cleaned;
  if (!/^[A-Z0-9][A-Z0-9\s_-]*$/.test(trimmed) || !trimmed.includes('-')) {
    return trimmed;
  }

  const readable = trimmed.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').toLocaleLowerCase('vi');
  return readable.charAt(0).toLocaleUpperCase('vi') + readable.slice(1);
}

function isVerticalProject(project: PortfolioProject): boolean {
  if (project.aspectRatio === '9:16') return true;
  return /9\s*:\s*16|social\s*9|reels?|tiktok|shorts?/i.test(project.category || '');
}

function useHoverPreview(videoUrl?: string) {
  const [previewActive, setPreviewActive] = useState(false);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const directVideoUrl = useMemo(() => {
    if (!videoUrl) return null;
    const parsed = parseVideoUrl(videoUrl);
    return parsed.type === 'direct' && parsed.directUrl ? parsed.directUrl : null;
  }, [videoUrl]);

  const onMouseEnter = () => {
    if (!directVideoUrl) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setPreviewActive(true), 200);
  };

  const onMouseLeave = () => {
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

  return { directVideoUrl, previewActive, onMouseEnter, onMouseLeave };
}

/* ------------------------------------------------------------------ */
/* Archive card: borderless cinema frame (2-col landscape / 4-col 9:16)*/
/* ------------------------------------------------------------------ */

function ArchiveVideoCard({
  project,
  variant,
  onPlay,
}: {
  project: PortfolioProject;
  variant: 'landscape' | 'vertical';
  onPlay: (project: PortfolioProject, variant: 'landscape' | 'vertical') => void;
}) {
  const { directVideoUrl, previewActive, onMouseEnter, onMouseLeave } = useHoverPreview(
    project.videoUrl
  );
  const [videoReady, setVideoReady] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!previewActive) setVideoReady(false);
  }, [previewActive]);

  const hasVideo = Boolean(project.videoUrl?.trim());
  const durationLabel = project.duration?.trim();
  const creditLine = [
    project.category?.trim(),
    project.year?.trim(),
    variant === 'landscape' ? project.clientOrAgency?.trim() : undefined,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <button
      type="button"
      disabled={!hasVideo}
      onClick={() => hasVideo && onPlay(project, variant)}
      onMouseEnter={hasVideo ? onMouseEnter : undefined}
      onMouseLeave={hasVideo ? onMouseLeave : undefined}
      aria-label={hasVideo ? `Xem ${formatProjectTitle(project.title)}` : `${formatProjectTitle(project.title)} (chưa có video)`}
      className={`project-archive__card project-archive__card--${variant} group flex h-full w-full flex-col text-left enabled:cursor-pointer disabled:cursor-not-allowed disabled:opacity-70`}
    >
      <div
        className={`relative w-full overflow-hidden bg-[var(--app-surface)] ring-1 ring-inset ring-white/10 transition-[box-shadow] duration-200 group-hover:ring-white/25 group-focus-visible:ring-white/35 ${
          variant === 'vertical' ? 'aspect-[9/16] rounded-[12px]' : 'aspect-video rounded-[16px]'
        }`}
      >
        {!imgError && project.coverImage ? (
          <img
            src={project.coverImage}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImgError(true)}
            className={`h-full w-full object-cover ${
              variant === 'vertical' ? 'object-top' : 'object-center'
            }`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[var(--app-text-3)]">
            <Film className="h-6 w-6" aria-hidden="true" />
            <span className="type-meta line-clamp-2 font-medium">{formatProjectTitle(project.title)}</span>
          </div>
        )}

        {previewActive && directVideoUrl && (
          <video
            src={directVideoUrl}
            muted
            loop
            autoPlay
            playsInline
            preload="metadata"
            onPlaying={() => setVideoReady(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Quiet bottom-right play + duration tag: never blocks subjects' faces */}
        {hasVideo && (
          <span className="type-meta pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-[8px] border border-white/15 bg-[var(--app-bg)]/75 px-2.5 py-1.5 font-medium text-white backdrop-blur-sm transition-colors duration-200 group-hover:border-white group-hover:bg-white group-hover:text-black group-focus-visible:border-white group-focus-visible:bg-white group-focus-visible:text-black">
            <Play className="h-3 w-3 fill-current" aria-hidden="true" />
            <span className="tabular-nums">{durationLabel || 'Xem'}</span>
          </span>
        )}

        {!hasVideo && (
          <span className="type-meta absolute bottom-3 left-3 rounded-[8px] border border-[var(--app-border)] bg-[var(--app-bg)]/75 px-2.5 py-1.5 font-medium text-[var(--app-text-2)]">
            Chưa có video
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1 pt-3">
        <h4 className={`type-subtitle line-clamp-2 text-white ${variant === 'vertical' ? 'text-[var(--type-body)] leading-[1.3]' : ''}`}>
          {formatProjectTitle(project.title)}
        </h4>
        {creditLine && (
          <p className="type-small truncate text-[var(--app-text-2)]">
            {creditLine}
          </p>
        )}
        {/* Pin roles to the card bottom so badges align across the row; all
         * cards in the even 2-col grid share one height, vertical rail too. */}
        <ProjectRoleBadges
          roles={project.deliverableRole}
          tone="dark"
          compact={variant === 'vertical'}
          className="project-archive__roles mt-auto pt-2"
        />
      </div>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Section: delivered video archive                                   */
/* ------------------------------------------------------------------ */

export function ProjectArchiveSection({
  projects = [],
  categories = [],
  onOpenContact,
}: ProjectArchiveSectionProps) {
  // Video modal state
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const closeVideo = useCallback(() => setActiveProjectId(null), []);

  // Archive state
  const visibleProjects = useMemo(() => projects.filter((p) => !p.hidden), [projects]);

  const filterTabs = useMemo(() => {
    const base =
      categories && categories.length > 0
        ? categories
        : ['TVC', 'Social 9:16', 'Motion', 'Event Recap', 'Wedding', 'Cá Nhân'];
    const merged = [...base];
    for (const p of visibleProjects) {
      const cat = p.category?.trim();
      if (cat && !merged.some((existing) => isCategoryMatch(cat, existing))) {
        merged.push(cat);
      }
    }
    const used = merged.filter((c) =>
      visibleProjects.some((p) => isCategoryMatch(p.category, c))
    );
    return ['Tất cả', ...(used.length > 0 ? used : merged)];
  }, [categories, visibleProjects]);

  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [landscapeLimit, setLandscapeLimit] = useState(LANDSCAPE_INITIAL);
  const [verticalLimit, setVerticalLimit] = useState(VERTICAL_STEP);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    setLandscapeLimit(LANDSCAPE_INITIAL);
    setVerticalLimit(VERTICAL_STEP);
  };

   const filteredProjects = useMemo(() => {
    if (activeCategory === 'Tất cả') return visibleProjects;
    return visibleProjects.filter((p) => isCategoryMatch(p.category, activeCategory));
  }, [visibleProjects, activeCategory]);

  const countForCategory = useCallback(
    (category: string) =>
      category === 'Tất cả'
        ? visibleProjects.length
        : visibleProjects.filter((project) => isCategoryMatch(project.category, category)).length,
    [visibleProjects]
  );

  const playableProjects = useMemo(
    () => filteredProjects.filter((p) => Boolean(p.videoUrl?.trim())),
    [filteredProjects]
  );

  const activeProject = useMemo(
    () =>
      activeProjectId
        ? playableProjects.find((p) => p.id === activeProjectId) ||
          visibleProjects.find((p) => p.id === activeProjectId) ||
          null
        : null,
    [activeProjectId, playableProjects, visibleProjects]
  );

  const activeVideo = useMemo<VideoModalItem | null>(() => {
    if (!activeProject || !activeProject.videoUrl?.trim()) return null;
    const isVert = isVerticalProject(activeProject);
    const meta = [activeProject.category?.trim(), activeProject.clientOrAgency?.trim()]
      .filter(Boolean)
      .join(' · ');
    return {
      url: activeProject.videoUrl.trim(),
      title: activeProject.title,
      subtitle: meta || undefined,
      poster: activeProject.coverImage || undefined,
      aspect: isVert ? '9:16' : '16:9',
      year: activeProject.year?.trim() || undefined,
      duration: activeProject.duration?.trim() || undefined,
      role: formatDeliverableRoles(activeProject.deliverableRole) || undefined,
      roles: parseDeliverableRoles(activeProject.deliverableRole),
      brief: activeProject.agencyBrief?.trim() || undefined,
      category: activeProject.category?.trim() || undefined,
    };
  }, [activeProject]);

  const openArchiveVideo = (project: PortfolioProject) => {
    if (!project.videoUrl?.trim()) return;
    setActiveProjectId(project.id);
  };

  const handlePrevVideo = useCallback(() => {
    if (!activeProjectId || playableProjects.length < 2) return;
    const idx = playableProjects.findIndex((p) => p.id === activeProjectId);
    const prevIdx = (idx - 1 + playableProjects.length) % playableProjects.length;
    setActiveProjectId(playableProjects[prevIdx].id);
  }, [activeProjectId, playableProjects]);

  const handleNextVideo = useCallback(() => {
    if (!activeProjectId || playableProjects.length < 2) return;
    const idx = playableProjects.findIndex((p) => p.id === activeProjectId);
    const nextIdx = (idx + 1) % playableProjects.length;
    setActiveProjectId(playableProjects[nextIdx].id);
  }, [activeProjectId, playableProjects]);

  const handleRequestSimilarBrief = useCallback(
    (item: VideoModalItem) => {
      closeVideo();
      onOpenContact?.({
        projectType: mapCategoryToInquiryType(item.category),
        brief: `Mình muốn làm video có phong cách gần giống dự án "${item.title}" (${item.aspect || '16:9'}).\n`,
      });
    },
    [closeVideo, onOpenContact]
  );

  const landscapeProjects = useMemo(
    () => filteredProjects.filter((p) => !isVerticalProject(p)),
    [filteredProjects]
  );
  const verticalProjects = useMemo(
    () => filteredProjects.filter((p) => isVerticalProject(p)),
    [filteredProjects]
  );

  const displayedLandscape = landscapeProjects.slice(0, landscapeLimit);
  const displayedVertical = verticalProjects.slice(0, verticalLimit);
  const remainingLandscape = Math.max(0, landscapeProjects.length - displayedLandscape.length);
  const remainingVertical = Math.max(0, verticalProjects.length - displayedVertical.length);

  const indexSummary = useMemo(() => {
    const total = filteredProjects.length;
    if (total === 0) return '0 video';
    const parts = [`${total} video`];
    if (landscapeProjects.length > 0 && verticalProjects.length > 0) {
      parts.push(`${landscapeProjects.length} ngang`, `${verticalProjects.length} dọc`);
    } else if (landscapeProjects.length > 0) {
      parts.push('16:9');
    } else if (verticalProjects.length > 0) {
      parts.push('9:16');
    }
    return parts.join(' · ');
  }, [filteredProjects.length, landscapeProjects.length, verticalProjects.length]);

  return (
    <>
      <section
        id="du-an"
        aria-label="Dự án"
        className="project-archive px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1200px]">
          {visibleProjects.length === 0 ? (
            <div className="type-body rounded-[16px] border border-[var(--app-border)] bg-[var(--app-surface)] p-10 text-center text-[var(--app-text-2)]">
              Chưa có dự án nào được công khai
            </div>
          ) : (
            <div>
              <Reveal className="project-archive__header mb-8 space-y-6 lg:mb-10">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
                  <div className="max-w-[54ch]">
                    <h2 className="type-section text-white">Dự án</h2>
                    <p className="type-body mt-2.5 text-[var(--app-text-2)]">
                      Video thương mại, sự kiện và nội dung 9:16 đã bàn giao
                    </p>
                  </div>

                  <p className="project-archive__index type-small tabular-nums text-[var(--app-text-3)] sm:pb-1">
                    {indexSummary}
                  </p>
                </div>

                <nav aria-label="Lọc video theo thể loại" className="project-archive__filters relative min-w-0">
                  {/* Mobile: wrap every chip onto two rows so nothing is clipped or hidden behind a swipe. */}
                  <div className="project-filter-scroll flex flex-wrap items-center gap-2 rounded-[16px] border border-[var(--app-border)] bg-[var(--app-surface)] p-2 sm:gap-1 sm:rounded-[12px] sm:p-1">
                    {filterTabs.map((name) => {
                      const isSelected = activeCategory === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => handleCategoryChange(name)}
                          aria-pressed={isSelected}
                          aria-label={`${name} (${countForCategory(name)})`}
                          className="chip-filter chip-filter--sliding shrink-0"
                        >
                          <span className="relative z-10">
                            {name === 'Event Recap' ? (
                              <>
                                <span className="min-[360px]:hidden">Event</span>
                                <span className="hidden min-[360px]:inline">Event Recap</span>
                              </>
                            ) : (
                              name
                            )}
                          </span>
                          <span
                            aria-hidden="true"
                            className="chip-filter__count relative z-10 ml-1.5 tabular-nums text-[var(--app-text-3)]"
                          >
                            {countForCategory(name)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </nav>
              </Reveal>

              <AnimatePresence mode="wait" initial={false}>
                {filteredProjects.length === 0 ? (
                  <motion.div
                    key={`empty-${activeCategory}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: APP_EASE }}
                    className="type-body space-y-4 rounded-[16px] border border-[var(--app-border)] bg-[var(--app-surface)] p-8 text-center text-[var(--app-text-2)] sm:p-10"
                  >
                    <p>Chưa có video ở mục này</p>
                    <button
                      type="button"
                      onClick={() => handleCategoryChange('Tất cả')}
                      className="btn-secondary"
                    >
                      <span>Xem tất cả</span>
                    </button>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`grid-${activeCategory}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18, ease: APP_EASE }}
                    className="space-y-14 sm:space-y-16"
                  >
                  {landscapeProjects.length > 0 && (
                    <div className="space-y-6 sm:space-y-8">
                      <div className="flex items-baseline gap-2">
                        <h3 className="type-subtitle text-white">
                          Video ngang
                        </h3>
                        <span className="type-small tabular-nums text-[var(--app-text-3)]">
                          {landscapeProjects.length}
                        </span>
                      </div>

                      {displayedLandscape.length > 0 && (
                        <div className="project-landscape-grid grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2 lg:gap-x-8 lg:gap-y-12">
                          {displayedLandscape.map((project) => (
                            <ArchiveVideoCard
                              key={project.id}
                              project={project}
                              variant="landscape"
                              onPlay={openArchiveVideo}
                            />
                          ))}
                        </div>
                      )}

                      {landscapeProjects.length > LANDSCAPE_INITIAL && (
                        <div className="flex justify-center pt-2">
                          {remainingLandscape > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setLandscapeLimit((prev) =>
                                  Math.min(prev + LANDSCAPE_LOAD_MORE, landscapeProjects.length)
                                )
                              }
                              className="btn-secondary"
                            >
                              <span>Xem thêm {remainingLandscape} video ngang</span>
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setLandscapeLimit(LANDSCAPE_INITIAL)}
                              className="btn-secondary"
                            >
                              <span>Thu gọn</span>
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {verticalProjects.length > 0 && (
                    <div
                      className={`space-y-6 sm:space-y-7 ${
                        landscapeProjects.length > 0 ? 'border-t border-[var(--app-border)] pt-12 sm:pt-14' : ''
                      }`}
                    >
                      <div className="flex items-baseline gap-2">
                        <h3 className="type-subtitle text-white">
                          Video dọc
                        </h3>
                        <span className="type-small tabular-nums text-[var(--app-text-3)]">
                          {verticalProjects.length}
                        </span>
                      </div>

                      <div className="project-poster-rail flex gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:pb-0 lg:gap-6">
                        {displayedVertical.map((project) => (
                          <ArchiveVideoCard
                            key={project.id}
                            project={project}
                            variant="vertical"
                            onPlay={openArchiveVideo}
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
                              className="btn-secondary"
                            >
                              <span>Xem thêm {remainingVertical} video dọc</span>
                              <ChevronDown className="h-4 w-4" aria-hidden="true" />
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setVerticalLimit(VERTICAL_STEP)}
                              className="btn-secondary"
                            >
                              <span>Thu gọn</span>
                              <ChevronUp className="h-4 w-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </section>

      <VideoModal
        video={activeVideo}
        onClose={closeVideo}
        onPrev={playableProjects.length >= 2 ? handlePrevVideo : undefined}
        onNext={playableProjects.length >= 2 ? handleNextVideo : undefined}
        onRequestBrief={onOpenContact ? handleRequestSimilarBrief : undefined}
        positionLabel={
          activeProjectId && playableProjects.length >= 2
            ? `${playableProjects.findIndex((p) => p.id === activeProjectId) + 1} / ${
                playableProjects.length
              }`
            : undefined
        }
      />
    </>
  );
}
