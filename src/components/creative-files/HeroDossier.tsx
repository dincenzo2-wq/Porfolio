import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowDownRight, Film, Clapperboard, RotateCw, Mail, Phone } from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import type { SiteProfileData } from '../../types/portfolio';
import { BlueStamp, RecBadge, ViewfinderCorners } from './TactileProps';

interface HeroDossierProps {
  profile: SiteProfileData;
  onOpenContact: () => void;
}

export function HeroDossier({ profile, onOpenContact }: HeroDossierProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const smoothX = useSpring(rawX, { stiffness: 120, damping: 18 });
  const smoothY = useSpring(rawY, { stiffness: 120, damping: 18 });

  const backX = useTransform(smoothX, [-1, 1], [8, -8]);
  const backY = useTransform(smoothY, [-1, 1], [6, -6]);
  const frontX = useTransform(smoothX, [-1, 1], [-12, 12]);
  const frontY = useTransform(smoothY, [-1, 1], [-10, 10]);
  const stickerAltX = useTransform(smoothX, [-1, 1], [10, -10]);
  const stickerAltY = useTransform(smoothY, [-1, 1], [-10, 10]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    rawX.set(nx);
    rawY.set(ny);
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  const metrics =
    profile.metrics && profile.metrics.length > 0
      ? profile.metrics
      : [
          { value: '4+', label: 'Năm quay dựng' },
          { value: '60+', label: 'Dự án hoàn thành' },
          { value: '24–48h', label: 'Trả bản dựng nháp' },
        ];

  return (
    <section
      id="top"
      ref={stageRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative overflow-hidden pt-8 pb-16 sm:pt-12 sm:pb-24 border-b border-[#172542]/10"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Top File Eyebrow Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-8 sm:mb-10">
          <div className="flex flex-wrap items-center gap-2 max-w-full text-xs text-[#4B5B78]">
            <span className="px-2.5 py-0.5 rounded bg-[#EAF2FE] text-[#1356C8] border border-[#1356C8]/15 font-bricolage font-bold tracking-[0.03em] whitespace-nowrap shrink-0">
              FILE 001
            </span>
            <span aria-hidden="true" className="text-[#172542]/25">/</span>
            <span className="min-w-0 break-words font-medium">dinco — Capturing Every Moment</span>
          </div>
          <div className="hidden sm:flex items-center gap-3 text-xs font-medium text-[#4B5B78] whitespace-nowrap tabular-nums">
            <span>Archive 2024 / 2026</span>
            <span aria-hidden="true">✦</span>
            <RecBadge label="REC · 24FPS" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-[0.06em] text-[#1356C8]">
                {profile.roleTitle || 'Videographer & Video Editor'}
              </p>
              <h1 className="font-bricolage text-4xl sm:text-5xl md:text-[58px] font-extrabold text-[#172542] leading-[1.06] tracking-tight">
                XIN CHÀO, TÔI LÀ{' '}
                <span className="block sm:inline font-serif-accent font-normal text-[#1356C8] normal-case">
                  {profile.shortMark || 'Quốc Vinh'}.
                </span>
              </h1>
            </div>

            <p className="text-base sm:text-lg text-[#4B5B78] leading-relaxed max-w-xl">
              {profile.heroIntro ||
                'Chuyên quay phim và dựng phim thực chiến cho sự kiện, thương hiệu và video ngắn mạng xã hội. Mỗi dự án là một tập hồ sơ rõ ràng từ khung hình đến bản dựng cuối.'}
            </p>

            {/* Primary Actions (min 44px height) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#khung-hinh"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full bg-[#1356C8] hover:bg-[#0F46A6] text-white text-sm font-semibold transition-all shadow-sm hover:shadow-md whitespace-nowrap"
              >
                <span>Xem khung hình nổi bật</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>
              <a
                href="#du-an"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-full bg-white hover:bg-[#EAF2FE] border border-[#172542]/18 text-[#172542] text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span>Kho dự án</span>
              </a>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 px-3 min-h-[44px] text-sm font-semibold text-[#1356C8] hover:underline transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Báo giá nhanh →</span>
              </button>
            </div>

            {/* 3 Key Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[#172542]/10 max-w-lg">
              {metrics.slice(0, 3).map((m, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="font-bricolage text-2xl sm:text-3xl font-extrabold text-[#172542] tabular-nums">
                    {m.value}
                  </div>
                  <div className="text-xs font-medium text-[#4B5B78] leading-snug">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Layered Parallax Stage with Clear Perimeter for Stickers */}
          <div className="lg:col-span-5 relative flex items-center justify-center py-12 sm:py-14 px-2">
            {/* Back Layer: Tilted Ice-Blue Folder Backing */}
            <motion.div
              style={{ x: backX, y: backY }}
              aria-hidden="true"
              className="absolute w-72 sm:w-80 h-[370px] sm:h-[395px] rounded-2xl bg-[#EAF2FE] border border-[#1356C8]/20 -rotate-5 folder-shadow pointer-events-none"
            >
              <ViewfinderCorners color="border-[#1356C8]/30" />
            </motion.div>

            {/* Floating Sticker 1 (Top Left — strictly ABOVE ID card top edge) */}
            <motion.div
              style={{ x: frontX, y: frontY }}
              className="pointer-events-none absolute top-0 left-2 sm:left-0 z-20 -rotate-4 px-3 py-1.5 rounded-xl bg-white border-2 border-[#172542] sticker-shadow flex items-center gap-2"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-rec-blink" />
              <span className="font-bricolage text-xs font-bold text-[#172542] tracking-[0.03em] whitespace-nowrap tabular-nums">
                REC · 4K 10-BIT
              </span>
            </motion.div>

            {/* Floating Sticker 2 (Top Right — hidden on <sm to avoid crowding Nº 0526, positioned far outside on sm+) */}
            <motion.div
              style={{ x: stickerAltX, y: stickerAltY }}
              className="pointer-events-none hidden sm:block absolute top-1 -right-2 z-20"
            >
              <BlueStamp topText="QUAY PHIM" bottomText="DỰNG PHIM" />
            </motion.div>

            {/* Floating Sticker 3 (Bottom Left — strictly BELOW ID card bottom edge, never touches signature) */}
            <motion.div
              style={{ x: stickerAltX, y: frontY }}
              className="pointer-events-none absolute bottom-0 left-2 sm:left-0 z-20 rotate-2 px-3 py-1.5 rounded-xl bg-[#0E84F5] text-white border-2 border-[#172542] sticker-shadow flex items-center gap-2"
            >
              <Film className="w-4 h-4 shrink-0" />
              <span className="text-xs font-semibold whitespace-nowrap tabular-nums">
                16:9 &amp; 9:16 · Dựng chắc nhịp
              </span>
            </motion.div>

            {/* Floating Sticker 4 (Bottom Right — desktop only, strictly outside bottom-right) */}
            <motion.div
              style={{ x: frontX, y: stickerAltY }}
              className="pointer-events-none hidden sm:flex absolute bottom-1 right-0 z-20 -rotate-2 px-3 py-1.5 rounded-full bg-white border-2 border-[#172542] sticker-shadow items-center gap-1.5 text-xs font-semibold text-[#172542] whitespace-nowrap"
            >
              <Clapperboard className="w-3.5 h-3.5 text-[#1356C8]" />
              <span>{profile.location || 'TP.HCM'}</span>
            </motion.div>

            {/* CENTER INTERACTIVE: 2-Sided Production Crew ID Card */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-12 h-4 rounded-t-md bg-[#172542] flex items-center justify-center mb-[-2px] z-20">
                <div className="w-5 h-1.5 rounded-full bg-[#EAF2FE]" />
              </div>

              <div className="perspective-1000">
                <motion.button
                  type="button"
                  onClick={() => setIsFlipped((f) => !f)}
                  whileHover={{ rotate: isFlipped ? 0 : 1, scale: 1.01 }}
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  aria-label="Lật thẻ ID để xem thông tin liên hệ"
                  className="relative w-[276px] sm:w-[300px] h-[376px] sm:h-[396px] preserve-3d cursor-pointer text-left"
                >
                  {/* FRONT OF ID CARD */}
                  <div className="absolute inset-0 backface-hidden rounded-2xl bg-white border-2 border-[#172542] paper-card-shadow p-4 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#172542]/10">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={dincoLogo}
                          alt="dinco"
                          className="w-8 h-8 object-contain shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="font-bricolage text-[11px] font-extrabold tracking-[0.05em] text-[#1356C8] uppercase truncate">
                            PRODUCTION PASS
                          </div>
                          <div className="text-[11px] font-medium text-[#4B5B78] truncate">
                            {profile.location === 'TP. Hồ Chí Minh' ? 'TP.HCM · VN' : `${profile.location || 'TP.HCM'} · VN`}
                          </div>
                        </div>
                      </div>
                      <span className="font-bricolage text-[11px] font-bold px-2 py-0.5 rounded bg-[#EAF2FE] text-[#1356C8] shrink-0 tabular-nums">
                        Nº 0526
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 my-3">
                      <div className="relative w-24 h-[120px] shrink-0 rounded-lg overflow-hidden border border-[#172542]/15 bg-[#EAF2FE]">
                        {profile.portraitUrl ? (
                          <img
                            src={profile.portraitUrl}
                            alt={profile.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bricolage font-bold text-2xl text-[#4B5B78]">
                            QV
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5 min-w-0">
                        <div>
                          <div className="text-[11px] font-medium text-[#4B5B78]">
                            Họ tên
                          </div>
                          <div className="font-bricolage font-bold text-sm text-[#172542] leading-tight">
                            {profile.fullName}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-[#4B5B78]">
                            Chuyên môn
                          </div>
                          <div className="text-xs font-semibold text-[#1356C8]">
                            Quay phim &amp; Dựng phim
                          </div>
                        </div>
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#172542]">
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            <span>Sẵn sàng nhận job</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-[#FAF8F3] border border-[#172542]/10 text-[11px] font-medium leading-relaxed text-[#4B5B78] tabular-nums">
                      dinco · Capturing Every Moment — Quay &amp; dựng 16:9 / 9:16.
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-[#172542]/15">
                      <span className="font-serif-accent text-base text-[#172542]">
                        {profile.shortMark || 'Quốc Vinh'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#1356C8] font-semibold">
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Bấm để lật</span>
                      </span>
                    </div>
                  </div>

                  {/* BACK OF ID CARD */}
                  <div
                    style={{ transform: 'rotateY(180deg)' }}
                    className="absolute inset-0 backface-hidden rounded-2xl bg-[#172542] text-white border-2 border-[#172542] paper-card-shadow p-5 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <span className="font-bricolage text-xs font-bold tracking-[0.04em] text-[#93C5FD]">
                        Mặt sau · Liên hệ nhanh
                      </span>
                      <span aria-hidden="true" className="text-[#38BDF8] text-xs">
                        ✦
                      </span>
                    </div>

                    <div className="space-y-3 my-auto">
                      <p className="font-serif-accent text-lg text-white">
                        “Cần quay hoặc dựng gấp? Cứ nhắn trực tiếp nhé.”
                      </p>

                      <div className="space-y-2 pt-2">
                        <div className="flex items-center gap-2.5 text-xs font-medium text-white/95">
                          <Mail className="w-4 h-4 text-[#38BDF8] shrink-0" />
                          <span className="truncate">{profile.email}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-xs font-medium text-white/95 tabular-nums">
                          <Phone className="w-4 h-4 text-[#38BDF8] shrink-0" />
                          <span>Zalo: {profile.zalo || profile.phone}</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="text-xs font-medium text-white/75 mb-1.5">
                          Hạng mục nhận làm
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {['Quay phim', 'Dựng phim', 'Sự kiện', 'Social 9:16'].map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded bg-white/12 text-xs font-medium text-white"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/15 text-xs text-white/80 tabular-nums">
                      <span className="font-bricolage font-bold">ID-0526 · dinco</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#93C5FD]">
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Lật lại</span>
                      </span>
                    </div>
                  </div>
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
