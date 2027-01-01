import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUpRight, Clapperboard, MapPin } from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  GearSpecSheetData,
  PortfolioProject,
  SiteProfileData,
  SoftwareToolType,
  StillsItem,
} from '../../types/portfolio';
import { formatRoleSentence, normalizeRoleList } from '../../utils/portfolioLogic';
import { parseToolEntry, renderSoftwareIcon } from '../../utils/softwareIcons';
import { Reveal } from '../ui/reveal';

interface PersonalDossierSectionProps {
  profile: SiteProfileData;
  experience: ExperienceItem[];
  education: EducationItem[];
  gear: GearSpecSheetData;
  tools?: SoftwareToolType[];
  stills?: StillsItem[];
  projects?: PortfolioProject[];
  onOpenContact?: () => void;
}

function formatDisplayName(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return 'Trần Quốc Vinh';
  if (trimmed === trimmed.toLocaleUpperCase('vi-VN')) {
    return trimmed
      .toLocaleLowerCase('vi-VN')
      .split(/\s+/)
      .map((word) => word.charAt(0).toLocaleUpperCase('vi-VN') + word.slice(1))
      .join(' ');
  }
  return trimmed;
}

function getCompactToolLabel(rawName: string): string {
  const trimmed = rawName.trim();
  if (/davinci/i.test(trimmed)) return 'DaVinci Resolve';
  if (/premiere/i.test(trimmed)) return 'Premiere Pro';
  if (/after\s*effects/i.test(trimmed)) return 'After Effects';
  if (/photoshop/i.test(trimmed)) return 'Photoshop';
  if (/illustrator/i.test(trimmed)) return 'Illustrator';
  if (/capcut/i.test(trimmed)) return 'CapCut';
  return trimmed.replace(/^adobe\s+/i, '') || trimmed;
}

function startYear(period?: string): number {
  const match = (period || '').match(/\d{4}/);
  return match ? Number(match[0]) : 0;
}

interface ChapterImage {
  src: string;
  alt: string;
}

