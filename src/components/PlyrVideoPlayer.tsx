import { useEffect, useRef, useState } from 'react';
import Plyr from 'plyr';
import 'plyr/dist/plyr.css';
import { ExternalLink, AlertCircle } from 'lucide-react';

interface PlyrVideoPlayerProps {
  src: string;
  poster?: string;
  compact?: boolean;
  autoplay?: boolean;
  onLoadedMetadata?: (e: React.SyntheticEvent<HTMLVideoElement>) => void;
  className?: string;
}

export function PlyrVideoPlayer({
  src,
  poster,
  compact = false,
  autoplay = true,
  onLoadedMetadata,
  className = '',
}: PlyrVideoPlayerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<Plyr | null>(null);
  const onLoadedMetadataRef = useRef(onLoadedMetadata);
  onLoadedMetadataRef.current = onLoadedMetadata;
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
    const mount = mountRef.current;
    if (!mount) return;

    let isDisposed = false;
    mount.innerHTML = '';

    // Create <video> imperatively so Plyr DOM reparenting never collides with React's removeChild.
    const video = document.createElement('video');
    video.src = src;
    if (poster) video.poster = poster;
    video.playsInline = true;
    video.preload = 'metadata';
    video.className = 'h-full w-full bg-[var(--app-media)] object-contain';

    const handleLoadedMetadata = (event: Event) => {
      if (isDisposed || !onLoadedMetadataRef.current) return;
      onLoadedMetadataRef.current({
        currentTarget: video,
        target: event.target,
        nativeEvent: event,
      } as unknown as React.SyntheticEvent<HTMLVideoElement>);
    };

    const handleError = () => {
      if (isDisposed) return;
      setHasError(true);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('error', handleError);
    mount.appendChild(video);

    try {
      const isNarrowViewport =
        typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches;
      // On phones, PIP is impossible/meaningless and the bar is only ~350px wide:
      // keep the essential controls and fold speed options into the “⋯” settings menu.
      const controls = compact
        ? ['play-large', 'play', 'progress', 'current-time', 'mute', 'fullscreen']
        : isNarrowViewport
          ? ['play-large', 'play', 'progress', 'current-time', 'mute', 'settings', 'fullscreen']
        : [
            'play-large',
            'play',
            'progress',
            'current-time',
            'duration',
            'mute',
            'volume',
            'settings',
            'pip',
            'fullscreen',
          ];

      const player = new Plyr(video, {
        controls,
        settings: compact ? [] : ['speed'],
        // Phone menu keeps the three most useful speeds so every choice fits inside the
        // frame as a full 44px row without an inner scroll area; desktop keeps all six.
        speed: {
          selected: 1,
          options: isNarrowViewport ? [0.75, 1, 1.5] : [0.5, 0.75, 1, 1.25, 1.5, 2],
        },
        tooltips: { controls: true, seek: true },
        resetOnEnd: true,
        keyboard: { focused: true, global: false },
        autoplay,
        i18n: {
          restart: 'Chạy lại',
          rewind: 'Lùi {seektime} giây',
          play: 'Phát',
          pause: 'Tạm dừng',
          fastForward: 'Tiến {seektime} giây',
          seek: 'Tua video',
          seekLabel: '{currentTime} trên {duration}',
          played: 'Đã phát',
          buffered: 'Đã tải',
          currentTime: 'Thời gian hiện tại',
          duration: 'Thời lượng',
          volume: 'Âm lượng',
          mute: 'Tắt tiếng',
          unmute: 'Bật tiếng',
          enableCaptions: 'Bật phụ đề',
          disableCaptions: 'Tắt phụ đề',
          enterFullscreen: 'Toàn màn hình',
          exitFullscreen: 'Thoát toàn màn hình',
          settings: isNarrowViewport ? 'Tùy chọn phát' : 'Cài đặt',
          pip: 'Hình trong hình',
          menuBack: 'Quay lại menu trước',
          speed: 'Tốc độ phát',
          normal: 'Bình thường',
        },
      });

      playerRef.current = player;

      // Icon-only Plyr controls rely on tooltips for their names. On phones those tooltips are
      // visually hidden, so give every control an explicit Vietnamese accessible name and keep
      // the dynamic ones (play/pause, mute/unmute, fullscreen) in sync with player state.
      const applyControlLabels = () => {
        const setLabel = (selector: string, text: string) => {
          mount.querySelectorAll<HTMLElement>(selector).forEach((node) => {
            node.setAttribute('aria-label', text);
          });
        };
        const playLabel = player.paused ? 'Phát' : 'Tạm dừng';
        setLabel('[data-plyr="play"]', playLabel);
        setLabel('.plyr__controls [data-plyr="mute"]', player.muted ? 'Bật tiếng' : 'Tắt tiếng');
        setLabel('.plyr__controls input[data-plyr="volume"]', 'Âm lượng');
        setLabel(
          '.plyr__controls .plyr__menu > [data-plyr="settings"]',
          isNarrowViewport ? 'Tùy chọn phát' : 'Cài đặt'
        );
        setLabel('.plyr__controls > [data-plyr="pip"]', 'Hình trong hình');
        setLabel(
          '[data-plyr="fullscreen"]',
          player.fullscreen?.active ? 'Thoát toàn màn hình' : 'Toàn màn hình'
        );
      };
      applyControlLabels();
      player.on('ready', applyControlLabels);
      player.on('play', applyControlLabels);
      player.on('pause', applyControlLabels);
      player.on('ended', applyControlLabels);
      player.on('volumechange', applyControlLabels);
      player.on('enterfullscreen', applyControlLabels);
      player.on('exitfullscreen', applyControlLabels);
    } catch (err) {
      console.warn('Failed to initialize Plyr:', err);
    }

    return () => {
      isDisposed = true;
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('error', handleError);
      if (playerRef.current) {
        try {
          playerRef.current.pause();
          playerRef.current.stop();
          playerRef.current.destroy();
        } catch (err) {
          console.warn('Error destroying Plyr player on cleanup:', err);
        }
        playerRef.current = null;
      }
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch {
        // ignore media cleanup errors
      }
      mount.innerHTML = '';
    };
  }, [src, poster, compact, autoplay]);

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden bg-[var(--app-media)] ${className}`}
    >
      <div
        ref={mountRef}
        className={`flex h-full w-full items-center justify-center ${hasError ? 'hidden' : ''}`}
      />
      {hasError && (
        <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-3 bg-[var(--app-media)] px-6 text-center text-white">
          <AlertCircle className="h-6 w-6 text-[var(--app-accent-bright)]" aria-hidden="true" />
          <p className="max-w-[38ch] text-sm leading-relaxed text-[var(--app-text-2)]">
            Không thể phát trực tiếp file video này trong trình duyệt.
          </p>
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            <span>Mở video gốc</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
