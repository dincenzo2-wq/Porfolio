import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Pause, Play } from 'lucide-react';
import type { SiteProfileData, StillsItem } from '../../types/portfolio';
import { curateHeroStills } from '../../utils/heroCuration';
import { normalizeRoleList } from '../../utils/portfolioLogic';
import { APP_EASE } from '../ui/reveal';
import { HeroRoles } from './HeroRoles';

// Trial hero (branch hero-3d-trial): the whole three.js / react-three-fiber
// chunk is lazy-loaded so the rest of the page pays nothing for the effect
// until the hero actually mounts it.
const InfiniteGallery = lazy(() => import('../ui/3d-gallery-photography'));

interface HeroDossierProps {
  profile: SiteProfileData;
  stills?: StillsItem[];
  onOpenContact?: () => void;
}

/** CMS names are sometimes stored in ALL CAPS; render them as a title, never mutate the source. */
function formatDisplayName(raw?: string): string {
  const value = (raw || '').trim();
  if (!value) return '';
  const letters = value.replace(/[^A-Za-zÀ-ỹ]/g, '');
  const isAllCaps =
    letters.length > 0 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
  if (!isAllCaps) return value;
  return value
    .toLocaleLowerCase('vi-VN')
    .split(/\s+/)
    .map((word) => word.charAt(0).toLocaleUpperCase('vi-VN') + word.slice(1))
    .join(' ');
}

/** Still titles in the CMS are often raw filenames; only use them as alt text when they read like words. */
function stillAlt(item: StillsItem): string {
  const alt = item.alt?.trim();
  if (alt) return alt;
  const title = item.title?.trim() || '';
  return title && !/[_]|\d{6,}/.test(title) ? title : '';
}

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(query.matches);
    onChange();
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);
  return reduced;
}

