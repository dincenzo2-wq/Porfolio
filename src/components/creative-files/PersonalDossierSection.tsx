import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Briefcase, GraduationCap, Check, Compass, Move, Mic, Wrench } from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  GearSpecSheetData,
  SiteProfileData,
  SoftwareToolType,
} from '../../types/portfolio';
import { parseToolEntry, renderSoftwareIcon } from '../../utils/softwareIcons';
import {
  GridSlot,
  PaperClip,
  SectionFileHeader,
  SparkleMark,
  StickerSurface,
} from './TactileProps';

interface PersonalDossierSectionProps {
  profile: SiteProfileData;
  experience: ExperienceItem[];
  education: EducationItem[];
  gear: GearSpecSheetData;
  tools?: SoftwareToolType[];
}

type DossierTab = 'bio' | 'experience' | 'gear';

function getShortSoftwareDisplayName(rawName: string): string {
  const trimmed = rawName.trim();
  if (!trimmed) return '';
  if (/^davinci\s+resolve\s+studio$/i.test(trimmed)) return 'DaVinci Resolve';
  if (/^capcut\s+desktop\s*\/\s*pro$/i.test(trimmed)) return 'CapCut Pro';
  return trimmed.replace(/^adobe\s+/i, '').trim() || trimmed;
}

