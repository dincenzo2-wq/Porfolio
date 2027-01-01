import type { ReactNode } from 'react';
import { ArrowUpRight, Clapperboard } from 'lucide-react';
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

/**
 * Bento Editorial profile (inspired by Framer-style bento grids, written
 * from scratch): the whole dossier lives in one asymmetric tile grid —
 * tall portrait, wide statement, then experience / career journey /
 * education / skills / gear tiles. Career journey and education are
 * separate tiles, never merged. No glass, no gradients on tiles, no
 * icon-in-colored-box, no glow.
 */
function Tile({
  label,
  className = '',
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      className={`flex min-w-0 flex-col rounded-[26px] border border-[var(--app-border)] bg-[var(--app-surface)] p-6 transition-shadow duration-300 hover:shadow-[0_18px_44px_rgba(17,17,17,0.07)] motion-reduce:transition-none sm:p-7 ${className}`}
    >
      <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-[var(--app-text-3)]">
        {label}
        <span aria-hidden="true" className="h-px flex-1 bg-[var(--app-border)]" />
      </h3>
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
    </section>
  );
}

export function PersonalDossierSection({
  profile,
  experience,
  education,
  gear,
  tools,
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
  // tiles — never merge them into one timeline.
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

  const behindTheScene = projects.find(
    (project) => /behind/i.test(project.title || '') && project.coverImage?.trim()
  );

  return (
    <section id="ho-so" className="px-5 py-16 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px]">
        {/* Compact section header — no dead space above the grid. */}
        <Reveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3 sm:mb-10">
            <div>
              <p className="text-[11px] font-semibold uppercase leading-none tracking-[0.18em] text-[var(--app-text-3)]">
                Hồ sơ
              </p>
              <h2 className="type-section mt-3 text-[#111111]">
                {rolesText}
                {locationLabel ? (
                  <>
                    {' '}
                    tại <span className="serif-accent">{locationLabel}</span>
                  </>
                ) : null}
              </h2>
            </div>
            {availability && (
              <p className="type-small hidden items-center gap-2 pb-1 font-medium text-[var(--app-text-2)] sm:flex">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#22c55e]" />
                {availability}
              </p>
            )}
          </div>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-12">
            {/* Portrait — tall tile, the red studio backdrop becomes the
                grid's one deliberate color accent. */}
            <figure className="group relative aspect-[4/5] overflow-hidden rounded-[26px] bg-[#efede8] md:aspect-auto md:min-h-[460px] lg:col-span-4 lg:min-h-0">
              {profile.portraitUrl ? (
                <img
                  src={profile.portraitUrl}
                  alt={displayName}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-[50%_8%] transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              ) : (
                <div className="type-title absolute inset-0 flex items-center justify-center text-[var(--app-text-3)]">
                  QV
                </div>
              )}
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 via-black/25 to-transparent px-6 pb-5 pt-16 text-white">
                <p className="text-[15px] font-semibold leading-snug">{displayName}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-snug text-white/85">
                  {availability && (
                    <span className="inline-flex items-center gap-1.5">
                      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
                      {availability}
                    </span>
                  )}
                  {locationLabel && (
                    <span>{locationLabel}</span>
                  )}
                </p>
              </figcaption>
            </figure>

            {/* Statement — wide tile next to the portrait. */}
            <section
              aria-label="Giới thiệu"
              className="flex min-w-0 flex-col justify-center rounded-[26px] border border-[var(--app-border)] bg-[var(--app-surface)] p-6 transition-shadow duration-300 hover:shadow-[0_18px_44px_rgba(17,17,17,0.07)] motion-reduce:transition-none sm:p-8 lg:col-span-8"
            >
              <h3 className="text-[clamp(2.1rem,4.2vw,3.4rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#111111]">
                {nameParts.length > 1 ? (
                  <>
                    {nameParts.slice(0, -1).join(' ')}{' '}
                    <span className="serif-accent">{nameParts[nameParts.length - 1]}</span>
                  </>
                ) : (
                  displayName
                )}
              </h3>
              {positioning && (
                <p className="mt-4 max-w-[36ch] text-[clamp(1.2rem,2vw,1.5rem)] font-medium leading-[1.35] tracking-[-0.015em] text-[#111111]">
                  {positioning}
                </p>
              )}
              {bioCopy && bioCopy !== positioning && (
                <p className="type-body mt-3 max-w-[64ch] text-[var(--app-text-2)]">
                  {bioCopy}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-[var(--app-border)] pt-5">
                {metrics.map((metric, index) => (
                  <div key={`${metric.label}-${index}`}>
                    <p className="type-meta text-[var(--app-text-3)]">{metric.label}</p>
                    <p className="tabular-nums mt-0.5 text-[17px] font-semibold text-[#111111]">
                      {metric.value}
                    </p>
                  </div>
                ))}
                <div className="ml-auto flex flex-wrap items-center gap-x-5 gap-y-2">
                  <button type="button" onClick={handleCtaClick} className="btn-primary">
                    <span>Trao đổi dự án</span>
                    <Clapperboard className="h-4 w-4" aria-hidden="true" />
                  </button>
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
                </div>
              </div>
            </section>

            {/* Experience */}
            {experience.length > 0 && (
              <Tile label="Kinh nghiệm" className="lg:col-span-5">
                <ol className="flex flex-1 flex-col justify-between gap-5">
                  {experience.map((item) => (
                    <li
                      key={item.id}
                      className="grid grid-cols-[78px_minmax(0,1fr)] gap-4 border-b border-[var(--app-border)] pb-5 last:border-b-0 last:pb-0"
                    >
                      <div className="type-meta tabular-nums pt-1 font-medium text-[var(--app-text-3)]">
                        {item.period}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[16px] font-semibold leading-snug text-[#111111]">
                          {item.role}
                          {item.companyOrClients?.trim() && (
                            <span className="block text-[14.5px] font-medium text-[var(--app-text-2)]">
                              {item.companyOrClients}
                            </span>
                          )}
                        </h4>
                        {item.scope?.trim() && (
                          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--app-text-2)]">
                            {item.scope}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Tile>
            )}

            {/* Career journey — its own tile, separate from education. */}
            {careerJourney.length > 0 && (
              <Tile label="Hành trình nghề nghiệp" className="lg:col-span-3">
                <ol className="relative ml-1 flex flex-1 flex-col justify-between border-l border-[var(--app-border-strong)] pl-6">
                  {careerJourney.map((item, index) => (
                    <li key={item.id} className="relative py-2 first:pt-0 last:pb-0">
                      <span
                        aria-hidden="true"
                        className={`absolute -left-[29px] top-[13px] h-2.5 w-2.5 rounded-full ring-4 ring-white first:top-[5px] ${
                          index === careerJourney.length - 1
                            ? 'bg-[#111111]'
                            : 'bg-[#c9c4bb]'
                        }`}
                      />
                      <div className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
                        {item.period}
                      </div>
                      <h4 className="mt-1 text-[15px] font-semibold leading-snug text-[#111111]">
                        {item.title}
                      </h4>
                      {item.subtitle?.trim() && (
                        <p className="mt-0.5 text-[13.5px] leading-snug text-[var(--app-text-2)]">
                          {item.subtitle}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </Tile>
            )}

            {/* Education — separate tile, degrees as prominent lines. */}
            {educationItems.length > 0 && (
              <Tile label="Học vấn" className="lg:col-span-4">
                <ol className="flex flex-1 flex-col gap-6">
                  {educationItems.map((item) => (
                    <li
                      key={item.id}
                      className="border-b border-[var(--app-border)] pb-6 last:border-b-0 last:pb-0"
                    >
                      <div className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
                        {item.period}
                      </div>
                      <h4 className="mt-1.5 text-balance text-[18px] font-semibold leading-snug tracking-[-0.01em] text-[#111111]">
                        {item.degree}
                      </h4>
                      {item.institution?.trim() && (
                        <p className="type-small mt-1 font-medium text-[var(--app-text-2)]">
                          {item.institution}
                        </p>
                      )}
                      {item.description?.trim() && (
                        <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--app-text-2)]">
                          {item.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </Tile>
            )}

            {/* Skills */}
            <Tile label="Kỹ năng" className="lg:col-span-6">
              <div className="grid flex-1 content-center gap-7 sm:grid-cols-2 sm:gap-8">
                {coreSkillGroups.map((group) => (
                  <div key={group.group}>
                    <h4 className="type-small font-semibold text-[#111111]">
                      {group.group}
                    </h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="rounded-full border border-[var(--app-border-control)] bg-[#faf9f6] px-3.5 py-2 text-[13.5px] font-medium leading-snug text-[var(--app-text-2)]"
                        >
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Tile>

            {/* Gear & software, with a real behind-the-scenes frame. */}
            {(gearGroups.length > 0 || normalizedTools.length > 0) && (
              <Tile label="Thiết bị & phần mềm" className="md:col-span-2 lg:col-span-6">
                <div className="flex flex-1 flex-col gap-5 sm:flex-row sm:gap-6">
                {behindTheScene && (
                  <div className="group shrink-0 overflow-hidden rounded-[18px] bg-[#efede8] sm:w-[38%]">
                    <img
                      src={behindTheScene.coverImage.trim()}
                      alt="Hậu trường quay dựng"
                      loading="eager"
                      decoding="async"
                      className="h-36 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:h-full sm:min-h-[220px]"
                    />
                  </div>
                )}
                <div className="flex min-w-0 flex-1 flex-col">
                {gearGroups.length > 0 && (
                  <dl className="space-y-3.5">
                    {gearGroups.map((group) => (
                      <div key={group.label}>
                        <dt className="type-meta font-semibold uppercase tracking-[0.08em] text-[var(--app-text-3)]">
                          {group.label}
                        </dt>
                        <dd className="mt-1 text-[14px] font-medium leading-relaxed text-[#111111]">
                          {group.items.join(' · ')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {normalizedTools.length > 0 && (
                  <ul
                    aria-label="Phần mềm sử dụng"
                    className="mt-auto flex flex-wrap gap-x-5 gap-y-2.5 border-t border-[var(--app-border)] pt-4"
                  >
                    {normalizedTools.map((tool, index) => (
                      <li
                        key={`${tool.name}-${index}`}
                        className="flex items-center gap-2"
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                          {renderSoftwareIcon(
                            tool.name,
                            'sm',
                            '!h-6 !w-6 !rounded-[6px]',
                            tool.customSvg
                          )}
                        </span>
                        <span className="text-[13px] font-medium text-[var(--app-text-2)]">
                          {getCompactToolLabel(tool.name)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
                </div>
                </div>
              </Tile>
            )}
          </div>
        </Reveal>

      </div>
    </section>
  );
}