export function HeroDossier({ profile, stills = [], onOpenContact }: HeroDossierProps) {
  const [motionPaused, setMotionPaused] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  const roles = useMemo(
    () => normalizeRoleList(profile.roles, profile.roleTitle),
    [profile.roles, profile.roleTitle]
  );

  // Real frames from the CMS: curated hero stills first, then any other
  // stills, de-duplicated, capped so texture memory stays bounded.
  const frames = useMemo(() => {
    const seen = new Set<string>();
    const ordered = [...curateHeroStills(stills), ...stills];
    const mapped: { src: string; alt: string }[] = [];
    for (const item of ordered) {
      const src = item.src?.trim();
      if (!src || seen.has(src)) continue;
      seen.add(src);
      mapped.push({ src, alt: stillAlt(item) });
      if (mapped.length >= 12) break;
    }
    if (mapped.length > 0) return mapped;
    const fallback = (profile.heroPosterUrl || '').trim();
    return fallback ? [{ src: fallback, alt: '' }] : [];
  }, [stills, profile.heroPosterUrl]);

  const positioning = (profile.positioning || '').trim();
  const heroIntro = (profile.heroIntro || '').trim();
  const shortCopy = (positioning || heroIntro).replace(/\.+$/, '');
  const displayName = formatDisplayName(profile.fullName) || (profile.shortMark || '').trim();
  const nameParts = displayName.split(/\s+/).filter(Boolean);
  const availability = profile.availabilityText?.trim();
  const location = profile.location?.trim();
  const mainFrame = frames[0];
  const showGallery = !reducedMotion && frames.length > 1;

  const scrollToId = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return false;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (window.history?.replaceState) window.history.replaceState(null, '', `#${id}`);
    return true;
  }, []);

  const handleViewProjects = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (scrollToId('du-an')) e.preventDefault();
    },
    [scrollToId]
  );

  const handleScrollDown = useCallback(
    (e: ReactMouseEvent<HTMLAnchorElement>) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (scrollToId('ho-so')) e.preventDefault();
    },
    [scrollToId]
  );

  const staticBackdrop = mainFrame ? (
    <img
      src={mainFrame.src}
      alt=""
      aria-hidden="true"
      loading="eager"
      decoding="async"
      className="h-full w-full object-cover brightness-[0.45] saturate-[0.85]"
    />
  ) : null;

  return (
    <section id="top" aria-label="Giới thiệu và khung hình nổi bật" className="w-full">
      {/* Dark 3D hero with rounded bottom corners easing into the light page. */}
      <div className="relative min-h-[100svh] overflow-hidden rounded-b-[28px] bg-[#0b0b0c] text-white sm:rounded-b-[36px]">
        {/* Static frame: LCP backdrop, loading fallback, reduced-motion hero. */}
        <div className="absolute inset-0" aria-hidden="true">
          {staticBackdrop}
        </div>

        {showGallery && (
          <Suspense fallback={null}>
            <InfiniteGallery
              images={frames}
              speed={0.95}
              zSpacing={2.6}
              visibleCount={14}
              falloff={{ near: 3.5, far: 30 }}
              paused={motionPaused}
              fallback={staticBackdrop}
              className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
            />
          </Suspense>
        )}

        {/* Scrim keeps the centered headline readable over any frame:
            a soft vignette concentrated behind the middle of the hero,
            plus a light top/bottom falloff for the nav and scroll cue. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,6,0.45)_0%,rgba(5,5,6,0.05)_30%,rgba(5,5,6,0.05)_68%,rgba(5,5,6,0.72)_100%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_66%_52%_at_50%_50%,rgba(5,5,6,0.55)_0%,rgba(5,5,6,0.30)_58%,transparent_80%)]"
        />

        {/* Copy overlay, centered like the reference demo: real DOM text
            for SEO/screen readers; only the interactive elements take
            pointer events so dragging the gallery works everywhere else. */}
        <div className="pointer-events-none relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1240px] flex-col items-center justify-center px-5 pb-[calc(104px+var(--safe-bottom))] pt-[calc(104px+var(--safe-top))] text-center sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: APP_EASE }}
            className="flex max-w-[880px] flex-col items-center"
          >
            {(availability || location) && (
              <p className="type-small inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 font-medium text-white/90 backdrop-blur-md">
                {availability && (
                  <span className="inline-flex items-center gap-2">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
                    {availability}
                  </span>
                )}
                {availability && location && (
                  <span aria-hidden="true" className="text-white/50">
                    ·
                  </span>
                )}
                {location && <span>{location}</span>}
              </p>
            )}

            <h1 className="type-hero mt-6 text-center text-white [font-size:clamp(2.75rem,7.5vw,5.75rem)] [text-shadow:0_2px_24px_rgba(0,0,0,0.45)]">
              {nameParts.length > 1 ? (
                <>
                  {nameParts.slice(0, -1).join(' ')}{' '}
                  <span className="serif-accent">{nameParts[nameParts.length - 1]}</span>
                </>
              ) : (
                displayName || 'Portfolio'
              )}
            </h1>

            {roles.length > 0 && (
              <div className="mt-4 flex justify-center [&_*]:!text-white/85">
                <HeroRoles roles={roles} align="center" />
              </div>
            )}

            {shortCopy && (
              <p className="type-lead mx-auto mt-3 max-w-[54ch] text-center text-white/85 [text-shadow:0_1px_12px_rgba(0,0,0,0.5)]">
                {shortCopy}.
              </p>
            )}

            <div className="pointer-events-auto mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#du-an"
                onClick={handleViewProjects}
                className="type-small inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white bg-white px-5 font-medium text-[#111111] transition-colors hover:bg-[#efede8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <span>Xem dự án</span>
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              {onOpenContact && (
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="type-small inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-white/45 bg-black/25 px-5 font-medium text-white backdrop-blur-md transition-colors hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <span>Gửi brief</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Scroll cue + interaction hint */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10">
          <div className="relative mx-auto flex w-full max-w-[1240px] items-end justify-center px-5 pb-[calc(20px+var(--safe-bottom))] sm:px-8">
            <a
              href="#ho-so"
              onClick={handleScrollDown}
              className="type-meta pointer-events-auto inline-flex min-h-11 items-center gap-2 font-medium text-white/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <ArrowDown
                className="h-4 w-4 animate-bounce motion-reduce:animate-none"
                aria-hidden="true"
              />
              <span>Cuộn xuống</span>
            </a>
            {showGallery && (
              <p className="type-meta absolute bottom-[calc(20px+var(--safe-bottom))] left-8 hidden min-h-11 items-center font-medium text-white/60 lg:inline-flex" aria-hidden="true">
                Kéo ngang hoặc lăn chuột để xem khung hình
              </p>
            )}
          </div>
        </div>

        {/* Pause/play for the gallery motion (WCAG 2.2.2). */}
        {showGallery && (
          <button
            type="button"
            onClick={() => setMotionPaused((value) => !value)}
            aria-pressed={motionPaused}
            aria-label={motionPaused ? 'Phát chuyển động khung hình' : 'Tạm dừng chuyển động khung hình'}
            className="absolute bottom-[calc(72px+var(--safe-bottom))] right-5 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/35 bg-black/35 text-white backdrop-blur-md transition-colors hover:bg-black/55 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:right-8"
          >
            {motionPaused ? (
              <Play className="h-[18px] w-[18px]" aria-hidden="true" />
            ) : (
              <Pause className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </section>
  );
}
