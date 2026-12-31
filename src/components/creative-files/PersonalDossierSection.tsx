import { useState } from 'react';
import { MapPin, Check, Clapperboard, ChevronDown } from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  GearSpecSheetData,
  SiteProfileData,
  SoftwareToolType,
} from '../../types/portfolio';
import { formatRoleSentence, normalizeRoleList } from '../../utils/portfolioLogic';
import { parseToolEntry, renderSoftwareIcon } from '../../utils/softwareIcons';
import { COMPACT_LAYOUT_QUERY, useMediaQuery } from '../../hooks/useMediaQuery';
import { Reveal } from '../ui/reveal';

interface PersonalDossierSectionProps {
  profile: SiteProfileData;
  experience: ExperienceItem[];
  education: EducationItem[];
  gear: GearSpecSheetData;
  tools?: SoftwareToolType[];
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
  if (/davinci/i.test(trimmed)) return 'DaVinci';
  if (/premiere/i.test(trimmed)) return 'Premiere';
  if (/after\s*effects/i.test(trimmed)) return 'After Effects';
  if (/photoshop/i.test(trimmed)) return 'Photoshop';
  if (/illustrator/i.test(trimmed)) return 'Illustrator';
  if (/capcut/i.test(trimmed)) return 'CapCut';
  return trimmed.replace(/^adobe\s+/i, '').split(/\s+/)[0] || trimmed;
}