export function PersonalDossierSection({
  profile,
  experience,
  education,
  gear,
  tools,
}: PersonalDossierSectionProps) {
  const [activeTab, setActiveTab] = useState<DossierTab>('bio');

  const coreSkills = [
    {
      group: 'Quay phim (Videography)',
      items: ['Bố cục & góc máy', 'Gimbal / Handheld', 'Ánh sáng cơ bản', 'Thu âm hiện trường'],
    },
    {
      group: 'Dựng phim (Video Editing)',
      items: ['Cắt dựng nhịp điệu', 'Ghép nhạc & SFX', 'Chạy chữ / Phụ đề', 'Xuất file 16:9 & 9:16'],
    },
  ];

  const normalizedTools = (
    tools && tools.length > 0
      ? tools
      : ['Adobe Premiere Pro', 'DaVinci Resolve Studio', 'CapCut Desktop / Pro']
  )
    .map(parseToolEntry)
    .filter((t) => Boolean(t.name));

  const gearGroups = [
    {
      label: 'Hệ thống ghi hình',
      icon: Compass,
      items:
        gear?.cameraAndLens && gear.cameraAndLens.length > 0
          ? gear.cameraAndLens
          : ['Sony ZV-E1 (4K 10-bit)', 'Ống kính zoom đa dụng'],
    },
    {
      label: 'Chống rung & Chuyển động',
      icon: Move,
      items:
        gear?.stabilizer && gear.stabilizer.length > 0
          ? gear.stabilizer
          : ['Gimbal DJI RS 3'],
    },
    {
      label: 'Âm thanh & Phụ trợ',
      icon: Mic,
      items:
        gear?.audioAndLight && gear.audioAndLight.length > 0
          ? gear.audioAndLight
          : ['Micro không dây đôi', 'Filter VND / CPL'],
    },
  ].filter((g) => g.items.length > 0);

  const tabs: { id: DossierTab; label: string }[] = [
    { id: 'bio', label: '01 · Tiểu sử' },
    { id: 'experience', label: '02 · Kinh nghiệm' },
    { id: 'gear', label: '03 · Thiết bị & Phần mềm' },
  ];

  return (
    <section id="ho-so" className="py-[var(--space-xl)] sm:py-[var(--space-2xl)] border-b border-[var(--border-grid)]">
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <SectionFileHeader
          fileCode="03"
          tag="câu chuyện & công cụ"
          title="Người đứng sau"
          accentWord="khung hình."
          subtitle="Mở từng trang để xem nhanh phong cách làm việc, kinh nghiệm và bộ công cụ quay dựng của tôi."
        />

        {/* Open 2-Page Tactile Dossier */}
        <div className="relative rounded-[var(--radius-sticker)] bg-[var(--accent-washi)]/60 border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] p-3 sm:p-5">
          <div className="hidden sm:flex items-center gap-2 mb-3 px-2 dinco-meta text-[var(--ink-muted)]">
            <span>Edition 01: {profile.fullName}</span>
            <SparkleMark className="w-3 h-3 text-[var(--accent-cobalt)]" />
            <span>Quay phim &amp; Dựng phim</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-md)] sm:gap-[var(--space-lg)] items-stretch">
            {/* LEFT SPREAD: 3:4 Portrait Sticker Card */}
            <div className="lg:col-span-5 rounded-[var(--radius-sticker)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] p-5 sm:p-6 flex flex-col justify-start gap-6 relative">
              <GridSlot className="mx-auto w-full max-w-[260px] mt-2">
                <StickerSurface interactive className="relative p-3 pb-5">
                  <PaperClip className="w-7 h-16 absolute -top-5 right-4 z-10" />
                  {/* Locked 3:4 aspect ratio */}
                  <div className="aspect-[3/4] w-full overflow-hidden rounded-[var(--radius-tag)] border border-[var(--border-grid)] bg-[var(--accent-washi)]">
                    {profile.portraitUrl ? (
                      <img
                        src={profile.portraitUrl}
                        alt={profile.fullName}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-display text-4xl font-bold text-[var(--ink-muted)]">
                        QV
                      </div>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="dinco-handnote truncate">
                      Trên set, {profile.location === 'TP. Hồ Chí Minh' ? 'TP.HCM' : profile.location || 'TP.HCM'}
                    </span>
                    <span className="dinco-meta text-[var(--ink-muted)] shrink-0">
                      2026
                    </span>
                  </div>
                </StickerSurface>
              </GridSlot>

              <div className="mt-6 pt-4 border-t border-dashed border-[var(--border-grid)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink-muted)]">Khu vực</span>
                  <span className="inline-flex items-center gap-1 font-bold text-[var(--ink-navy)]">
                    <MapPin className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                    {profile.location || 'TP. Hồ Chí Minh'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--ink-muted)]">Hình thức</span>
                  <span className="font-bold text-[var(--ink-navy)]">
                    Quay trực tiếp · Dựng Remote
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT SPREAD — 3 Smooth Horizontal-Scroll Folder Tabs on Mobile */}
            <div className="lg:col-span-7 flex flex-col min-w-0">
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar items-end gap-2 pb-1 sm:pb-0 sm:pl-2">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`shrink-0 px-4 min-h-[44px] rounded-t-[var(--radius-tag)] border-x-2 border-t-2 dinco-meta transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-[var(--bg-sticker)] border-[var(--border-ink)] text-[var(--accent-cobalt)] relative z-10 sm:-mb-[2px]'
                          : 'bg-[var(--bg-paper-sunken)] border-[var(--border-grid)] text-[var(--ink-muted)] hover:bg-[var(--bg-sticker)]/80 hover:text-[var(--ink-navy)]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 lg:min-h-[540px] rounded-[var(--radius-sticker)] sm:rounded-tl-none bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] p-5 sm:p-7">
                <AnimatePresence mode="wait">
                  {activeTab === 'bio' && (
                    <motion.div
                      key="bio"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      <div className="space-y-2.5 max-w-[65ch]">
                        <div className="dinco-meta text-[var(--ink-muted)]">
                          Trang 01 — Tiểu sử &amp; Thế mạnh
                        </div>
                        <h3
                          className="font-display font-bold text-[var(--ink-navy)]"
                          style={{ fontSize: 'var(--text-title)' }}
                        >
                          {profile.fullName}
                        </h3>
                        {profile.positioning?.trim() && (
                          <p className="text-[var(--text-body)] text-[var(--ink-navy)] font-semibold leading-relaxed">
                            {profile.positioning}
                          </p>
                        )}
                        {profile.bioDetail?.trim() && (
                          <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                            {profile.bioDetail}
                          </p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-[var(--space-md)] pt-4 border-t border-[var(--border-grid)]">
                        {coreSkills.map((col) => (
                          <div
                            key={col.group}
                            className="p-4 rounded-[var(--radius-tag)] bg-[var(--bg-paper)] border border-[var(--border-grid)] space-y-2.5"
                          >
                            <div className="dinco-meta text-[var(--accent-cobalt)]">
                              {col.group}
                            </div>
                            <ul className="space-y-1.5">
                              {col.items.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[var(--ink-navy)]"
                                >
                                  <Check className="w-3.5 h-3.5 text-[var(--accent-cobalt)] shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {activeTab === 'experience' && (
                    <motion.div
                      key="experience"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      {experience.length > 0 && (
                        <div>
                          <div className="dinco-meta text-[var(--ink-muted)] mb-3 flex items-center gap-1.5">
                            <Briefcase className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                            <span>Quá trình làm việc</span>
                          </div>
                          <div className="space-y-4">
                            {experience.map((exp) => (
                              <div
                                key={exp.id}
                                className="pb-4 border-b border-dashed border-[var(--border-grid)] last:border-b-0 last:pb-0"
                              >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <h4 className="font-display font-bold text-base text-[var(--ink-navy)]">
                                    {exp.role}
                                  </h4>
                                  <span className="dinco-meta px-2.5 py-0.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)]">
                                    {exp.period}
                                  </span>
                                </div>
                                {exp.companyOrClients?.trim() && (
                                  <div className="text-xs font-bold text-[var(--accent-cobalt)] mt-0.5">
                                    {exp.companyOrClients}
                                  </div>
                                )}
                                {exp.scope?.trim() && (
                                  <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1.5 leading-relaxed max-w-[65ch]">
                                    {exp.scope}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {education.length > 0 && (
                        <div className="pt-4 border-t border-[var(--border-grid)]">
                          <div className="dinco-meta text-[var(--ink-muted)] mb-3 flex items-center gap-1.5">
                            <GraduationCap className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                            <span>Học vấn &amp; Đào tạo</span>
                          </div>
                          <div className="space-y-3">
                            {education.map((edu) => (
                              <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                                <div>
                                  <div className="text-sm font-bold text-[var(--ink-navy)]">
                                    {edu.degree}
                                  </div>
                                  {edu.institution?.trim() && (
                                    <div className="text-xs font-medium text-[var(--ink-muted)]">
                                      {edu.institution}
                                    </div>
                                  )}
                                </div>
                                {edu.period?.trim() && (
                                  <span className="dinco-meta text-[var(--ink-muted)]">
                                    {edu.period}
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {activeTab === 'gear' && (
                    <motion.div
                      key="gear"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="space-y-6"
                    >
                      {/* Compact Gear Checklist */}
                      {gearGroups.length > 0 && (
                        <div className="space-y-3">
                          <div className="dinco-meta text-[var(--ink-muted)] flex items-center gap-1.5">
                            <Compass className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                            <span>Thiết bị quay (chủ động mang theo)</span>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-stretch">
                            {gearGroups.map((group) => {
                              const Icon = group.icon;
                              return (
                                <div
                                  key={group.label}
                                  className="p-3.5 rounded-[var(--radius-tag)] bg-[var(--bg-paper)] border border-[var(--border-grid)] space-y-2 flex flex-col"
                                >
                                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--accent-cobalt)]">
                                    <Icon className="w-3.5 h-3.5 shrink-0" />
                                    <span>{group.label}</span>
                                  </div>
                                  <ul className="space-y-1">
                                    {group.items.map((item, i) => (
                                      <li
                                        key={i}
                                        className="text-xs font-semibold text-[var(--ink-navy)] leading-snug flex items-start gap-1.5"
                                      >
                                        <span className="text-[var(--accent-cobalt)] font-bold">·</span>
                                        <span>{item}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Software App Sticker Tray — 3x2 grid (2 cols on 360px mobile) matching Gear columns above */}
                      {normalizedTools.length > 0 && (
                        <div className="pt-4 border-t border-dashed border-[var(--border-grid)] space-y-3">
                          <div className="dinco-meta text-[var(--ink-muted)] flex items-center gap-1.5">
                            <Wrench className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                            <span>Phần mềm sử dụng</span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 p-1 overflow-visible">
                            {normalizedTools.map((tool, idx) => {
                              const shortLabel = getShortSoftwareDisplayName(tool.name);
                              const tiltClass =
                                idx % 2 === 0
                                  ? 'dinco-mini-sticker--odd'
                                  : 'dinco-mini-sticker--even';
                              return (
                                <div
                                  key={`${tool.name}-${idx}`}
                                  title={tool.name}
                                  className={`dinco-mini-sticker ${tiltClass} flex flex-col items-center justify-center text-center px-3 py-4 gap-2.5 min-w-0 select-none`}
                                >
                                  {renderSoftwareIcon(
                                    tool.name,
                                    'lg',
                                    '!w-11 !h-11 !rounded-xl',
                                    tool.customSvg
                                  )}
                                  <span className="font-sans font-bold text-[13px] text-[var(--ink-navy)] line-clamp-1 max-w-full">
                                    {shortLabel}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
