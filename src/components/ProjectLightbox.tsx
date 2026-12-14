import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Image as ImageIcon,
  Maximize2,
  MessageSquarePlus,
  Play,
  X,
} from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { parseVideoUrl } from '../utils/videoEmbed';
import { formatDeliverableRoles } from '../utils/portfolioLogic';
import { PlyrVideoPlayer } from './PlyrVideoPlayer';
import {
  BlueStamp,
  GridSlot,
  MaskingTape,
  SparkleMark,
  StickerSurface,
} from './creative-files/TactileProps';

interface ProjectLightboxProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onOpenContact?: () => void;
}

const CINEMA_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

function isVerticalByMetadata(project: PortfolioProject): boolean {
  if (project.aspectRatio === '9:16') return true;
  const cat = (project.category || '').trim();
  return /9\s*:\s*16|social\s*9|reels?|tiktok|shorts?/i.test(cat);
}

function resolveClientLabel(project: PortfolioProject): string | null {
  const raw = (project.clientOrAgency || '').trim();
  if (raw) return raw;
  if (/cá\s*nhân/i.test(project.category || '')) return 'Dự án cá nhân';
  return null;
}

export function ProjectLightbox({
  project,
  onClose,
  onNavigate,
  onOpenContact,
}: ProjectLightboxProps) {
  const [viewMode, setViewMode] = useState<'video' | 'frames'>('frames');
  const [zoomedFrame, setZoomedFrame] = useState<{ src: string; label: string } | null>(null);

  const handleClose = () => {
    setZoomedFrame(null);
    onClose();
  };

  const handleNavigate = (direction: 'prev' | 'next') => {
    setZoomedFrame(null);
    onNavigate(direction);
  };

  const handleRequestQuote = () => {
    setZoomedFrame(null);
    onClose();
    if (onOpenContact) onOpenContact();
  };

  // Default to video mode when project has a valid videoUrl, otherwise frames mode
  useEffect(() => {
    if (!project) return;
    const parsed = project.videoUrl ? parseVideoUrl(project.videoUrl) : null;
    const validVideo = Boolean(project.videoUrl && parsed && parsed.type !== 'none');
    setViewMode(validVideo ? 'video' : 'frames');
    setZoomedFrame(null);
  }, [project?.id, project?.videoUrl]);

  // Lock background scroll in Cinema Mode
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [project]);

  // Keyboard navigation: Esc closes zoomed frame first, then modal; Arrows switch project
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        if (zoomedFrame) {
          setZoomedFrame(null);
        } else {
          handleClose();
        }
      } else if (!zoomedFrame && e.key === 'ArrowRight') {
        e.preventDefault();
        handleNavigate('next');
      } else if (!zoomedFrame && e.key === 'ArrowLeft') {
        e.preventDefault();
        handleNavigate('prev');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, zoomedFrame, onClose, onNavigate]);

  const parsedVideo = project?.videoUrl ? parseVideoUrl(project.videoUrl) : null;
  const hasVideo = Boolean(project?.videoUrl && parsedVideo && parsedVideo.type !== 'none');
  const isVertical = project ? isVerticalByMetadata(project) : false;
  const clientLabel = project ? resolveClientLabel(project) : null;
  const durationLabel = project?.duration?.trim() || null;
  const rolesLabel = project ? formatDeliverableRoles(project.deliverableRole)?.trim() : null;
  const hasBrief = Boolean(project?.agencyBrief && project.agencyBrief.trim().length > 0);

  // Only extra stills distinct from coverImage (prevents duplicating video poster below the player)
  const extraFrames: string[] = project
    ? Array.from(
        new Set(
          (project.galleryImages || []).filter(
            (s): s is string =>
              typeof s === 'string' &&
              s.trim().length > 0 &&
              s.trim() !== (project.coverImage || '').trim()
          )
        )
      )
    : [];

  const hasExtraFrames = extraFrames.length > 0;

  // Build metadata entries dynamically so empty fields NEVER render to DOM
  const metadataEntries = project
    ? [
        clientLabel ? { label: 'Khách hàng', value: clientLabel, accent: false } : null,
        rolesLabel ? { label: 'Vai trò', value: rolesLabel, accent: true } : null,
        project.category?.trim()
          ? { label: 'Thể loại', value: project.category.trim(), accent: false }
          : null,
        project.year || project.aspectRatio
          ? {
              label: 'Năm / Tỷ lệ',
              value: [project.year, project.aspectRatio, durationLabel]
                .filter(Boolean)
                .join(' · '),
              accent: false,
            }
          : null,
      ].filter((item): item is { label: string; value: string; accent: boolean } => Boolean(item))
    : [];

  const renderMediaStage = () => {
    if (!project) return null;

    if (hasVideo && viewMode === 'video' && parsedVideo) {
      return (
        <div
          className={`mx-auto rounded-[var(--radius-sticker)] overflow-hidden border-2 border-white/20 bg-black shadow-2xl ${
            isVertical
              ? 'w-full max-w-[320px] aspect-[9/16]'
              : 'w-full aspect-[16/9]'
          }`}
        >
          {parsedVideo.type === 'direct' && parsedVideo.directUrl ? (
            <PlyrVideoPlayer
              key={`${project.id}-${parsedVideo.directUrl}`}
              src={parsedVideo.directUrl}
              poster={project.coverImage}
              compact={isVertical}
            />
          ) : parsedVideo.embedUrl ? (
            <iframe
              key={`${project.id}-${parsedVideo.embedUrl}`}
              src={parsedVideo.embedUrl}
              title={project.title}
              className="w-full h-full border-0"
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
            />
          ) : null}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() =>
          setZoomedFrame({
            src: project.coverImage,
            label: `${project.title} · Key Frame`,
          })
        }
        className={`group relative mx-auto block rounded-[var(--radius-sticker)] overflow-hidden border-2 border-white/20 bg-black cursor-pointer text-left ${
          isVertical ? 'w-full max-w-[320px] aspect-[9/16]' : 'w-full aspect-[16/9]'
        }`}
      >
        <img
          src={project.coverImage}
          alt={project.title}
          className="w-full h-full object-cover transition-transform duration-[var(--duration-medium)] group-hover:scale-[1.02]"
        />
        <div className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[var(--ink-navy)]/85 text-[var(--bg-sticker)] border border-white/25 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <Maximize2 className="w-4 h-4" />
        </div>
      </button>
    );
  };

  const renderPaperDossierCard = () => {
    if (!project) return null;

    return (
      <div className="h-full flex flex-col justify-between gap-5 rounded-[var(--radius-sticker)] bg-[var(--bg-paper)] text-[var(--ink-navy)] border-2 border-[var(--border-ink)] p-5 sm:p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="dinco-handnote">
              Hồ sơ &amp; ghi chú hậu trường
            </span>
            <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)] shrink-0" />
          </div>

          <h2
            className="font-display font-bold text-[var(--ink-navy)] leading-snug"
            style={{ fontSize: 'var(--text-title)' }}
          >
            {project.title}
          </h2>

          {/* Flat hairline dashed metadata grid directly on cream paper (no nested white box) */}
          {metadataEntries.length > 0 && (
            <div
              className={`grid gap-x-4 gap-y-3.5 py-4 border-y border-dashed border-[var(--border-grid)] ${
                isVertical
                  ? 'grid-cols-2'
                  : metadataEntries.length >= 4
                  ? 'grid-cols-2 sm:grid-cols-4'
                  : metadataEntries.length === 3
                  ? 'grid-cols-1 sm:grid-cols-3'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {metadataEntries.map((meta) => (
                <div key={meta.label} className="min-w-0">
                  <div className="dinco-meta text-[var(--ink-muted)]">
                    {meta.label}
                  </div>
                  <div
                    className={`text-sm font-bold mt-0.5 tabular-nums truncate ${
                      meta.accent
                        ? 'text-[var(--accent-cobalt)]'
                        : 'text-[var(--ink-navy)]'
                    }`}
                  >
                    {meta.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Behind-the-scenes brief OR subtle Scrapbook Dinco stamp accent when brief is empty on vertical 9:16 */}
          {hasBrief ? (
            <div className="space-y-1.5">
              <div className="dinco-meta text-[var(--accent-cobalt)]">
                Ghi chú hậu trường
              </div>
              <p className="text-sm sm:text-[length:var(--text-body)] text-[var(--ink-muted)] leading-relaxed max-w-[65ch]">
                {project.agencyBrief}
              </p>
            </div>
          ) : isVertical && !hasExtraFrames ? (
            <div className="py-4 flex flex-col items-start justify-center gap-3">
              <BlueStamp
                topText="DINCO ARCHIVE"
                bottomText={project.aspectRatio || '9:16'}
              />
              <p className="dinco-handnote max-w-[38ch]">
                “Quay gọn nhẹ, dựng chắc nhịp dọc — sẵn sàng đăng Reels &amp; TikTok.”
              </p>
            </div>
          ) : null}
        </div>

        {/* Bottom-pinned Action Row inside the cream dossier card */}
        {(onOpenContact || project.videoUrl) && (
          <div className="mt-auto pt-4 border-t border-dashed border-[var(--border-grid)] flex flex-wrap items-center justify-between gap-3">
            {onOpenContact && (
              <button
                type="button"
                onClick={handleRequestQuote}
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[3px_3px_0px_var(--ink-navy)] text-xs sm:text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Báo giá dự án tương tự</span>
              </button>
            )}

            {project.videoUrl && (
              <a
                href={project.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-2 dinco-meta text-[var(--ink-muted)] hover:text-[var(--accent-cobalt)] transition-colors"
              >
                <span>Mở nguồn gốc</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        )}

        {/* Extra Still Frames Gallery — ONLY rendered when genuine extra stills exist beyond coverImage */}
        {hasExtraFrames && (
          <div className="space-y-3 pt-3 border-t border-dashed border-[var(--border-grid)]">
            <div className="flex items-center justify-between gap-2">
              <div className="dinco-meta text-[var(--accent-cobalt)]">
                Khung hình hậu trường ({extraFrames.length})
              </div>
              <span className="dinco-meta text-[var(--ink-muted)]">
                Bấm ảnh để phóng to
              </span>
            </div>

            <div
              className={`pt-2 grid gap-[var(--space-md)] ${
                extraFrames.length === 1
                  ? 'grid-cols-1 max-w-xl'
                  : 'grid-cols-1 sm:grid-cols-2'
              }`}
            >
              {extraFrames.map((imgSrc, idx) => {
                const frameLabel = `FRAME ${String(idx + 1).padStart(2, '0')}`;
                return (
                  <GridSlot key={`${imgSrc}-${idx}`}>
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedFrame({
                          src: imgSrc,
                          label: `${project.title} — ${frameLabel}`,
                        })
                      }
                      className="group block w-full text-left cursor-pointer"
                    >
                      <StickerSurface
                        interactive
                        className="relative p-[6px]"
                      >
                        <MaskingTape
                          className="w-20 h-5 absolute -top-2.5 left-1/2 -translate-x-1/2 z-10"
                          rotation={idx % 2 === 0 ? '-2deg' : '2deg'}
                        />
                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[10px] bg-[var(--ink-navy)]">
                          <img
                            src={imgSrc}
                            alt={`${project.title} ${frameLabel}`}
                            loading="lazy"
                            className="w-full h-full object-cover transition-transform duration-[var(--duration-medium)] group-hover:scale-[1.03]"
                          />
                          <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[var(--ink-navy)]/85 text-[var(--bg-sticker)] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <Maximize2 className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </StickerSurface>
                    </button>
                  </GridSlot>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <AnimatePresence>
      {project && (
        /* FROSTED NEUTRAL BACKDROP: Soft blurred dark veil so the paper canvas glows through */
        <motion.div
          key="cinema-mode-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3, ease: CINEMA_EASE }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-neutral-950/45 backdrop-blur-xl flex items-center justify-center p-2.5 sm:p-5"
        >
          <motion.div
            key={project.id}
            role="dialog"
            aria-modal="true"
            aria-label={`Phòng chiếu dự án ${project.title}`}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.35, ease: CINEMA_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`relative w-full max-h-[92vh] flex flex-col overflow-hidden rounded-[var(--radius-sticker)] bg-[var(--bg-cinema)] text-[var(--bg-sticker)] border-2 border-white/18 shadow-2xl ${
              isVertical ? 'max-w-4xl' : 'max-w-5xl'
            }`}
          >
            {/* 1. Pinned Top Cinema Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-white/14 bg-[var(--bg-cinema)]">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-1 rounded-[var(--radius-tag)] bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] dinco-meta shrink-0">
                  CINEMA MODE
                </span>
                <SparkleMark className="hidden sm:block w-3.5 h-3.5 text-[var(--accent-washi)]" />
                <span className="hidden sm:inline dinco-meta text-white/75 truncate">
                  {[project.category, project.year, project.aspectRatio, durationLabel]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {hasVideo && hasExtraFrames && (
                  <div className="inline-flex rounded-[var(--radius-pill)] bg-white/10 border border-white/20 p-0.5">
                    <button
                      type="button"
                      onClick={() => setViewMode('video')}
                      className={`px-3 min-h-[36px] rounded-[var(--radius-pill)] inline-flex items-center gap-1.5 dinco-meta cursor-pointer transition-colors ${
                        viewMode === 'video'
                          ? 'bg-[var(--accent-cobalt)] text-[var(--bg-sticker)]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('frames')}
                      className={`px-3 min-h-[36px] rounded-[var(--radius-pill)] inline-flex items-center gap-1.5 dinco-meta cursor-pointer transition-colors ${
                        viewMode === 'frames'
                          ? 'bg-[var(--accent-cobalt)] text-[var(--bg-sticker)]'
                          : 'text-white/75 hover:text-white'
                      }`}
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>Frames</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  aria-label="Đóng phòng chiếu"
                  className="w-10 h-10 rounded-full bg-white/12 hover:bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border border-white/25 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 2. Adaptive Scrollable Body: Side-by-Side for 9:16 Reels, Stacked Widescreen for 16:9 */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {isVertical ? (
                <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,320px)_1fr] gap-5 sm:gap-6 items-stretch">
                  <div className="w-full">{renderMediaStage()}</div>
                  <div className="w-full min-w-0 h-full">{renderPaperDossierCard()}</div>
                </div>
              ) : (
                <div className="space-y-5">
                  {renderMediaStage()}
                  {renderPaperDossierCard()}
                </div>
              )}
            </div>

            {/* 3. Compact Cinema Bottom Navigation Bar */}
            <div className="shrink-0 bg-[var(--ink-navy)] border-t border-white/14 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleNavigate('prev')}
                className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-[var(--radius-pill)] bg-white/10 hover:bg-white/20 border border-white/25 dinco-meta text-[var(--bg-sticker)] cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Trước</span>
              </button>

              <span className="hidden sm:inline-flex items-center gap-2 dinco-meta text-white/65">
                <span>dinco · cinema mode</span>
                <SparkleMark className="w-3 h-3 text-[var(--accent-washi)]" />
                <span>ESC để đóng</span>
              </span>

              <button
                type="button"
                onClick={() => handleNavigate('next')}
                className="inline-flex items-center gap-1.5 px-4 min-h-[42px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] border border-white/25 dinco-meta text-[var(--bg-sticker)] cursor-pointer transition-colors"
              >
                <span>Tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Nested Fullscreen Frame Zoom Overlay */}
          <AnimatePresence>
            {zoomedFrame && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setZoomedFrame(null);
                }}
                className="fixed inset-0 z-[60] bg-neutral-950/60 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-w-5xl w-full bg-[var(--bg-paper)] p-3 sm:p-4 rounded-[var(--radius-sticker)] border-2 border-[var(--border-ink)] shadow-2xl"
                >
                  <button
                    type="button"
                    onClick={() => setZoomedFrame(null)}
                    aria-label="Đóng ảnh phóng to"
                    className="absolute -top-4 -right-4 w-11 h-11 rounded-full bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] flex items-center justify-center cursor-pointer shadow-md"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="rounded-[10px] overflow-hidden bg-[var(--ink-navy)] max-h-[78vh] flex items-center justify-center">
                    <img
                      src={zoomedFrame.src}
                      alt={zoomedFrame.label}
                      className="max-h-[78vh] w-auto object-contain"
                    />
                  </div>
                  <div className="mt-2.5 px-1 dinco-meta text-[var(--ink-muted)] flex items-center justify-between gap-2">
                    <span className="text-[var(--ink-navy)] truncate">
                      {zoomedFrame.label}
                    </span>
                    <span className="shrink-0">ESC để đóng</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
