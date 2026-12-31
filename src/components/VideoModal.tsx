import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Clapperboard, ExternalLink, X } from 'lucide-react';
import { parseVideoUrl } from '../utils/videoEmbed';
import { PlyrVideoPlayer } from './PlyrVideoPlayer';
import { ProjectRoleBadges } from './creative-files/ProjectRoleBadges';

export interface VideoModalItem {
  /** Local MP4/WebM file or YouTube / Vimeo / Drive embed URL. */
  url: string;
  title: string;
  subtitle?: string;
  poster?: string;
  aspect?: '16:9' | '9:16';
  year?: string;
  duration?: string;
  role?: string;
  roles?: string[];
  brief?: string;
  category?: string;
}

interface VideoModalProps {
  video: VideoModalItem | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onRequestBrief?: (video: VideoModalItem) => void;
  positionLabel?: string;
}

const APP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function VideoModal({
  video,
  onClose,
  onPrev,
  onNext,
  onRequestBrief,
  positionLabel,
}: VideoModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prevFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const onPrevRef = useRef(onPrev);
  const onNextRef = useRef(onNext);
  onCloseRef.current = onClose;
  onPrevRef.current = onPrev;
  onNextRef.current = onNext;

  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeTimedOut, setIframeTimedOut] = useState(false);

  const parsed = useMemo(() => (video ? parseVideoUrl(video.url) : null), [video]);
  const isVertical = video?.aspect === '9:16';
  const isOpen = Boolean(video);

  useEffect(() => {
    setIframeLoaded(false);
    setIframeTimedOut(false);
    if (!parsed?.embedUrl || parsed.type === 'direct') return;
    const timer = window.setTimeout(() => setIframeTimedOut(true), 6000);
    return () => window.clearTimeout(timer);
  }, [video?.url, parsed?.embedUrl, parsed?.type]);

  // Lock scroll, trap focus inside dialog, restore trigger focus on close; key only on open state
  // so Prev/Next switches do NOT yank focus back to Close.
  useEffect(() => {
    if (!isOpen) return;
    prevFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 0);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      const target = e.target as HTMLElement | null;
      const insidePlayer = Boolean(
        target?.closest('.plyr, input, select, textarea, [role="slider"]')
      );
      if (e.key === 'ArrowLeft' && onPrevRef.current && !insidePlayer) {
        e.preventDefault();
        onPrevRef.current();
        return;
      }
      if (e.key === 'ArrowRight' && onNextRef.current && !insidePlayer) {
        e.preventDefault();
        onNextRef.current();
        return;
      }
      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), iframe, [tabindex]:not([tabindex="-1"]), video[controls]'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocusRef.current?.focus();
    };
  }, [isOpen]);

  const metaBits = video
    ? [video.year, video.duration].filter((x): x is string => Boolean(x?.trim()))
    : [];

  return (
    <AnimatePresence>
      {video && (
        <motion.div
          key="video-modal"
          data-dark-surface="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: APP_EASE }}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          onClick={onClose}
          className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/80 px-3 pb-[calc(12px+var(--safe-bottom))] pt-[calc(12px+var(--safe-top))] backdrop-blur-md sm:items-center sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            initial={{ opacity: 0, y: 8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.985 }}
            transition={{ duration: 0.22, ease: APP_EASE }}
            onClick={(e) => e.stopPropagation()}
            className={`relative my-auto ${
              isVertical ? 'video-modal-shell--vertical' : 'video-modal-shell'
            }`}
          >
            <div className="mb-3 flex items-start justify-between gap-3 text-white">
              <div className="min-w-0">
                {video.subtitle && (
                  <div className="type-small truncate text-white/70">
                    {video.subtitle}
                  </div>
                )}
                <h3
                  id={titleId}
                  className="type-subtitle line-clamp-2 text-white"
                >
                  {video.title}
                </h3>
                {metaBits.length > 0 && (
                  <div className="type-meta tabular-nums mt-2 text-white/70">
                    {metaBits.join(' · ')}
                  </div>
                )}
                <ProjectRoleBadges
                  roles={video.roles ?? video.role}
                  tone="dark"
                  className="mt-2"
                />
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label="Đóng video"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/50 text-white transition-colors duration-150 hover:border-white/30 hover:bg-white/10"
              >
                <X className="h-[18px] w-[18px]" />
              </button>
            </div>

            <div
              className={`relative overflow-hidden bg-[var(--app-media)] ring-1 ring-inset ring-white/10 ${
                isVertical ? 'aspect-[9/16] w-full rounded-[12px]' : 'aspect-video w-full rounded-[16px]'
              }`}
            >
              {parsed?.type === 'direct' && parsed.directUrl ? (
                <PlyrVideoPlayer
                  key={video.url}
                  src={parsed.directUrl}
                  poster={video.poster}
                  compact={isVertical}
                />
              ) : parsed?.embedUrl ? (
                <>
                  {!iframeLoaded && (
                    <div className="type-small absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-[var(--app-media)] px-4 text-center text-white/70">
                      <span>{iframeTimedOut ? 'Trình phát phản hồi chậm hoặc bị chặn.' : 'Đang tải trình phát…'}</span>
                      {iframeTimedOut && video.url && (
                        <a
                          href={video.url}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary"
                        >
                          <span>Mở liên kết gốc</span>
                          <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  )}
                  <iframe
                    key={video.url}
                    src={parsed.embedUrl}
                    title={video.title}
                    onLoad={() => setIframeLoaded(true)}
                    className="h-full w-full border-0"
                    allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                    allowFullScreen
                  />
                </>
              ) : (
                <div className="type-small flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-white/70">
                  <p>Video chưa sẵn sàng để phát trực tiếp.</p>
                  {video.url && (
                    <a
                      href={video.url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                    >
                      <span>Mở liên kết gốc</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </div>

            {(video.brief?.trim() || onPrev || onNext || onRequestBrief) && (
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {video.brief?.trim() ? (
                  <p className="type-small line-clamp-2 max-w-[60ch] text-white/70">
                    {video.brief}
                  </p>
                ) : (
                  <span />
                )}

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  {positionLabel && (
                    <span className="type-meta tabular-nums mr-1 font-medium text-white/70">
                      {positionLabel}
                    </span>
                  )}
                  {onPrev && (
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Video trước"
                      className="btn-secondary"
                    >
                      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Trước</span>
                    </button>
                  )}
                  {onNext && (
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Video tiếp theo"
                      className="btn-secondary"
                    >
                      <span>Sau</span>
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                  {onRequestBrief && (
                    <button
                      type="button"
                      onClick={() => onRequestBrief(video)}
                      className="type-small inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-white px-5 font-medium text-[#111111] transition-colors hover:bg-[#efede8]"
                    >
                      <Clapperboard className="h-4 w-4" aria-hidden="true" />
                      <span>Gửi brief tương tự</span>
                    </button>
                  )}
                </div>
              </div>
            )}

            <p className="type-meta mt-2.5 hidden text-center text-white/50 sm:block">
              Nhấn Esc hoặc bấm ra ngoài để đóng
              {(onPrev || onNext) ? ' · Phím ←/→ chuyển video' : ''}
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
