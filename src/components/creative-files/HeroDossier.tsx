import { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowDownRight, RotateCw, Mail, Phone, MapPin } from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import type { SiteProfileData } from '../../types/portfolio';
import { BlueStamp, GridSlot, SparkleMark, StickerSurface } from './TactileProps';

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

  const backX = useTransform(smoothX, [-1, 1], [6, -6]);
  const backY = useTransform(smoothY, [-1, 1], [5, -5]);
  const frontX = useTransform(smoothX, [-1, 1], [-8, 8]);
  const frontY = useTransform(smoothY, [-1, 1], [-6, 6]);
  const stickerAltX = useTransform(smoothX, [-1, 1], [8, -8]);
  const stickerAltY = useTransform(smoothY, [-1, 1], [-6, 6]);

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
      className="relative overflow-x-clip py-[var(--space-xl)] lg:py-[var(--space-xl)] lg:min-h-[min(calc(100svh-72px),760px)] flex items-center border-b border-[var(--border-grid)]"
    >
      <div className="w-full max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)]">
        {/* Top Archive Eyebrow Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-[var(--space-lg)] sm:mb-10">
          <div className="flex flex-wrap items-center gap-2 max-w-full">
            <span className="px-2.5 py-1 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] border border-[var(--accent-cobalt)]/25 dinco-meta whitespace-nowrap shrink-0">
              FILE 001
            </span>
            <SparkleMark className="w-3 h-3 text-[var(--accent-cobalt)]" />
            <span className="dinco-handnote">
              dinco — Nhật ký khung hình thủ công
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2.5 dinco-meta text-[var(--ink-muted)] whitespace-nowrap">
            <span>Archive 2024 / 2026</span>
            <SparkleMark className="w-3 h-3 text-[var(--accent-cobalt)]" />
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] text-[var(--ink-navy)]">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-rec)] animate-rec-blink" />
              <span>{profile.availabilityText || 'Đang nhận lịch'}</span>
            </span>
          </div>
        </div>

        {/* 2 columns Desktop, 1 column Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-xl)] lg:gap-10 items-center">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-[var(--space-lg)] min-w-0">
            <div className="space-y-3">
              <p className="dinco-meta text-[var(--accent-cobalt)]">
                {profile.roleTitle || 'Videographer & Video Editor'}
              </p>
              <h1
                className="font-display font-bold text-[var(--ink-navy)] leading-[1.06] tracking-tight break-words"
                style={{ fontSize: 'var(--text-hero)' }}
              >
                Xin chào, tôi là{' '}
                <span className="block sm:inline italic text-[var(--accent-cobalt)]">
                  {profile.shortMark || 'Quốc Vinh'}.
                </span>
              </h1>
            </div>

            <p className="text-[var(--text-body)] sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-[65ch]">
              {profile.heroIntro ||
                'Chuyên quay phim và dựng phim thực chiến cho sự kiện, thương hiệu và video ngắn mạng xã hội. Mỗi dự án là một tập hồ sơ rõ ràng từ khung hình đến bản dựng cuối.'}
            </p>

            {/* Primary Actions (min 44px touch targets) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#du-an"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] text-sm font-bold transition-all duration-[var(--duration-fast)] hover:-translate-y-0.5 whitespace-nowrap"
              >
                <span>Mở kho dự án</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>
              <a
                href="#khung-hinh"
                className="inline-flex items-center gap-2 px-5 min-h-[44px] rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] hover:bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] text-[var(--ink-navy)] text-sm font-bold transition-colors whitespace-nowrap"
              >
                <span>Khung hình nổi bật</span>
              </a>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 px-3 min-h-[44px] text-sm font-bold text-[var(--accent-cobalt)] hover:underline transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Báo giá nhanh →</span>
              </button>
            </div>

            {/* 3 Key Metrics */}
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-[var(--border-grid)] max-w-lg">
              {metrics.slice(0, 3).map((m, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--ink-navy)] tabular-nums">
                    {m.value}
                  </div>
                  <div className="text-xs font-semibold text-[var(--ink-muted)] leading-snug">
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* RIGHT COLUMN: Layered Tactile Stage (safe padding for 360px) */}
          <div className="lg:col-span-5 relative flex items-center justify-center py-10 sm:py-12 px-2">
            {/* Back Layer: Tilted Washi Backing */}
            <motion.div
              style={{ x: backX, y: backY }}
              aria-hidden="true"
              className="absolute w-[264px] sm:w-[300px] h-[364px] sm:h-[396px] rounded-[var(--radius-sticker)] bg-[var(--accent-washi)] border-2 border-[var(--border-ink)] -rotate-4 shadow-[var(--shadow-sticker)] pointer-events-none"
            />

            {/* Floating Sticker 1 (Top Left — Sparkle tag, no camera clichés) */}
            <motion.div
              style={{ x: frontX, y: frontY }}
              className="pointer-events-none absolute top-0 left-1 sm:left-0 z-20 -rotate-3"
            >
              <StickerSurface className="px-3 py-1.5 flex items-center gap-2 rounded-[var(--radius-tag)]">
                <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                <span className="dinco-meta text-[var(--ink-navy)] whitespace-nowrap">
                  ARCHIVE · 4K 10-BIT
                </span>
              </StickerSurface>
            </motion.div>

            {/* Floating Sticker 2 (Top Right — desktop only) */}
            <motion.div
              style={{ x: stickerAltX, y: stickerAltY }}
              className="pointer-events-none hidden sm:block absolute top-1 right-0 z-20"
            >
              <BlueStamp topText="QUAY PHIM" bottomText="DỰNG PHIM" />
            </motion.div>

            {/* Floating Sticker 3 (Bottom Left — Washi Cobalt Sticker) */}
            <motion.div
              style={{ x: stickerAltX, y: frontY }}
              className="pointer-events-none absolute bottom-0 left-1 sm:left-0 z-20 rotate-2 px-3 py-1.5 rounded-[var(--radius-tag)] bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] flex items-center gap-2"
            >
              <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)]" />
              <span className="dinco-meta whitespace-nowrap">
                16:9 &amp; 9:16 · NHỊP CHẮC
              </span>
            </motion.div>

            {/* Floating Sticker 4 (Bottom Right — desktop only) */}
            <motion.div
              style={{ x: frontX, y: stickerAltY }}
              className="pointer-events-none hidden sm:block absolute bottom-1 right-0 z-20 -rotate-2"
            >
              <StickerSurface className="px-3 py-1.5 rounded-[var(--radius-pill)] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
                <span className="dinco-meta text-[var(--ink-navy)] whitespace-nowrap">
                  {profile.location === 'TP. Hồ Chí Minh' ? 'TP.HCM' : profile.location || 'TP.HCM'}
                </span>
              </StickerSurface>
            </motion.div>

            {/* CENTER INTERACTIVE: 2-Sided Production Crew ID Card inside GridSlot */}
            <GridSlot className="relative z-10 flex flex-col items-center">
              <div className="w-12 h-4 rounded-t-[var(--radius-tag)] bg-[var(--ink-navy)] flex items-center justify-center mb-[-2px] z-20">
                <div className="w-5 h-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-washi)]" />
              </div>

              <div className="perspective-1000">
                <motion.button
                  type="button"
                  onClick={() => setIsFlipped((f) => !f)}
                  whileHover={{ rotate: isFlipped ? 0 : -1.2, scale: 1.01 }}
                  animate={{ rotateY: isFlipped ? 180 : 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                  aria-label="Lật thẻ ID để xem thông tin liên hệ"
                  className="relative w-[268px] sm:w-[300px] h-[372px] sm:h-[396px] preserve-3d cursor-pointer text-left"
                >
                  {/* FRONT OF ID CARD */}
                  <div className="absolute inset-0 backface-hidden rounded-[var(--radius-sticker)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] p-4 flex flex-col justify-between overflow-hidden">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--border-grid)]">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={dincoLogo}
                          alt="dinco"
                          className="w-8 h-8 object-contain shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="dinco-meta text-[var(--accent-cobalt)] truncate">
                            PRODUCTION PASS
                          </div>
                          <div className="text-[11px] font-semibold text-[var(--ink-muted)] truncate">
                            {profile.location === 'TP. Hồ Chí Minh'
                              ? 'TP.HCM · VN'
                              : `${profile.location || 'TP.HCM'} · VN`}
                          </div>
                        </div>
                      </div>
                      <span className="dinco-handnote px-2 py-0.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] shrink-0">
                        #0526
                      </span>
                    </div>

                    <div className="flex items-center gap-3.5 my-3">
                      <div className="relative w-24 aspect-[3/4] shrink-0 rounded-[var(--radius-tag)] overflow-hidden border-2 border-[var(--border-ink)] bg-[var(--accent-washi)]">
                        {profile.portraitUrl ? (
                          <img
                            src={profile.portraitUrl}
                            alt={profile.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-display font-bold text-2xl text-[var(--ink-muted)]">
                            QV
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5 min-w-0">
                        <div>
                          <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                            Họ tên
                          </div>
                          <div className="font-display font-bold text-base text-[var(--ink-navy)] leading-tight">
                            {profile.fullName}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-semibold text-[var(--ink-muted)]">
                            Chuyên môn
                          </div>
                          <div className="text-xs font-bold text-[var(--accent-cobalt)]">
                            Quay phim &amp; Dựng phim
                          </div>
                        </div>
                        <div>
                          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-navy)]">
                            <span className="w-2 h-2 rounded-full bg-emerald-600" />
                            <span>Sẵn sàng nhận job</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-[var(--radius-tag)] bg-[var(--bg-paper)] border border-[var(--border-grid)] text-xs font-semibold leading-relaxed text-[var(--ink-muted)] tabular-nums">
                      dinco · Capturing Every Moment — Quay &amp; dựng 16:9 / 9:16.
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-dashed border-[var(--border-grid)]">
                      <span className="dinco-handnote">
                        {profile.shortMark || 'Quốc Vinh'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[var(--accent-cobalt)] font-bold">
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Bấm để lật</span>
                      </span>
                    </div>
                  </div>

                  {/* BACK OF ID CARD */}
                  <div
                    style={{ transform: 'rotateY(180deg)' }}
                    className="absolute inset-0 backface-hidden rounded-[var(--radius-sticker)] bg-[var(--ink-navy)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] p-5 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <span className="dinco-meta text-[var(--accent-washi)]">
                        Mặt sau · Liên hệ nhanh
                      </span>
                      <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)]" />
                    </div>

                    <div className="space-y-3 my-auto">
                      <p className="font-display italic text-lg text-[var(--bg-sticker)] leading-snug">
                        “Cần quay hoặc dựng gấp? Cứ nhắn trực tiếp nhé.”
                      </p>

                      <div className="space-y-2 pt-2">
                        <div className="flex items-center gap-2.5 text-xs font-semibold text-white/95">
                          <Mail className="w-4 h-4 text-[var(--accent-washi)] shrink-0" />
                          <span className="truncate">{profile.email}</span>
                        </div>
                        <div className="flex items-center gap-2.5 text-xs font-semibold text-white/95 tabular-nums">
                          <Phone className="w-4 h-4 text-[var(--accent-washi)] shrink-0" />
                          <span>Zalo: {profile.zalo || profile.phone}</span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <div className="text-xs font-semibold text-white/75 mb-1.5">
                          Hạng mục nhận làm
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {['Quay phim', 'Dựng phim', 'Sự kiện', 'Social 9:16'].map((tag) => (
                            <span
                              key={tag}
                              className="px-2.5 py-0.5 rounded-[var(--radius-tag)] bg-white/12 text-xs font-semibold text-white"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-white/15 dinco-meta text-white/80">
                      <span>ID-0526 · dinco</span>
                      <span className="inline-flex items-center gap-1 text-[var(--accent-washi)]">
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Lật lại</span>
                      </span>
                    </div>
                  </div>
                </motion.button>
              </div>
            </GridSlot>
          </div>
        </div>
      </div>
    </section>
  );
}