export function PersonalDossierSection({
  profile,
  experience,
  education,
  gear,
  tools,
  onOpenContact,
}: PersonalDossierSectionProps) {
  const isCompactLayout = useMediaQuery(COMPACT_LAYOUT_QUERY);
  // Mobile profile details: one disclosure open at a time; desktop always shows the full split.
  const [openProfilePanel, setOpenProfilePanel] = useState<string | null>('experience');

  const coreSkillGroups = [
    {
      group: 'Quay phim',
      items: ['Bố cục & vận hành máy quay', 'Gimbal và handheld', 'Setup ánh sáng & thu âm hiện trường', 'Quản lý source đa máy'],
    },
    {
      group: 'Hậu kỳ',
      items: ['Dựng nhịp & kể chuyện thị giác', 'Chỉnh màu DaVinci Resolve', 'Âm thanh, nhạc nền & SFX', 'Xuất bản ngang 16:9 và dọc 9:16'],
    },
  ];

  const normalizedTools = (
    tools && tools.length > 0
      ? tools
      : ['Adobe Premiere Pro', 'DaVinci Resolve Studio', 'CapCut Desktop / Pro']
  )
    .map(parseToolEntry)
    .filter((t) => Boolean(t.name));

  const flatGearItems = [
    ...(gear?.cameraAndLens && gear.cameraAndLens.length > 0
      ? gear.cameraAndLens
      : ['Sony ZV-E1 (4K 10-bit)', 'Ống kính zoom đa dụng']),
    ...(gear?.stabilizer && gear.stabilizer.length > 0 ? gear.stabilizer : ['Gimbal DJI RS 3']),
    ...(gear?.audioAndLight && gear.audioAndLight.length > 0
      ? gear.audioAndLight
      : ['Micro không dây đôi', 'Filter VND / CPL']),
  ].filter(Boolean);

  const rawLocation = (profile.location || '').trim();
  const locationLabel = !rawLocation
    ? 'TP.HCM'
    : /h[ồo]\s*ch[íi]\s*minh/i.test(rawLocation)
      ? 'TP.HCM'
      : rawLocation;

  const metrics = (profile.metrics || [])
    .filter((m) => m?.value?.trim() && m?.label?.trim())
    .slice(0, 4);

  const rolesText =
    normalizeRoleList(profile.roles, profile.roleTitle)
      .map(formatRoleSentence)
      .filter(Boolean)
      .join(' · ') || 'Videographer & Video editor';
  const bioCopy = (profile.bioDetail || profile.positioning || '').trim();
  const displayName = formatDisplayName(profile.fullName || '');

  const handleCtaClick = () => {
    if (onOpenContact) {
      onOpenContact();
      return;
    }
    const target = document.getElementById('lien-he');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  const experienceBody =
    experience.length > 0 ? (
      <ol className="space-y-0 border-l border-[var(--app-border)] pl-5">
        {experience.map((exp, index) => (
          <li key={exp.id} className="relative pb-7 last:pb-0">
            <span
              aria-hidden="true"
              className={`absolute -left-[25px] top-1.5 h-2 w-2 rounded-full ring-4 ring-black ${
                index === 0 ? 'bg-[var(--app-accent)]' : 'bg-white/35'
              }`}
            />
            <div className="type-meta tabular-nums text-[var(--app-text-3)]">{exp.period}</div>
            <div className="type-small mt-1 font-medium text-white">{exp.role}</div>
            {exp.companyOrClients?.trim() && (
              <div className="type-small mt-0.5 text-[var(--app-text-2)]">{exp.companyOrClients}</div>
            )}
            {exp.scope?.trim() && (
              <p className="type-small mt-1.5 max-w-[54ch] leading-relaxed text-[var(--app-text-2)]">
                {exp.scope}
              </p>
            )}
          </li>
        ))}
      </ol>
    ) : (
      <p className="type-small text-[var(--app-text-3)]">Đang cập nhật</p>
    );

  const skillsBody = (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      {coreSkillGroups.map((group) => (
        <div key={group.group}>
          <div className="type-small mb-3 font-medium text-white">{group.group}</div>
          <ul className="space-y-2.5">
            {group.items.map((item) => (
              <li
                key={item}
                className="type-small flex items-start gap-2.5 leading-snug text-[var(--app-text-2)]"
              >
                <Check
                  className="mt-0.5 h-4 w-4 shrink-0 text-[var(--app-text-3)]"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );

  const educationBody =
    education.length > 0 ? (
      <div className="space-y-4">
        {education.map((edu) => (
          <div key={edu.id}>
            <div className="type-small text-balance font-medium leading-snug text-white">
              {edu.degree}
            </div>
            <div className="type-meta tabular-nums mt-1.5 leading-snug text-[var(--app-text-3)]">
              {[edu.institution, edu.period].filter(Boolean).join(' · ')}
            </div>
          </div>
        ))}
      </div>
    ) : (
      <p className="type-small text-[var(--app-text-3)]">Đang cập nhật.</p>
    );

  const gearBody = (
    <ul className="space-y-2.5">
      {flatGearItems.map((item, idx) => (
        <li
          key={`${item}-${idx}`}
          className="type-small flex items-start gap-2.5 leading-snug text-[var(--app-text-2)]"
        >
          <span
            aria-hidden="true"
            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-white/35"
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <section id="ho-so" className="bg-[var(--app-bg)] px-5 py-14 sm:px-8 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-[1200px] space-y-16 sm:space-y-20 lg:space-y-24">
        {/* Portrait / bio split */}
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-5">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[380px] overflow-hidden rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] lg:mx-0">
              {profile.portraitUrl ? (
                <img
                  src={profile.portraitUrl}
                  alt={displayName}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-[42%_18%]"
                />
              ) : (
                <div className="type-title flex h-full w-full items-center justify-center text-[var(--app-text-3)]">
                  QV
                </div>
              )}
            </div>
          </Reveal>

          <Reveal delay={0.08} className="min-w-0 lg:col-span-7">
            <p className="type-small font-medium text-[var(--app-text-2)]">
              {rolesText} · Quay trực tiếp &amp; Remote
            </p>
            <h2 className="type-section mt-3 text-white">{displayName}</h2>

            {bioCopy && (
              <p className="type-lead mt-5 max-w-[54ch] text-[var(--app-text-2)]">{bioCopy}</p>
            )}

            {metrics.length > 0 && (
              <dl
                className={`mt-8 grid gap-x-8 gap-y-5 border-y border-[var(--app-border)] py-6 ${
                  metrics.length === 1
                    ? 'grid-cols-1'
                    : metrics.length === 2
                      ? 'grid-cols-2'
                      : metrics.length === 3
                        ? 'grid-cols-2 sm:grid-cols-3'
                        : 'grid-cols-2 sm:grid-cols-4'
                }`}
              >
                {metrics.map((metric, idx) => (
                  <div key={`${metric.label}-${idx}`}>
                    <dt className="type-meta text-[var(--app-text-3)]">{metric.label}</dt>
                    <dd className="type-subtitle tabular-nums mt-1 text-white">{metric.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button type="button" onClick={handleCtaClick} className="btn-primary">
                <span>Trao đổi dự án</span>
                <Clapperboard className="h-4 w-4" aria-hidden="true" />
              </button>
              <span className="type-small inline-flex items-center gap-1.5 text-[var(--app-text-2)]">
                <MapPin className="h-4 w-4 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                {locationLabel}
              </span>
            </div>
          </Reveal>
        </div>

        {normalizedTools.length > 0 && (
          <div className="relative overflow-hidden py-6 text-center sm:py-10">
            <div className="relative z-10">
              <h3 className="type-subtitle mx-auto max-w-[18ch] text-white">
                Công cụ hậu kỳ
              </h3>
              <p className="type-body mx-auto mt-4 max-w-[50ch] text-[var(--app-text-2)]">
                Từ dựng thô, chỉnh màu, motion graphics đến xuất bản đa nền tảng
              </p>

              <ul
                aria-label="Phần mềm sử dụng"
                className="mx-auto mt-10 flex max-w-[780px] flex-wrap items-start justify-center gap-5 sm:gap-7"
              >
                {normalizedTools.map((tool, idx) => (
                  <li
                    key={`${tool.name}-${idx}`}
                    className="flex w-[84px] flex-col items-center gap-2.5 text-center sm:w-[92px]"
                  >
                    <span className="flex h-16 w-16 items-center justify-center rounded-[18px] border border-[var(--app-border-control)] bg-[var(--app-surface)] sm:h-[72px] sm:w-[72px]">
                      {renderSoftwareIcon(
                        tool.name,
                        'md',
                        '!h-10 !w-10 !rounded-[10px] sm:!h-11 sm:!w-11 sm:!rounded-[12px]',
                        tool.customSvg
                      )}
                    </span>
                    <span className="type-meta font-medium text-[var(--app-text-2)]">
                      {getCompactToolLabel(tool.name)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Beat 3: desktop keeps the open 2-column split; compact screens use one-at-a-time disclosures. */}
        {isCompactLayout ? (
          <div className="border-t border-[var(--app-border)]">
            {[
              { id: 'experience', title: 'Kinh nghiệm', body: experienceBody },
              { id: 'skills', title: 'Kỹ năng', body: skillsBody },
              {
                id: 'credentials',
                title: 'Học vấn & thiết bị',
                body: (
                  <div className="space-y-6">
                    <div>
                      <h4 className="type-small mb-3 font-medium text-white">Học vấn</h4>
                      {educationBody}
                    </div>
                    {flatGearItems.length > 0 && (
                      <div>
                        <h4 className="type-small mb-3 font-medium text-white">Bộ thiết bị quay</h4>
                        {gearBody}
                      </div>
                    )}
                  </div>
                ),
              },
            ].map((panel) => {
              const isOpen = openProfilePanel === panel.id;
              return (
                <div key={panel.id} className="border-b border-[var(--app-border)] last:border-b-0">
                  <h3 className="type-subtitle text-white">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`profile-panel-${panel.id}`}
                      onClick={() => setOpenProfilePanel(isOpen ? null : panel.id)}
                      className="flex min-h-16 w-full cursor-pointer items-center justify-between gap-3 py-4 text-left"
                    >
                      <span className="block">{panel.title}</span>
                      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--app-border)] bg-white/[0.03] text-[var(--app-text-2)]">
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                          aria-hidden="true"
                        />
                      </span>
                    </button>
                  </h3>
                  {isOpen && (
                    <div id={`profile-panel-${panel.id}`} className="pb-6 pt-1">
                      {panel.body}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-12 border-t border-[var(--app-border)] pt-12 lg:grid-cols-12 lg:gap-14 lg:pt-14">
            <div className="lg:col-span-6">
              <h3 className="type-subtitle text-white">Kinh nghiệm</h3>
              <div className={experience.length > 0 ? 'mt-6' : 'mt-4'}>{experienceBody}</div>
            </div>

            <div className="space-y-10 lg:col-span-6">
              <div>
                <h3 className="type-subtitle text-white">Kỹ năng</h3>
                <div className="mt-6">{skillsBody}</div>
              </div>

              <div className="grid grid-cols-1 gap-8 border-t border-[var(--app-border)] pt-8 sm:grid-cols-2">
                <div>
                  <h3 className="type-subtitle text-white">Học vấn</h3>
                  <div className="mt-4">{educationBody}</div>
                </div>

                {flatGearItems.length > 0 && (
                  <div>
                    <h3 className="type-subtitle text-white">Bộ thiết bị quay</h3>
                    <div className="mt-4">{gearBody}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
