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
      const controls = compact
        ? ['play-large', 'play', 'progress', 'current-time', 'mute', 'fullscreen']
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
        speed: { selected: 1, options: [0.5, 0.75, 1, 1.25, 1.5, 2] },
        tooltips: { controls: true, seek: true },
        resetOnEnd: true,
        keyboard: { focused: true, global: false },
        autoplay,
      });

      playerRef.current = player;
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
