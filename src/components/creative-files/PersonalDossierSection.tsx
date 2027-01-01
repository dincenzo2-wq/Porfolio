import type { ReactNode } from 'react';
import { ArrowRight, ArrowUpRight, Clapperboard } from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  GearSpecSheetData,
  PortfolioProject,
  SiteProfileData,
  SoftwareToolType,
  StillsItem,
} from '../../types/portfolio';
import { parseToolEntry } from '../../utils/softwareIcons';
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
 * Bento Editorial profile: portrait + statement on the first row, a slim
 * horizontal career-journey strip under it, then experience / education,
 * skills / gear tiles. Career journey and education are separate CMS
 * collections and separate tiles — never merged. No glass, no gradients
 * on tiles, no icon-in-colored-box, no glow.
 */
const tileClassName =
  'flex min-w-0 flex-col rounded-[22px] border border-black/[0.09] bg-[var(--app-surface)] p-[21px] shadow-[0_1px_2px_rgba(17,17,17,0.04),0_12px_32px_rgba(17,17,17,0.035)] lg:rounded-[24px] lg:p-8';

function TileLabel({ children }: { children: ReactNode }) {
  return (
    <h3 className="flex items-center gap-3 text-[11px] font-semibold uppercase leading-none tracking-[0.14em] text-[var(--app-text-3)]">
      {children}
      <span aria-hidden="true" className="h-px w-6 shrink-0 bg-[var(--app-border-strong)]" />
    </h3>
  );
}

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
    <section aria-label={label} className={`${tileClassName} ${className}`}>
      <TileLabel>{label}</TileLabel>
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
  // Hardcoded skill copy (not CMS): two typographic lists, no pill chips.
  const coreSkillGroups = [
    {
      group: 'Quay phim',
      items: [
        'Quay gimbal DJI RS 3 & handheld',
        'Setup ánh sáng studio và hiện trường',
        'Thu âm hiện trường bằng micro không dây',
        'Quản lý source nhiều máy',
      ],
    },
    {
      group: 'Hậu kỳ',
      items: [
        'Dựng theo nhịp nhạc',
        'Chỉnh màu DaVinci Resolve',
        'Đồng bộ âm thanh, nhạc nền & SFX',
        'Adapt một video sang 16:9 và 9:16',
      ],
    },
  ];

  const normalizedTools = (tools || [])
    .map(parseToolEntry)
    .filter((tool) => Boolean(tool.name));

  const gearGroups = [
    { label: 'Máy quay & ống kính', items: gear?.cameraAndLens || [] },
    { label: 'Chống rung', items: gear?.stabilizer || [] },
    { label: 'Phụ kiện & âm thanh', items: gear?.audioAndLight || [] },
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
        {/* Compact section header — availability lives on the portrait
            caption only, not repeated here. */}
        <Reveal>
          <div className="mb-8 sm:mb-10">
            <p className="text-[11px] font-semibold uppercase leading-none tracking-[0.14em] text-[var(--app-text-3)]">
              Hồ sơ
            </p>
            <h2 className="type-section mt-3 text-[#111111]">
              Quay và dựng, từ brief tới{' '}
              <span className="serif-accent">bản cuối</span>
            </h2>
          </div>
        </Reveal>

        <Reveal>
          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-12 lg:gap-5">
            {/* Portrait — the red studio backdrop is the grid's one
                deliberate color accent. Caption carries availability only;
                the name lives large in the statement tile. */}
            <figure className="group relative aspect-[8/9] overflow-hidden rounded-[22px] bg-[#efede8] md:aspect-auto md:min-h-[460px] lg:col-span-4 lg:min-h-0 lg:rounded-[24px]">
              {profile.portraitUrl ? (
                <img
                  src={profile.portraitUrl}
                  alt={displayName}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover object-[45%_10%] transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                />
              ) : (
                <div className="type-title absolute inset-0 flex items-center justify-center text-[var(--app-text-3)]">
                  QV
                </div>
              )}
              {(availability || locationLabel) && (
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent px-6 pb-5 pt-14 text-white">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13.5px] font-medium leading-snug">
                    {availability && (
                      <span className="inline-flex items-center gap-1.5">
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
                        {availability}
                      </span>
                    )}
                    {availability && locationLabel && (
                      <span aria-hidden="true" className="text-white/70">·</span>
                    )}
                    {locationLabel && <span>{locationLabel}</span>}
                  </p>
                </figcaption>
              )}
            </figure>

            {/* Statement — wide tile next to the portrait, name as the
                visual anchor, CTA row pinned to the bottom. */}
            <section
              aria-label="Giới thiệu"
              className={`${tileClassName} sm:p-10 lg:col-span-8`}
            >
              <h3 className="text-[clamp(2.5rem,4vw,3.25rem)] font-medium leading-[1.08] tracking-[-0.02em] text-[#111111]">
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
                <p className="mt-4 max-w-[34ch] text-[clamp(1.25rem,2vw,1.625rem)] font-medium leading-[1.3] tracking-[-0.015em] text-[#111111]">
                  {positioning}
                </p>
              )}
              {bioCopy && bioCopy !== positioning && (
                <p className="mb-6 mt-3 max-w-[58ch] text-[15.5px] leading-[1.65] text-[var(--app-text-2)]">
                  {bioCopy}
                </p>
              )}

              <div className="mt-auto flex flex-col gap-4 border-t border-[var(--app-border)] pt-5 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-x-8 sm:gap-y-0">
                <p className="pt-1 text-[13.5px] font-medium leading-snug text-[var(--app-text-2)] sm:pt-0">
                  {locationLabel || 'TP.HCM'} · Nhận dựng từ xa · Bàn giao 16:9 / 9:16
                </p>
                <button
                  type="button"
                  onClick={handleCtaClick}
                  className="btn-primary w-full justify-center sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-auto"
                >
                  <span>Gửi brief dự án</span>
                  <Clapperboard className="h-4 w-4" aria-hidden="true" />
                </button>
                {contactLinks.length > 0 && (
                  <div className="grid grid-cols-3 sm:col-start-1 sm:row-start-2 sm:flex sm:items-center sm:gap-6">
                    {contactLinks.map((link) => (
                      <a
                        key={link.label}
                        href={link.href}
                        {...(link.external
                          ? { target: '_blank', rel: 'noreferrer' }
                          : {})}
                        className="inline-flex min-h-11 items-center justify-center gap-1 text-[14px] font-medium text-[var(--app-text-2)] transition-colors hover:text-[#111111] sm:justify-start"
                      >
                        {link.label}
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {/* Career journey — slim horizontal strip, oldest to newest,
                its own tile separate from education. */}
            {careerJourney.length > 0 && (
              <section
                aria-label="Hành trình nghề nghiệp"
                className={`${tileClassName} md:col-span-2 lg:col-span-12 lg:px-8 lg:py-6`}
              >
                <div className="grid gap-5 lg:grid-cols-12 lg:gap-8">
                  <div className="lg:col-span-3">
                    <TileLabel>Hành trình nghề nghiệp</TileLabel>
                    <p className="mt-3 max-w-[30ch] text-[15px] font-medium leading-snug text-[var(--app-text-2)]">
                      Từ quay dựng trọn gói ở phòng khám tới dựng chuyên sâu cho studio cưới.
                    </p>
                  </div>
                  <ol className="relative grid gap-4 self-center sm:grid-cols-3 sm:gap-6 lg:col-span-9">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-1 left-[5px] top-1 w-px bg-[var(--app-border-strong)] sm:hidden"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-[calc(33.333%-16px)] top-[5px] hidden h-px bg-[var(--app-border-strong)] sm:block"
                    />
                    {careerJourney.map((item, index) => (
                      <li key={item.id} className="relative pl-6 sm:pl-0 sm:pt-6">
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 top-[5px] h-2.5 w-2.5 rounded-full ring-4 ring-white sm:top-0 ${
                            index === careerJourney.length - 1
                              ? 'bg-[#111111]'
                              : 'bg-[#c9c4bb]'
                          }`}
                        />
                        <div className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
                          {item.period}
                        </div>
                        <h4 className="mt-1 text-[15.5px] font-semibold leading-snug text-[#111111]">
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
                </div>
              </section>
            )}

            {/* Experience */}
            {experience.length > 0 && (
              <Tile label="Kinh nghiệm" className="lg:col-span-7">
                <ol className="flex flex-1 flex-col justify-between gap-5">
                  {experience.map((item) => (
                    <li
                      key={item.id}
                      className="grid gap-1 border-b border-[var(--app-border)] pb-5 last:border-b-0 last:pb-0 lg:grid-cols-[84px_minmax(0,1fr)] lg:gap-4"
                    >
                      <div className="type-meta tabular-nums font-medium text-[var(--app-text-3)] lg:pt-1.5">
                        {item.period}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-[17px] font-semibold leading-snug text-[#111111]">
                          {item.role}
                          {item.companyOrClients?.trim() && (
                            <span className="block text-[14.5px] font-medium text-[var(--app-text-2)]">
                              {item.companyOrClients}
                            </span>
                          )}
                        </h4>
                        {item.scope?.trim() && (
                          <p className="mt-1.5 text-[14px] leading-[1.6] text-[var(--app-text-2)]">
                            {item.scope}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </Tile>
            )}

            {/* Education — separate tile, never merged with the journey. */}
            {educationItems.length > 0 && (
              <Tile label="Học vấn" className="lg:col-span-5">
                <ol className="flex flex-1 flex-col justify-between gap-6">
                  {educationItems.map((item) => (
                    <li
                      key={item.id}
                      className="border-b border-[var(--app-border)] pb-6 last:border-b-0 last:pb-0"
                    >
                      <div className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
                        {item.period}
                      </div>
                      <h4 className="mt-1.5 text-balance text-[17px] font-semibold leading-snug tracking-[-0.01em] text-[#111111]">
                        {item.degree}
                      </h4>
                      {item.institution?.trim() && (
                        <p className="mt-1 text-[14px] font-medium text-[var(--app-text-2)]">
                          {item.institution}
                        </p>
                      )}
                      {item.description?.trim() && (
                        <p className="mt-2 text-[14px] leading-[1.6] text-[var(--app-text-2)]">
                          {item.description}
                        </p>
                      )}
                    </li>
                  ))}
                </ol>
              </Tile>
            )}

            {/* Skills — typographic lists, no pill chips. */}
            <Tile label="Kỹ năng" className="md:col-span-2 lg:col-span-6">
              <div className="grid flex-1 content-center gap-7 sm:grid-cols-2 sm:gap-8">
                {coreSkillGroups.map((group) => (
                  <div key={group.group}>
                    <h4 className="text-[14.5px] font-semibold text-[#111111]">
                      {group.group}
                    </h4>
                    <ul className="mt-2">
                      {group.items.map((item) => (
                        <li
                          key={item}
                          className="flex items-baseline gap-2.5 border-b border-[var(--app-border)] py-2.5 text-[14.5px] font-medium leading-snug text-[var(--app-text-2)] last:border-b-0"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1 w-1 shrink-0 -translate-y-[3px] rounded-full bg-[#c9c4bb]"
                          />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Tile>

            {/* Gear & software, with a real behind-the-scenes frame.
                Software is a plain text line in CMS order — no colored
                brand icons. */}
            {(gearGroups.length > 0 || normalizedTools.length > 0) && (
              <Tile label="Thiết bị & phần mềm" className="md:col-span-2 lg:col-span-6">
                <div className="flex flex-1 flex-col gap-5 sm:flex-row sm:gap-6">
                  {behindTheScene && (
                    <div className="group shrink-0 overflow-hidden rounded-[16px] bg-[#efede8] sm:w-[30%]">
                      <img
                        src={behindTheScene.coverImage.trim()}
                        alt="Hậu trường quay dựng"
                        loading="eager"
                        decoding="async"
                        className="h-28 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:h-full sm:min-h-[220px]"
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
                      <p
                        aria-label="Phần mềm sử dụng"
                        className="mt-auto border-t border-[var(--app-border)] pt-4 text-[13.5px] font-medium leading-relaxed text-[var(--app-text-2)]"
                      >
                        {normalizedTools
                          .map((tool) => getCompactToolLabel(tool.name))
                          .join(' · ')}
                      </p>
                    )}
                  </div>
                </div>
              </Tile>
            )}
          </div>
        </Reveal>

        {/* Closing CTA under the grid — same brief form as the main CTA. */}
        <Reveal>
          <div className="mt-8 flex justify-center border-t border-[var(--app-border)] pt-7 sm:mt-10">
            <button
              type="button"
              onClick={handleCtaClick}
              className="group inline-flex min-h-11 items-center gap-2 text-center text-[17px] font-medium tracking-[-0.01em] text-[#111111]"
            >
              Có dự án cần quay hoặc dựng? Gửi brief
              <ArrowRight
                className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
                aria-hidden="true"
              />
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
