import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MapPin, Briefcase, GraduationCap, Check, Camera, Move, Mic, Wrench } from 'lucide-react';
import type {
  EducationItem,
  ExperienceItem,
  GearSpecSheetData,
  SiteProfileData,
  SoftwareToolType,
} from '../../types/portfolio';
import { PaperClip, SectionFileHeader } from './TactileProps';

interface PersonalDossierSectionProps {
  profile: SiteProfileData;
  experience: ExperienceItem[];
  education: EducationItem[];
  gear: GearSpecSheetData;
  tools?: SoftwareToolType[];
}

type DossierTab = 'bio' | 'experience' | 'gear';

function getToolShortCode(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('premiere')) return 'Pr';
  if (lower.includes('davinci')) return 'DR';
  if (lower.includes('capcut')) return 'Cc';
  if (lower.includes('after')) return 'Ae';
  if (lower.includes('photoshop')) return 'Ps';
  if (lower.includes('illustrator')) return 'Ai';
  if (lower.includes('final')) return 'Fc';
  return name.slice(0, 2).toUpperCase();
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
    { group: 'Quay phim (Videography)', items: ['Bố cục & góc máy', 'Gimbal / Handheld', 'Ánh sáng cơ bản', 'Thu âm hiện trường'] },
    { group: 'Dựng phim (Video Editing)', items: ['Cắt dựng nhịp điệu', 'Ghép nhạc & SFX', 'Chạy chữ / Phụ đề', 'Xuất file 16:9 & 9:16'] },
  ];

  const toolNames = (
    tools && tools.length > 0
      ? tools
      : ['Adobe Premiere Pro', 'DaVinci Resolve Studio', 'CapCut Desktop / Pro']
  ).map((t) => (typeof t === 'string' ? t : t.name));

  const gearGroups = [
    {
      label: 'Máy quay & Ống kính',
      icon: Camera,
      items:
        gear?.cameraAndLens && gear.cameraAndLens.length > 0
          ? gear.cameraAndLens
          : ['Sony ZV-E1 (4K 10-bit)', 'Ống kính zoom đa dụng'],
    },
    {
      label: 'Gimbal & Chống rung',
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
  ];

  const tabs: { id: DossierTab; label: string; shortLabel: string }[] = [
    { id: 'bio', label: '01 · Tiểu sử', shortLabel: 'Tiểu sử' },
    { id: 'experience', label: '02 · Kinh nghiệm', shortLabel: 'Kinh nghiệm' },
    { id: 'gear', label: '03 · Thiết bị & Phần mềm', shortLabel: 'Thiết bị' },
  ];

  return (
    <section id="ho-so" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <SectionFileHeader
          fileCode="FILE 004"
          tag="HỒ SƠ CÁ NHÂN"
          title="NGƯỜI ĐỨNG SAU"
          accentWord="khung hình."
          subtitle="Mở từng tab hồ sơ để xem nhanh phong cách làm việc, kinh nghiệm và bộ thiết bị quay dựng của tôi."
          rightSlot={
            <div className="font-bricolage text-xs px-3 py-1.5 rounded-lg bg-[#EAF2FE] text-[#1356C8] border border-[#1356C8]/15 font-bold whitespace-nowrap tabular-nums">
              Dossier Nº 004
            </div>
          }
        />

        {/* Open 2-Page Ice-Blue Dossier */}
        <div className="relative rounded-2xl bg-[#EAF2FE] border-2 border-[#172542] folder-shadow p-3 sm:p-5">
          <div className="hidden sm:flex items-center gap-2 mb-3 px-2 font-bricolage text-xs font-bold tracking-[0.04em] text-[#4B5B78]">
            <span>Edition 01: {profile.fullName}</span>
            <span aria-hidden="true">✦</span>
            <span>Quay phim &amp; Dựng phim</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-stretch">
            {/* LEFT SPREAD */}
            <div className="lg:col-span-5 rounded-xl bg-white border border-[#172542]/12 p-5 sm:p-6 flex flex-col justify-between relative">
              <div className="relative mx-auto w-full max-w-[260px] bg-white p-3 pb-10 border border-[#172542]/12 shadow-md -rotate-2 mt-2">
                <PaperClip className="w-7 h-16 absolute -top-5 right-4 z-10" />
                <div className="aspect-[4/5] w-full overflow-hidden rounded-xs bg-[#EAF2FE]">
                  {profile.portraitUrl ? (
                    <img
                      src={profile.portraitUrl}
                      alt={profile.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-bricolage text-4xl font-bold text-[#4B5B78]">
                      QV
                    </div>
                  )}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm font-medium text-[#172542]">
                    Trên set quay, {profile.location || 'TP.HCM'}
                  </span>
                  <span className="text-xs font-medium text-[#4B5B78] tabular-nums">
                    2026
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-dashed border-[#172542]/15 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4B5B78]">Khu vực</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#172542]">
                    <MapPin className="w-3.5 h-3.5 text-[#1356C8]" />
                    {profile.location || 'TP. Hồ Chí Minh'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#4B5B78]">Hình thức</span>
                  <span className="font-semibold text-[#172542]">
                    Quay trực tiếp · Dựng Remote
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT SPREAD — 3 Clean Folder Tabs (single unbroken strip on mobile & desktop) */}
            <div className="lg:col-span-7 flex flex-col">
              <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-end gap-1.5 sm:gap-2 sm:pl-2">
                {tabs.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-2 sm:px-4 min-h-[44px] rounded-t-xl border-x border-t text-xs font-bricolage font-bold transition-colors cursor-pointer whitespace-nowrap tabular-nums text-center ${
                        isActive
                          ? 'bg-white border-[#172542]/15 text-[#1356C8] relative z-10 -mb-[1px]'
                          : 'bg-[#D8E7FC]/75 border-[#172542]/10 text-[#4B5B78] hover:bg-white/70'
                      }`}
                    >
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex-1 rounded-b-xl rounded-tr-xl bg-white border border-[#172542]/15 p-5 sm:p-7">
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
                      <div className="space-y-2">
                        <div className="text-xs font-semibold text-[#4B5B78]">
                          Trang 01 — Tiểu sử &amp; Thế mạnh
                        </div>
                        <h3 className="font-bricolage text-2xl font-bold text-[#172542]">
                          {profile.fullName}
                        </h3>
                        <p className="text-sm sm:text-base text-[#4B5B78] leading-relaxed">
                          {profile.positioning}
                        </p>
                        <p className="text-sm text-[#4B5B78] leading-relaxed">
                          {profile.bioDetail}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#172542]/10">
                        {coreSkills.map((col) => (
                          <div
                            key={col.group}
                            className="p-4 rounded-xl bg-[#FAF8F3] border border-[#172542]/8 space-y-2.5"
                          >
                            <div className="font-bricolage text-xs font-bold text-[#1356C8]">
                              {col.group}
                            </div>
                            <ul className="space-y-1.5">
                              {col.items.map((item) => (
                                <li
                                  key={item}
                                  className="flex items-center gap-2 text-xs sm:text-sm text-[#172542]"
                                >
                                  <Check className="w-3.5 h-3.5 text-[#0E84F5] shrink-0" />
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
                      <div>
                        <div className="text-xs font-semibold text-[#4B5B78] mb-3 flex items-center gap-1.5">
                          <Briefcase className="w-3.5 h-3.5 text-[#1356C8]" />
                          <span>Quá trình làm việc</span>
                        </div>
                        <div className="space-y-4">
                          {experience.map((exp) => (
                            <div
                              key={exp.id}
                              className="pb-4 border-b border-dashed border-[#172542]/12 last:border-b-0 last:pb-0"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <h4 className="font-bricolage font-bold text-base text-[#172542]">
                                  {exp.role}
                                </h4>
                                <span className="text-xs px-2.5 py-0.5 rounded bg-[#EAF2FE] text-[#1356C8] font-semibold tabular-nums">
                                  {exp.period}
                                </span>
                              </div>
                              <div className="text-xs font-semibold text-[#0E84F5] mt-0.5">
                                {exp.companyOrClients}
                              </div>
                              <p className="text-xs sm:text-sm text-[#4B5B78] mt-1.5 leading-relaxed">
                                {exp.scope}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {education.length > 0 && (
                        <div className="pt-4 border-t border-[#172542]/10">
                          <div className="text-xs font-semibold text-[#4B5B78] mb-3 flex items-center gap-1.5">
                            <GraduationCap className="w-3.5 h-3.5 text-[#1356C8]" />
                            <span>Học vấn &amp; Đào tạo</span>
                          </div>
                          <div className="space-y-3">
                            {education.map((edu) => (
                              <div key={edu.id} className="flex flex-wrap items-baseline justify-between gap-2">
                                <div>
                                  <div className="text-sm font-semibold text-[#172542]">
                                    {edu.degree}
                                  </div>
                                  <div className="text-xs text-[#4B5B78]">{edu.institution}</div>
                                </div>
                                <span className="text-xs font-medium text-[#4B5B78] tabular-nums">
                                  {edu.period}
                                </span>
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
                      <div className="space-y-3">
                        <div className="text-xs font-semibold text-[#4B5B78] flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-[#1356C8]" />
                          <span>Thiết bị quay (chủ động mang theo)</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          {gearGroups.map((group) => {
                            const Icon = group.icon;
                            return (
                              <div
                                key={group.label}
                                className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#172542]/10 space-y-2"
                              >
                                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1356C8]">
                                  <Icon className="w-3.5 h-3.5 shrink-0" />
                                  <span>{group.label}</span>
                                </div>
                                <ul className="space-y-1">
                                  {group.items.map((item, i) => (
                                    <li
                                      key={i}
                                      className="text-xs text-[#172542] leading-snug flex items-start gap-1.5"
                                    >
                                      <span className="text-[#0E84F5] font-bold">·</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Subtle, Minimal Software Pills (not loud or overstated) */}
                      <div className="pt-4 border-t border-dashed border-[#172542]/15 space-y-3">
                        <div className="text-xs font-semibold text-[#4B5B78] flex items-center gap-1.5">
                          <Wrench className="w-3.5 h-3.5 text-[#1356C8]" />
                          <span>Phần mềm sử dụng</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {toolNames.map((name, idx) => (
                            <span
                              key={`${name}-${idx}`}
                              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#EAF2FE]/80 border border-[#1356C8]/15 text-xs font-medium text-[#172542]"
                            >
                              <span className="font-bricolage text-xs font-extrabold text-[#1356C8]">
                                {getToolShortCode(name)}
                              </span>
                              <span>{name}</span>
                            </span>
                          ))}
                        </div>
                      </div>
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
