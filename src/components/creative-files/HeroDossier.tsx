import { useCallback, useMemo, type MouseEvent as ReactMouseEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import type { SiteProfileData, StillsItem } from '../../types/portfolio';
import { curateHeroStills } from '../../utils/heroCuration';
import { normalizeRoleList } from '../../utils/portfolioLogic';
import { APP_EASE } from '../ui/reveal';
import { HeroRoles } from './HeroRoles';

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

export function HeroDossier({ profile, stills = [], onOpenContact }: HeroDossierProps) {
  const roles = useMemo(
    () => normalizeRoleList(profile.roles, profile.roleTitle),
    [profile.roles, profile.roleTitle]
  );

  const frames = useMemo(() => {
    const curated = curateHeroStills(stills);
    const mapped = curated.map((item) => ({ src: item.src, alt: stillAlt(item) }));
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

  const handleViewProjects = useCallback((e: ReactMouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const target = document.getElementById('du-an');
    if (!target) return;
    e.preventDefault();
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    if (window.history?.replaceState) window.history.replaceState(null, '', '#du-an');
  }, []);

  const [mainFrame, ...sideFrames] = frames;

  return (
    <section id="top" aria-label="Giới thiệu và khung hình nổi bật" className="w-full">
      <div className="mx-auto w-full max-w-[1240px] px-5 pb-16 pt-[calc(128px+var(--safe-top))] sm:px-8 sm:pb-20 sm:pt-[calc(152px+var(--safe-top))] lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: APP_EASE }}
          className="max-w-[820px]"
        >
          {(availability || location) && (
            <p className="type-small inline-flex flex-wrap items-center gap-x-2.5 gap-y-1 rounded-full border border-[var(--app-border)] bg-white px-3.5 py-1.5 font-medium text-[var(--app-text-2)]">
              {availability && (
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" />
                  {availability}
                </span>
              )}
              {availability && location && (
                <span aria-hidden="true" className="text-[var(--app-text-3)]">
                  ·
                </span>
              )}
              {location && <span>{location}</span>}
            </p>
          )}

          <h1 className="type-hero mt-7 text-[#111111]">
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
            <div className="mt-5">
              <HeroRoles roles={roles} align="start" />
            </div>
          )}

          {shortCopy && (
            <p className="type-lead mt-4 max-w-[54ch] text-[var(--app-text-2)]">
              {shortCopy}.
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#du-an" onClick={handleViewProjects} className="btn-primary">
              <span>Xem dự án</span>
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
            {onOpenContact && (
              <button type="button" onClick={onOpenContact} className="btn-secondary">
                <span>Gửi brief</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </motion.div>

        {mainFrame && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.12, ease: APP_EASE }}
            className="mt-14 grid grid-cols-1 gap-4 sm:mt-16 sm:gap-5 lg:grid-cols-12"
          >
            <div className="overflow-hidden rounded-[20px] bg-[#efede8] sm:rounded-[24px] lg:col-span-8">
              <img
                src={mainFrame.src}
                alt={mainFrame.alt}
                loading="eager"
                decoding="async"
                className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100 lg:aspect-auto lg:min-h-[520px]"
              />
            </div>
            {sideFrames.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-4 lg:grid-cols-1">
                {sideFrames.slice(0, 2).map((frame, index) => (
                  <div
                    key={`${frame.src}-${index}`}
                    className="overflow-hidden rounded-[20px] bg-[#efede8] sm:rounded-[24px]"
                  >
                    <img
                      src={frame.src}
                      alt={frame.alt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.02] motion-reduce:transition-none motion-reduce:hover:scale-100 lg:aspect-auto lg:min-h-[250px]"
                    />
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
}
