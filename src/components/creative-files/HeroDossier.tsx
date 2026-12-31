import { useCallback, useMemo, type MouseEvent as ReactMouseEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowDown } from 'lucide-react';
import type { SiteProfileData, StillsItem } from '../../types/portfolio';
import { curateHeroStills } from '../../utils/heroCuration';
import { normalizeRoleList } from '../../utils/portfolioLogic';
import { APP_EASE } from '../ui/reveal';
import { TiltedGridHero, type TiltedGridImage } from '../ui/tilted-grid-hero';
import { HeroRoles } from './HeroRoles';

interface HeroDossierProps {
  profile: SiteProfileData;
  stills?: StillsItem[];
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

export function HeroDossier({ profile, stills = [] }: HeroDossierProps) {
  const roles = useMemo(
    () => normalizeRoleList(profile.roles, profile.roleTitle),
    [profile.roles, profile.roleTitle]
  );

  const frames = useMemo<TiltedGridImage[]>(() => {
    const curated = curateHeroStills(stills);
    const mapped = curated.map((item, index) => ({
      src: item.src,
      alt: item.title?.trim() || item.alt?.trim() || `Khung hình ${index + 1}`,
    }));
    if (mapped.length > 0) return mapped;
    const fallback = (profile.heroPosterUrl || '').trim();
    return fallback ? [{ src: fallback, alt: 'Khung hình nổi bật' }] : [];
  }, [stills, profile.heroPosterUrl]);

  const positioning = (profile.positioning || '').trim();
  const heroIntro = (profile.heroIntro || '').trim();
  const shortCopy = (positioning || heroIntro).replace(/\.+$/, '');
  const displayName = formatDisplayName(profile.fullName) || (profile.shortMark || '').trim();

  // Film-slate metadata line: only facts already in the CMS profile.
  const slateItems = [
    (profile.location || '').trim(),
    '16:9 · 9:16',
    (profile.availabilityText || '').trim(),
  ].filter((item) => item.length > 0);

  const handleViewProjects = useCallback((e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const target = document.getElementById('du-an');
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (window.history?.replaceState) window.history.replaceState(null, '', '#du-an');
  }, []);

  return (
    <section
      id="top"
      aria-label="Giới thiệu và khung hình nổi bật"
      className="relative w-full"
    >
      <div className="w-full">
        <TiltedGridHero
          images={frames}
          speed={2.5}
          tileHeight={26}
          aspectRatio={16 / 9}
          gap={6}
          axis={68}
          curve={36}
          fade={12}
          className="hero-horizon film-grain relative isolate h-[94svh] min-h-[640px] max-h-[1000px] w-full [--tgh-axis:66%] sm:h-[100svh] sm:min-h-[680px] sm:[--tgh-axis:68%]"
        >
          {/* Dark top canopy keeps the floating nav and headline crisp above the frames. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[56%] bg-[linear-gradient(180deg,rgba(0,0,0,0.68)_0%,rgba(0,0,0,0.24)_62%,transparent_100%)]"
          />

          {/* Bottom cinematic vignette melts the horizon cleanly into #000000. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.72)_65%,#000000_100%)]"
          />

          {/* Left-aligned credit block, like the opening slate of a film —
              deliberately not the centred template hero. */}
          <div className="relative z-10 flex h-full flex-col pb-6 pt-[calc(92px+var(--safe-top))] sm:pb-7 sm:pt-[calc(112px+var(--safe-top))]">
            <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start px-5 sm:px-8">
              {roles.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.04, ease: APP_EASE }}
                  className="flex items-center gap-3"
                >
                  <span aria-hidden="true" className="h-px w-8 bg-[var(--app-accent)]" />
                  <HeroRoles roles={roles} align="start" />
                </motion.div>
              )}

              <motion.h1
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.1, ease: APP_EASE }}
                className="type-hero mt-3 max-w-[12ch] text-balance uppercase text-white sm:mt-4"
              >
                {displayName || 'Portfolio'}
              </motion.h1>

              {shortCopy && (
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.48, delay: 0.16, ease: APP_EASE }}
                  className="mt-4 max-w-[46ch] text-pretty text-base font-normal leading-[1.55] text-[var(--app-text-2)] sm:mt-5"
                >
                  {shortCopy}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: 0.22, ease: APP_EASE }}
                className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3"
              >
                <a href="#du-an" onClick={handleViewProjects} className="btn-primary !px-6">
                  <span>Xem dự án</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
                {slateItems.length > 0 && (
                  <p className="type-meta flex flex-wrap items-center gap-x-2.5 gap-y-1 font-medium uppercase tracking-[0.14em] text-[var(--app-text-2)] [text-shadow:0_1px_10px_rgba(0,0,0,0.9)]">
                    {slateItems.map((item, index) => (
                      <span key={item} className="inline-flex items-center gap-x-2.5">
                        {index > 0 && <span aria-hidden="true" className="text-[var(--app-accent)]">/</span>}
                        <span>{item}</span>
                      </span>
                    ))}
                  </p>
                )}
              </motion.div>
            </div>
          </div>
        </TiltedGridHero>
      </div>
    </section>
  );
}