function Chapter({
  index,
  label,
  active,
  image,
  imageNote,
  registerRef,
  children,
}: {
  index: string;
  label: string;
  active: boolean;
  image?: ChapterImage;
  imageNote?: ReactNode;
  registerRef: (el: HTMLElement | null) => void;
  children: ReactNode;
}) {
  return (
    <Reveal>
      <section
        ref={registerRef}
        aria-label={label}
        data-profile-chapter={label}
        className={`transition-opacity duration-500 motion-reduce:transition-none ${
          active ? 'lg:opacity-100' : 'lg:opacity-60'
        }`}
      >
        {/* Mobile: each chapter carries its own frame, no sticky panel
            competing with the reading column. */}
        {image?.src && (
          <div className="relative mb-7 aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#efede8] lg:hidden">
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover ${
                label === 'Giới thiệu' ? 'object-[50%_16%]' : ''
              }`}
            />
            {imageNote}
          </div>
        )}
        <div className="flex items-center gap-4">
          <span className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
            {index}
          </span>
          <h3 className="text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-[#111111]">
            {label}
          </h3>
          <span aria-hidden="true" className="h-px flex-1 bg-[var(--app-border-strong)]" />
        </div>
        <div className="mt-7 sm:mt-8">{children}</div>
      </section>
    </Reveal>
  );
}

export function PersonalDossierSection({
  profile,
  experience,
  education,
  gear,
  tools,
  stills = [],
  projects = [],
  onOpenContact,
}: PersonalDossierSectionProps) {
  // Existing profile copy: these skill groups already lived in the profile
  // section; keep them verbatim rather than inventing a new skill list.
  const coreSkillGroups = [
    {
      group: 'Quay phim',
      items: [
        'Bố cục & vận hành máy quay',
        'Gimbal và handheld',
        'Setup ánh sáng & thu âm hiện trường',
        'Quản lý source đa máy',
      ],
    },
    {
      group: 'Hậu kỳ',
      items: [
        'Dựng nhịp & kể chuyện thị giác',
        'Chỉnh màu DaVinci Resolve',
        'Âm thanh, nhạc nền & SFX',
        'Xuất bản ngang 16:9 và dọc 9:16',
      ],
    },
  ];

  const normalizedTools = (tools || [])
    .map(parseToolEntry)
    .filter((tool) => Boolean(tool.name));

  const gearGroups = [
    { label: 'Máy quay & ống kính', items: gear?.cameraAndLens || [] },
    { label: 'Chống rung', items: gear?.stabilizer || [] },
    { label: 'Âm thanh & ánh sáng', items: gear?.audioAndLight || [] },
  ]
    .map((group) => ({
      ...group,
      items: group.items.map((item) => item.trim()).filter(Boolean),
    }))
    .filter((group) => group.items.length > 0);

  const mainGear = gearGroups[0]?.items[0];
  const rawLocation = (profile.location || '').trim();
  const locationLabel = !rawLocation
    ? ''
    : /h[ồo]\s*ch[íi]\s*minh/i.test(rawLocation)
      ? 'TP.HCM'
      : rawLocation;
  const availability = profile.availabilityText?.trim();

  const metrics = (profile.metrics || [])
    .filter((metric) => metric?.value?.trim() && metric?.label?.trim())
    .slice(0, 4);

  const rolesText =
    normalizeRoleList(profile.roles, profile.roleTitle)
      .map(formatRoleSentence)
      .filter(Boolean)
      .join(' · ') || 'Videographer & Video editor';
  const positioning = (profile.positioning || '').trim();
  const bioCopy = (profile.bioDetail || '').trim();
  const displayName = formatDisplayName(profile.fullName || '');
  const nameParts = displayName.split(/\s+/).filter(Boolean);

  // Career journey and education are separate CMS collections and separate
  // chapters — never merge them into one timeline.
  const careerJourney = experience
    .map((item) => ({
      id: `experience-${item.id}`,
      period: item.period,
      title: item.role,
      subtitle: item.companyOrClients,
      sortYear: startYear(item.period),
    }))
    .filter((item) => item.title?.trim() || item.period?.trim())
    .sort((a, b) => a.sortYear - b.sortYear);

  const educationItems = education
    .filter((item) => item.degree?.trim() || item.period?.trim())
    .slice()
    .sort((a, b) => startYear(a.period) - startYear(b.period));

  const zaloRaw = (profile.zalo || profile.phone || '').trim();
  const zaloDigits = zaloRaw.replace(/\D/g, '');
  const telegram = profile.telegram?.trim();
  const contactLinks = [
    profile.email?.trim()
      ? {
          label: 'Email',
          href: `mailto:${profile.email.replace(/\s+/g, '')}`,
          external: false,
        }
      : null,
    zaloDigits.length >= 8
      ? { label: 'Zalo', href: `https://zalo.me/${zaloDigits}`, external: true }
      : null,
    telegram
      ? {
          label: 'Telegram',
          href: `https://t.me/${telegram.replace(/^@/, '')}`,
          external: true,
        }
      : null,
  ].filter(
    (link): link is { label: string; href: string; external: boolean } => link !== null
  );

  const handleCtaClick = () => {
    if (onOpenContact) {
      onOpenContact();
      return;
    }
    document
      .getElementById('lien-he')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // Sticky scroll reveal (inspired by the pattern on 21st.dev, written
  // from scratch): the pinned frame on the left crossfades to each
  // chapter's own real CMS image as that chapter reaches the reading
  // zone. Career journey and education stay separate chapters with
  // separate frames.
  const stillFrames = Array.from(
    new Map(
      stills
        .filter((still) => still?.src?.trim() && still.src.trim() !== profile.portraitUrl)
        .map((still) => [still.src.trim(), still])
    ).values()
  );
  const frameAt = (i: number, label: string): ChapterImage | undefined => {
    const still = stillFrames[i] || stillFrames[stillFrames.length - 1];
    return still ? { src: still.src.trim(), alt: `Khung hình dự án — ${label}` } : undefined;
  };
  const behindTheScene = projects.find(
    (project) => /behind/i.test(project.title || '') && project.coverImage?.trim()
  );
  const chapterImages: Record<string, ChapterImage | undefined> = {
    intro: profile.portraitUrl
      ? { src: profile.portraitUrl, alt: displayName }
      : frameAt(0, 'Giới thiệu'),
    experience: frameAt(0, 'Kinh nghiệm'),
    journey: frameAt(2, 'Hành trình nghề nghiệp') || frameAt(1, 'Hành trình nghề nghiệp'),
    education: profile.heroPosterUrl?.trim()
      ? { src: profile.heroPosterUrl.trim(), alt: 'Khung hình dự án — Học vấn' }
      : frameAt(3, 'Học vấn'),
    skills: frameAt(4, 'Kỹ năng') || frameAt(1, 'Kỹ năng'),
    gear: behindTheScene
      ? { src: behindTheScene.coverImage.trim(), alt: 'Hậu trường quay dựng' }
      : frameAt(5, 'Thiết bị & phần mềm') || frameAt(6, 'Thiết bị & phần mềm'),
  };

  const chapterMeta: { key: string; label: string }[] = [
    { key: 'intro', label: 'Giới thiệu' },
    ...(experience.length > 0 ? [{ key: 'experience', label: 'Kinh nghiệm' }] : []),
    ...(careerJourney.length > 0
      ? [{ key: 'journey', label: 'Hành trình nghề nghiệp' }]
      : []),
    ...(educationItems.length > 0 ? [{ key: 'education', label: 'Học vấn' }] : []),
    { key: 'skills', label: 'Kỹ năng' },
    ...(gearGroups.length > 0 || normalizedTools.length > 0
      ? [{ key: 'gear', label: 'Thiết bị & phần mềm' }]
      : []),
  ];
  const chapterOrder = new Map(chapterMeta.map((chapter, i) => [chapter.key, i]));

  const [activeChapter, setActiveChapter] = useState(0);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const readingLine = window.innerHeight * 0.45;
      let next = 0;
      chapterRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= readingLine) next = i;
      });
      setActiveChapter((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [chapterMeta.length]);

  const activeMeta = chapterMeta[activeChapter] || chapterMeta[0];
  const chapterProps = (key: string) => {
    const order = chapterOrder.get(key) ?? 0;
    return {
      active: order === activeChapter,
      image: chapterImages[key],
      registerRef: (el: HTMLElement | null) => {
        chapterRefs.current[order] = el;
      },
    };
  };

  let chapterIndex = 0;
  const nextChapter = () => String(++chapterIndex).padStart(2, '0');

  return (
    <section id="ho-so" className="px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
      <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:gap-16 xl:gap-20">
        {/* Sticky scroll-reveal frame (desktop): crossfades to the
            active chapter's real CMS image while chapters scroll by.
            On mobile each chapter carries its own frame instead. */}
        <div className="hidden min-w-0 lg:sticky lg:top-28 lg:block">
          <Reveal>
            <figure>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[28px] bg-[#efede8]">
                {chapterMeta.map((chapter, i) => {
                  const image = chapterImages[chapter.key];
                  if (!image?.src) return null;
                  const isActive = i === activeChapter;
                  return (
                    <img
                      key={chapter.key}
                      src={image.src}
                      alt={isActive ? image.alt : ''}
                      aria-hidden={!isActive}
                      loading={i === 0 ? 'eager' : 'lazy'}
                      decoding="async"
                      data-chapter-frame={chapter.key}
                      className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-[650ms] ease-out motion-reduce:transition-none ${
                        chapter.key === 'intro' ? 'object-[42%_18%]' : ''
                      } ${isActive ? 'scale-100 opacity-100' : 'scale-[1.04] opacity-0'}`}
                    />
                  );
                })}
                {!chapterImages.intro?.src && (
                  <div className="type-title flex h-full w-full items-center justify-center text-[var(--app-text-3)]">
                    QV
                  </div>
                )}

                {(availability || locationLabel || mainGear) && (
                  <figcaption
                    className={`absolute bottom-5 left-5 max-w-[calc(100%-2.5rem)] rounded-2xl border border-white/50 bg-white/88 px-4 py-3 shadow-[0_16px_40px_rgba(17,17,17,0.14)] backdrop-blur-md transition-opacity duration-500 motion-reduce:transition-none ${
                      activeMeta?.key === 'intro' ? 'opacity-100' : 'pointer-events-none opacity-0'
                    }`}
                  >
                    {availability && (
                      <span className="type-small flex items-center gap-2 font-medium text-[#111111]">
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 shrink-0 rounded-full bg-[#22c55e]"
                        />
                        {availability}
                      </span>
                    )}
                    {(locationLabel || mainGear) && (
                      <span className="type-meta mt-1 block text-[var(--app-text-2)]">
                        {[locationLabel, mainGear].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </figcaption>
                )}
              </div>

              {/* Quiet chapter indicator: where the reader currently is. */}
              <div className="mt-5" aria-hidden="true">
                <div className="flex gap-1.5">
                  {chapterMeta.map((chapter, i) => (
                    <span
                      key={chapter.key}
                      className={`h-[3px] flex-1 rounded-full transition-colors duration-500 motion-reduce:transition-none ${
                        i <= activeChapter ? 'bg-[#111111]' : 'bg-[#ddd8cf]'
                      }`}
                    />
                  ))}
                </div>
                <p className="type-meta tabular-nums mt-3 text-[var(--app-text-3)]">
                  {String(activeChapter + 1).padStart(2, '0')} /{' '}
                  {String(chapterMeta.length).padStart(2, '0')} — {activeMeta?.label}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                <p className="type-small font-medium text-[#111111]">{displayName}</p>
                <p className="type-meta text-[var(--app-text-3)]">{rolesText}</p>
              </div>
            </figure>
          </Reveal>

          {contactLinks.length > 0 && (
            <nav
              aria-label="Liên hệ nhanh"
              className="mt-3 flex flex-wrap gap-x-5 border-t border-[var(--app-border)]"
            >
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.external
                    ? { target: '_blank', rel: 'noreferrer' }
                    : {})}
                  className="type-small inline-flex min-h-11 items-center gap-1 font-medium text-[var(--app-text-2)] transition-colors hover:text-[#111111]"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>

        {/* Right column: every existing profile chapter, in reading order. */}
        <div className="min-w-0 space-y-16 sm:space-y-20">
          <Chapter
            index={nextChapter()}
            label="Giới thiệu"
            {...chapterProps('intro')}
            imageNote={
              availability || locationLabel || mainGear ? (
                <span className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] rounded-2xl border border-white/50 bg-white/88 px-3.5 py-2.5 shadow-[0_16px_40px_rgba(17,17,17,0.14)] backdrop-blur-md">
                  {availability && (
                    <span className="type-small flex items-center gap-2 font-medium text-[#111111]">
                      <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[#22c55e]" />
                      {availability}
                    </span>
                  )}
                  {(locationLabel || mainGear) && (
                    <span className="type-meta mt-0.5 block text-[var(--app-text-2)]">
                      {[locationLabel, mainGear].filter(Boolean).join(' · ')}
                    </span>
                  )}
                </span>
              ) : undefined
            }
          >
            <p className="type-small font-medium text-[var(--app-text-2)]">
              {rolesText}
              {locationLabel ? ` · ${locationLabel}` : ''}
            </p>
            <h2 className="type-section mt-3 text-[#111111]">
              {nameParts.length > 1 ? (
                <>
                  {nameParts.slice(0, -1).join(' ')}{' '}
                  <span className="serif-accent">{nameParts[nameParts.length - 1]}</span>
                </>
              ) : (
                displayName
              )}
            </h2>

            {positioning && (
              <p className="type-lead mt-6 max-w-[34ch] text-[clamp(1.35rem,2.4vw,1.75rem)] font-medium leading-[1.35] tracking-[-0.02em] text-[#111111]">
                {positioning}
              </p>
            )}
            {bioCopy && bioCopy !== positioning && (
              <p className="type-body mt-5 max-w-[62ch] text-[var(--app-text-2)]">
                {bioCopy}
              </p>
            )}

            {metrics.length > 0 && (
              <dl
                className={`mt-9 grid gap-x-8 gap-y-5 border-y border-[var(--app-border)] py-6 ${
                  metrics.length === 1
                    ? 'grid-cols-1'
                    : metrics.length === 2
                      ? 'grid-cols-2'
                      : metrics.length === 3
                        ? 'grid-cols-2 sm:grid-cols-3'
                        : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {metrics.map((metric, index) => (
                  <div key={`${metric.label}-${index}`}>
                    <dt className="type-meta text-[var(--app-text-3)]">{metric.label}</dt>
                    <dd className="type-subtitle tabular-nums mt-1 text-[#111111]">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="button" onClick={handleCtaClick} className="btn-primary">
                <span>Trao đổi dự án</span>
                <Clapperboard className="h-4 w-4" aria-hidden="true" />
              </button>
              {locationLabel && (
                <span className="type-small inline-flex min-h-11 items-center gap-1.5 text-[var(--app-text-2)]">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-[var(--app-text-3)]"
                    aria-hidden="true"
                  />
                  {locationLabel}
                </span>
              )}
            </div>
          </Chapter>

          {experience.length > 0 && (
            <Chapter index={nextChapter()} label="Kinh nghiệm" {...chapterProps('experience')}>
              <ol>
                {experience.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-2 border-b border-[var(--app-border)] py-6 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-8"
                  >
                    <div className="type-meta tabular-nums pt-0.5 font-medium text-[var(--app-text-3)]">
                      {item.period}
                    </div>
                    <div className="min-w-0">
                      <h4 className="type-subtitle text-[#111111]">{item.role}</h4>
                      {item.companyOrClients?.trim() && (
                        <p className="type-small mt-1 font-medium text-[var(--app-text-2)]">
                          {item.companyOrClients}
                        </p>
                      )}
                      {item.scope?.trim() && (
                        <p className="type-small mt-2.5 max-w-[58ch] leading-relaxed text-[var(--app-text-2)]">
                          {item.scope}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Chapter>
          )}

          {careerJourney.length > 0 && (
            <Chapter index={nextChapter()} label="Hành trình nghề nghiệp" {...chapterProps('journey')}>
              <ol className="relative ml-1 border-l border-[var(--app-border-strong)] pl-7 sm:ml-2 sm:pl-9">
                {careerJourney.map((item, index) => (
                  <li key={item.id} className="relative pb-8 last:pb-0">
                    <span
                      aria-hidden="true"
                      className={`absolute -left-[33px] top-1.5 h-2.5 w-2.5 rounded-full ring-4 ring-[#f7f6f3] sm:-left-[41px] ${
                        index === careerJourney.length - 1
                          ? 'bg-[#111111]'
                          : 'bg-[#c9c4bb]'
                      }`}
                    />
                    <div className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
                      {item.period}
                    </div>
                    <h4 className="type-small mt-1.5 text-balance font-semibold leading-snug text-[#111111]">
                      {item.title}
                    </h4>
                    {item.subtitle?.trim() && (
                      <p className="type-small mt-1 text-[var(--app-text-2)]">
                        {item.subtitle}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </Chapter>
          )}

          {educationItems.length > 0 && (
            <Chapter index={nextChapter()} label="Học vấn" {...chapterProps('education')}>
              <ol>
                {educationItems.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-2 border-b border-[var(--app-border)] py-6 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-8"
                  >
                    <div className="type-meta tabular-nums pt-0.5 font-medium text-[var(--app-text-3)]">
                      {item.period}
                    </div>
                    <div className="min-w-0">
                      <h4 className="type-subtitle text-balance text-[#111111]">
                        {item.degree}
                      </h4>
                      {item.institution?.trim() && (
                        <p className="type-small mt-1 font-medium text-[var(--app-text-2)]">
                          {item.institution}
                        </p>
                      )}
                      {item.description?.trim() && (
                        <p className="type-small mt-2.5 max-w-[58ch] leading-relaxed text-[var(--app-text-2)]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Chapter>
          )}

          <Chapter index={nextChapter()} label="Kỹ năng" {...chapterProps('skills')}>
            <div>
              {coreSkillGroups.map((group) => (
                <div
                  key={group.group}
                  className="grid gap-3 border-b border-[var(--app-border)] py-6 first:pt-0 last:border-b-0 last:pb-0 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-8"
                >
                  <h4 className="type-small font-semibold text-[#111111]">{group.group}</h4>
                  <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="type-small flex items-start gap-2.5 leading-snug text-[var(--app-text-2)]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-[#a8a29e]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Chapter>

          {(gearGroups.length > 0 || normalizedTools.length > 0) && (
            <Chapter index={nextChapter()} label="Thiết bị & phần mềm" {...chapterProps('gear')}>
              {gearGroups.length > 0 && (
                <dl>
                  {gearGroups.map((group) => (
                    <div
                      key={group.label}
                      className="grid gap-2 border-b border-[var(--app-border)] py-5 first:pt-0 last:border-b-0 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-8"
                    >
                      <dt className="type-small font-semibold text-[#111111]">
                        {group.label}
                      </dt>
                      <dd className="type-small leading-relaxed text-[var(--app-text-2)]">
                        {group.items.join(' · ')}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}

              {normalizedTools.length > 0 && (
                <div className={gearGroups.length > 0 ? 'mt-9' : ''}>
                  <h4 className="type-small font-semibold text-[#111111]">
                    Công cụ hậu kỳ
                  </h4>
                  <p className="type-small mt-2 max-w-[54ch] leading-relaxed text-[var(--app-text-2)]">
                    Từ dựng thô, chỉnh màu, motion graphics đến xuất bản đa nền tảng.
                  </p>
                  <ul
                    aria-label="Phần mềm sử dụng"
                    className="mt-5 flex flex-wrap gap-x-6 gap-y-3"
                  >
                    {normalizedTools.map((tool, index) => (
                      <li
                        key={`${tool.name}-${index}`}
                        className="flex min-h-11 items-center gap-2.5"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center">
                          {renderSoftwareIcon(
                            tool.name,
                            'sm',
                            '!h-8 !w-8 !rounded-[8px]',
                            tool.customSvg
                          )}
                        </span>
                        <span className="type-small font-medium text-[var(--app-text-2)]">
                          {getCompactToolLabel(tool.name)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Chapter>
          )}

          {contactLinks.length > 0 && (
            <nav
              aria-label="Liên hệ nhanh"
              className="flex flex-wrap gap-x-5 border-t border-[var(--app-border)] lg:hidden"
            >
              {contactLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  {...(link.external
                    ? { target: '_blank', rel: 'noreferrer' }
                    : {})}
                  className="type-small inline-flex min-h-11 items-center gap-1 font-medium text-[var(--app-text-2)] transition-colors hover:text-[#111111]"
                >
                  {link.label}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ))}
            </nav>
          )}
        </div>
      </div>
    </section>
  );
}
