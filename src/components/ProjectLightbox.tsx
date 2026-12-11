import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  Image as ImageIcon,
  Maximize2,
  MessageSquarePlus,
  X,
} from 'lucide-react';
import type { PortfolioProject } from '../types/portfolio';
import { parseVideoUrl } from '../utils/videoEmbed';
import { formatDeliverableRoles } from '../utils/portfolioLogic';
import { PlyrVideoPlayer } from './PlyrVideoPlayer';
import { MaskingTape, ViewfinderCorners } from './creative-files/TactileProps';

interface ProjectLightboxProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onOpenContact?: () => void;
}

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

  // Lock background scroll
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
  const hasBrief = Boolean(project?.agencyBrief && project.agencyBrief.trim().length > 0);

  // Deduplicate stills cleanly so coverImage never duplicates itself
  const allFrames: string[] = project
    ? Array.from(
        new Set(
          [
            ...(project.galleryImages || []),
            project.coverImage,
          ].filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        )
      )
    : [];

  const hasMultipleFrames = allFrames.length > 1;
  // In Video mode, show frames below video (adapted to 1-col or 2-col).
  // In Frames mode (or no-video projects), cover is already shown as Key Frame -> only show remaining extra frames below so there's ZERO duplication.
  const galleryToRender =
    hasVideo && viewMode === 'video'
      ? allFrames
      : allFrames.filter((src) => src !== project?.coverImage);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="case-file-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-[#172542]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            key={project.id}
            role="dialog"
            aria-modal="true"
            aria-label={`Hồ sơ dự án ${project.title}`}
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden rounded-2xl bg-white text-[#172542] border-2 border-[#172542] shadow-2xl"
          >
            {/* 1. Pinned Top Case File Header */}
            <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 bg-[#EAF2FE] border-b border-[#172542]/12">
              <div className="flex items-center gap-2 font-mono-file text-xs uppercase tracking-[0.12em] text-[#172542] font-bold min-w-0">
                <span className="px-2 py-0.5 rounded bg-[#1356C8] text-white shrink-0">
                  CASE FILE
                </span>
                <span aria-hidden="true" className="hidden sm:inline text-[#4B5B78]">
                  ·
                </span>
                <span className="hidden sm:inline text-[#4B5B78] truncate">
                  {project.category} · {project.year}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Only show Video | Frames toggle when project has video AND multiple frames */}
                {hasVideo && hasMultipleFrames && (
                  <div className="inline-flex rounded-full bg-white border border-[#172542]/12 p-0.5 text-xs font-mono-file">
                    <button
                      type="button"
                      onClick={() => setViewMode('video')}
                      className={`px-3 min-h-[34px] rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        viewMode === 'video'
                          ? 'bg-[#1356C8] text-white font-semibold'
                          : 'text-[#4B5B78] hover:text-[#172542]'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>Video</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('frames')}
                      className={`px-3 min-h-[34px] rounded-full inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                        viewMode === 'frames'
                          ? 'bg-[#1356C8] text-white font-semibold'
                          : 'text-[#4B5B78] hover:text-[#172542]'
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
                  aria-label="Đóng hồ sơ"
                  className="w-10 h-10 rounded-full bg-white hover:bg-[#172542] hover:text-white border border-[#172542]/15 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* 2. Scrollable Case File Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-7">
              {/* Title & Adaptive 3- or 4-Column Metadata */}
              <div className="space-y-4">
                <h2 className="font-bricolage text-2xl sm:text-4xl font-extrabold text-[#172542] leading-tight">
                  {project.title}
                </h2>
                <div
                  className={`grid gap-3 p-4 rounded-xl bg-[#FAF8F3] border border-[#172542]/10 font-mono-file text-xs ${
                    clientLabel
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-1 sm:grid-cols-3'
                  }`}
                >
                  {clientLabel && (
                    <div>
                      <div className="text-[11px] text-[#4B5B78] uppercase">KHÁCH HÀNG</div>
                      <div className="font-semibold text-[#172542] mt-0.5">{clientLabel}</div>
                    </div>
                  )}
                  <div>
                    <div className="text-[11px] text-[#4B5B78] uppercase">VAI TRÒ</div>
                    <div className="font-semibold text-[#1356C8] mt-0.5">
                      {formatDeliverableRoles(project.deliverableRole)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#4B5B78] uppercase">THỂ LOẠI</div>
                    <div className="font-semibold text-[#172542] mt-0.5">
                      {project.category}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#4B5B78] uppercase">NĂM / TỶ LỆ</div>
                    <div className="font-semibold text-[#172542] mt-0.5">
                      {project.year} · {project.aspectRatio}
                    </div>
                  </div>
                </div>
              </div>

              {/* Main Visual Stage: Video Player OR Key Visual Frame */}
              {hasVideo && viewMode === 'video' && parsedVideo ? (
                <div className="space-y-3">
                  <div
                    className={`mx-auto rounded-xl overflow-hidden border-2 border-[#172542] bg-[#131E36] ${
                      isVertical ? 'max-w-[360px] aspect-[9/16]' : 'w-full aspect-video'
                    }`}
                  >
                    {parsedVideo.type === 'direct' && parsedVideo.directUrl ? (
                      <PlyrVideoPlayer
                        src={parsedVideo.directUrl}
                        poster={project.coverImage}
                      />
                    ) : parsedVideo.embedUrl ? (
                      <iframe
                        src={parsedVideo.embedUrl}
                        title={project.title}
                        className="w-full h-full border-0"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                      />
                    ) : null}
                  </div>

                  {/* Balanced Utility & Conversion Bar below Video */}
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#FAF8F3] border border-[#172542]/10">
                    <div className="inline-flex items-center gap-2 font-mono-file text-xs text-[#4B5B78]">
                      <span className="w-2 h-2 rounded-full bg-[#1356C8]" />
                      <span>
                        Phát trực tiếp · {project.aspectRatio}
                        {project.duration ? ` · ${project.duration}` : ''}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                      {project.videoUrl && (
                        <a
                          href={project.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-mono-file font-semibold text-[#4B5B78] hover:text-[#1356C8] transition-colors"
                        >
                          <span>Mở tab mới</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {onOpenContact && (
                        <button
                          type="button"
                          onClick={handleRequestQuote}
                          className="inline-flex items-center gap-1.5 px-3.5 min-h-[36px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          <span>Báo giá dự án tương tự</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setZoomedFrame({ src: project.coverImage, label: `${project.title} · Key Frame` })
                  }
                  className="group relative block w-full rounded-xl overflow-hidden border-2 border-[#172542] bg-[#131E36] aspect-video cursor-pointer text-left"
                >
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <ViewfinderCorners color="border-white/80" />
                  <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded bg-[#172542]/80 text-white font-mono-file text-[11px] uppercase tracking-wider">
                    KEY FRAME · {project.aspectRatio}
                  </div>
                  <div className="absolute bottom-3 right-3 w-9 h-9 rounded-full bg-[#172542]/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Maximize2 className="w-4 h-4" />
                  </div>
                </button>
              )}

              {/* Project Brief / Description (only if present) */}
              {hasBrief && (
                <div className="space-y-2">
                  <div className="font-mono-file text-xs uppercase tracking-[0.14em] text-[#1356C8] font-bold">
                    01 / TỔNG QUAN &amp; YÊU CẦU
                  </div>
                  <p className="text-sm sm:text-base text-[#4B5B78] leading-relaxed">
                    {project.agencyBrief}
                  </p>
                </div>
              )}

              {/* Adaptive Still Frames Gallery (Balanced 1-col or 2-col + generous tape clearance + click-to-zoom) */}
              {galleryToRender.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-mono-file text-xs uppercase tracking-[0.14em] text-[#1356C8] font-bold">
                      {hasBrief ? '02' : '01'} /{' '}
                      {galleryToRender.length === 1
                        ? 'KHUNG HÌNH ĐẠI DIỆN (KEY FRAME)'
                        : 'KHUNG HÌNH TIÊU BIỂU (STILL FRAMES)'}
                    </div>
                    <span className="font-mono-file text-[11px] text-[#4B5B78]">
                      Bấm ảnh để phóng to
                    </span>
                  </div>

                  {/* Extra pt-4 so MaskingTape NEVER touches heading text */}
                  <div
                    className={`pt-4 grid gap-6 ${
                      galleryToRender.length === 1
                        ? 'grid-cols-1 max-w-2xl mx-auto'
                        : 'grid-cols-1 sm:grid-cols-2'
                    }`}
                  >
                    {galleryToRender.map((imgSrc, idx) => {
                      const frameLabel =
                        galleryToRender.length === 1
                          ? 'KEY FRAME'
                          : `FRAME ${String(idx + 1).padStart(2, '0')}`;
                      return (
                        <button
                          key={`${imgSrc}-${idx}`}
                          type="button"
                          onClick={() =>
                            setZoomedFrame({
                              src: imgSrc,
                              label: `${project.title} — ${frameLabel}`,
                            })
                          }
                          className="group relative text-left bg-white p-2.5 pb-4 border border-[#172542]/14 shadow-sm hover:shadow-md rounded-sm transition-shadow cursor-pointer"
                        >
                          <MaskingTape
                            className="absolute -top-3 left-1/2 -translate-x-1/2 z-10"
                            rotation={idx % 2 === 0 ? '-2deg' : '2deg'}
                          />
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EAF2FE]">
                            <img
                              src={imgSrc}
                              alt={`${project.title} ${frameLabel}`}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                            <div className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#172542]/85 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Maximize2 className="w-3.5 h-3.5" />
                            </div>
                          </div>
                          <div className="mt-2.5 flex items-center justify-between font-mono-file text-xs text-[#4B5B78] px-0.5">
                            <span className="font-semibold text-[#172542]">{frameLabel}</span>
                            <span>{project.year}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Pinned Sticky Bottom Navigation Bar (never clipped!) */}
            <div className="shrink-0 bg-[#FAF8F3] border-t border-[#172542]/12 px-5 sm:px-7 py-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => handleNavigate('prev')}
                className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full bg-white hover:bg-[#EAF2FE] border border-[#172542]/16 text-xs font-mono-file font-semibold text-[#172542] cursor-pointer transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Hồ sơ trước</span>
              </button>

              <span className="hidden sm:inline font-mono-file text-xs text-[#4B5B78]">
                dinco · case file ✦
              </span>

              <button
                type="button"
                onClick={() => handleNavigate('next')}
                className="inline-flex items-center gap-1.5 px-4 min-h-[44px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-xs font-mono-file font-semibold text-white cursor-pointer transition-colors"
              >
                <span>Hồ sơ tiếp theo</span>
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
                className="fixed inset-0 z-[60] bg-[#131E36]/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative max-w-5xl w-full bg-white p-3 sm:p-4 rounded-xl border-2 border-[#172542] shadow-2xl"
                >
                  <button
                    type="button"
                    onClick={() => setZoomedFrame(null)}
                    aria-label="Đóng ảnh phóng to"
                    className="absolute -top-4 -right-4 w-11 h-11 rounded-full bg-[#1356C8] text-white border-2 border-[#172542] flex items-center justify-center cursor-pointer shadow-md"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <div className="rounded-lg overflow-hidden bg-[#131E36] max-h-[78vh] flex items-center justify-center">
                    <img
                      src={zoomedFrame.src}
                      alt={zoomedFrame.label}
                      className="max-h-[78vh] w-auto object-contain"
                    />
                  </div>
                  <div className="mt-2.5 px-1 font-mono-file text-xs text-[#4B5B78] flex items-center justify-between">
                    <span className="font-semibold text-[#172542] truncate">{zoomedFrame.label}</span>
                    <span>ESC để đóng</span>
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
