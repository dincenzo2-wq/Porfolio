import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Film, Mic, Move, Scissors, Sliders, X } from 'lucide-react';
import type { GearSpecSheetData, SoftwareToolType } from '../../types/portfolio';
import { RecBadge, SectionFileHeader } from './TactileProps';

interface MonitorOSSectionProps {
  tools?: SoftwareToolType[];
  gear: GearSpecSheetData;
}

interface OSAppItem {
  id: string;
  shortLabel: string;
  title: string;
  category: 'Phần mềm dựng' | 'Thiết bị quay';
  accentColor: string;
  summary: string;
  details: string[];
  icon: 'edit' | 'camera' | 'gimbal' | 'audio';
}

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

function getToolSummary(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes('premiere')) return 'Phần mềm dựng chính cho TVC, sự kiện, phóng sự và quản lý đa máy quay.';
  if (lower.includes('davinci')) return 'Dựng phim tốc độ cao, cân sáng và chỉnh màu đồng nhất giữa các cảnh quay.';
  if (lower.includes('capcut')) return 'Dựng nhanh video ngắn 9:16 (TikTok, Reels), thêm phụ đề và tối ưu tốc độ trả file.';
  if (lower.includes('after')) return 'Xử lý chữ chuyển động (titles/lower-thirds) và hiệu ứng điểm nhấn cơ bản.';
  if (lower.includes('photoshop')) return 'Thiết kế thumbnail, ảnh bìa video và tinh chỉnh hình ảnh tĩnh.';
  return 'Công cụ hỗ trợ hoàn thiện sản phẩm quay dựng nhanh chóng và gọn gàng.';
}

export function MonitorOSSection({ tools, gear }: MonitorOSSectionProps) {
  const apps = useMemo<OSAppItem[]>(() => {
    const normalizedTools: OSAppItem[] = (
      tools && tools.length > 0
        ? tools
        : ['Adobe Premiere Pro', 'DaVinci Resolve Studio', 'CapCut Desktop / Pro']
    ).map((t, idx) => {
      const name = typeof t === 'string' ? t : t.name;
      return {
        id: `tool-${idx}`,
        shortLabel: getToolShortCode(name),
        title: name,
        category: 'Phần mềm dựng',
        accentColor: idx % 2 === 0 ? '#1356C8' : '#0E84F5',
        summary: getToolSummary(name),
        details: [
          'Cắt dựng nhịp điệu chuẩn ngang 16:9 & dọc 9:16',
          'Đồng bộ âm thanh, nhạc nền & xuất file chất lượng cao',
        ],
        icon: 'edit',
      };
    });

    const gearApps: OSAppItem[] = [
      {
        id: 'gear-camera',
        shortLabel: 'CAM',
        title: 'Máy quay & Ống kính',
        category: 'Thiết bị quay',
        accentColor: '#1356C8',
        summary: 'Hệ thống máy quay 4K 10-bit gọn nhẹ, linh hoạt trong nhiều điều kiện ánh sáng.',
        details:
          gear?.cameraAndLens && gear.cameraAndLens.length > 0
            ? gear.cameraAndLens
            : ['Sony ZV-E1 (4K 10-bit)', 'Ống kính zoom đa dụng'],
        icon: 'camera',
      },
      {
        id: 'gear-stabilizer',
        shortLabel: 'GMB',
        title: 'Gimbal & Chống rung',
        category: 'Thiết bị quay',
        accentColor: '#0E84F5',
        summary: 'Đảm bảo các cú máy chuyển động mượt mà khi quay sự kiện, sản phẩm và chạy cảnh.',
        details:
          gear?.stabilizer && gear.stabilizer.length > 0
            ? gear.stabilizer
            : ['Gimbal DJI RS 3', 'Phụ kiện mở rộng'],
        icon: 'gimbal',
      },
      {
        id: 'gear-audio',
        shortLabel: 'AUD',
        title: 'Âm thanh & Phụ trợ',
        category: 'Thiết bị quay',
        accentColor: '#1E3A8A',
        summary: 'Thu âm phỏng vấn rõ tiếng trực tiếp tại hiện trường, giảm tạp âm và kiểm soát ánh sáng.',
        details:
          gear?.audioAndLight && gear.audioAndLight.length > 0
            ? gear.audioAndLight
            : ['Micro không dây đôi', 'Filter VND / CPL'],
        icon: 'audio',
      },
    ];

    return [...normalizedTools, ...gearApps];
  }, [tools, gear]);

  const [selectedId, setSelectedId] = useState<string | null>(apps[0]?.id ?? null);
  const selectedApp = apps.find((a) => a.id === selectedId) || null;

  const renderIcon = (icon: OSAppItem['icon']) => {
    switch (icon) {
      case 'camera':
        return <Camera className="w-5 h-5" />;
      case 'gimbal':
        return <Move className="w-5 h-5" />;
      case 'audio':
        return <Mic className="w-5 h-5" />;
      default:
        return <Scissors className="w-5 h-5" />;
    }
  };

  return (
    <section id="cong-cu" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <SectionFileHeader
          fileCode="FILE 005"
          tag="CÔNG CỤ & THIẾT BỊ"
          title="BÀN DỰNG &"
          accentWord="thiết bị."
          subtitle="Bấm vào từng biểu tượng trên màn hình Monitor bên dưới để xem chi tiết phần mềm dựng phim và bộ thiết bị tôi mang theo khi đi quay."
          rightSlot={<RecBadge label="MONITOR OS · LIVE" />}
        />

        {/* Retro-Modern Film Monitor Frame */}
        <div className="relative max-w-4xl mx-auto">
          {/* Monitor Outer Bezel (Cool Ice-Blue Frame synced with dinco camera) */}
          <div className="rounded-[28px] bg-[#E2ECFA] border-2 border-[#172542] folder-shadow p-4 sm:p-6">
            {/* Monitor Top Hardware Strip */}
            <div className="flex items-center justify-between mb-3 px-1">
              <div className="flex items-center gap-2 font-mono-file text-[11px] font-bold tracking-[0.14em] text-[#172542]">
                <Film className="w-4 h-4 text-[#1356C8]" />
                <span>DINCO · FIELD MONITOR</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#DC2626] animate-rec-blink" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#1356C8]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#0E84F5]" />
              </div>
            </div>

            {/* Inner Studio Screen (Deep Navy #131E36) */}
            <div className="relative rounded-2xl bg-[#131E36] text-white border-2 border-[#172542] overflow-hidden min-h-[380px] sm:min-h-[400px] flex flex-col">
              {/* OS Top Menu Bar */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-white/[0.06] border-b border-white/10 font-mono-file text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="text-[#38BDF8] font-bold">✦ dinco OS</span>
                  <span className="hidden sm:inline text-white/35">|</span>
                  <span className="hidden sm:inline text-white/75">Quay &amp; Dựng Workspace</span>
                </div>
                <div className="flex items-center gap-3 text-white/65">
                  <span>4K · 24FPS</span>
                  <span className="inline-flex items-center gap-1 text-white/90 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#DC2626]" />
                    REC
                  </span>
                </div>
              </div>

              {/* Screen Desktop Content */}
              <div className="flex-1 p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                {/* App Icons Grid — 2 cols on mobile so labels never aggressively truncate */}
                <div className="md:col-span-6 space-y-5">
                  <div>
                    <div className="font-mono-file text-[11px] uppercase tracking-[0.14em] text-white/75 mb-3">
                      PHẦN MỀM DỰNG PHIM
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {apps
                        .filter((a) => a.category === 'Phần mềm dựng')
                        .map((app) => {
                          const active = app.id === selectedId;
                          return (
                            <button
                              key={app.id}
                              type="button"
                              onClick={() => setSelectedId(app.id)}
                              className={`group flex flex-col items-center justify-center gap-2 p-3 min-h-[96px] rounded-xl border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#1356C8] border-[#93C5FD] text-white shadow-md scale-[1.02]'
                                  : 'bg-white/[0.06] border-white/12 text-white/90 hover:bg-white/12'
                              }`}
                            >
                              <div className="w-11 h-11 rounded-xl bg-white text-[#172542] font-bricolage font-extrabold text-sm flex items-center justify-center shadow-xs shrink-0">
                                {app.shortLabel}
                              </div>
                              <span className="text-xs font-medium text-center leading-tight line-clamp-2">
                                {app.title}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  <div>
                    <div className="font-mono-file text-[11px] uppercase tracking-[0.14em] text-white/75 mb-3">
                      THIẾT BỊ QUAY (GEAR)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {apps
                        .filter((a) => a.category === 'Thiết bị quay')
                        .map((app) => {
                          const active = app.id === selectedId;
                          return (
                            <button
                              key={app.id}
                              type="button"
                              onClick={() => setSelectedId(app.id)}
                              className={`group flex flex-col items-center justify-center gap-2 p-3 min-h-[96px] rounded-xl border transition-all cursor-pointer ${
                                active
                                  ? 'bg-[#1356C8] border-[#93C5FD] text-white shadow-md scale-[1.02]'
                                  : 'bg-white/[0.06] border-white/12 text-white/90 hover:bg-white/12'
                              }`}
                            >
                              <div
                                style={{
                                  backgroundColor: active ? '#FFFFFF' : app.accentColor,
                                  color: active ? '#172542' : '#FFFFFF',
                                }}
                                className="w-11 h-11 rounded-xl flex items-center justify-center shadow-xs shrink-0"
                              >
                                {renderIcon(app.icon)}
                              </div>
                              <span className="text-xs font-medium text-center leading-tight line-clamp-2">
                                {app.title}
                              </span>
                            </button>
                          );
                        })}
                    </div>
                  </div>
                </div>

                {/* In-Screen Interactive Window */}
                <div className="md:col-span-6">
                  <AnimatePresence mode="wait">
                    {selectedApp ? (
                      <motion.div
                        key={selectedApp.id}
                        initial={{ opacity: 0, scale: 0.96, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: -8 }}
                        transition={{ duration: 0.18 }}
                        className="rounded-xl bg-white text-[#172542] border-2 border-[#0E84F5] shadow-xl overflow-hidden"
                      >
                        <div className="flex items-center justify-between px-3.5 py-2.5 bg-[#EAF2FE] border-b border-[#172542]/10">
                          <div className="flex items-center gap-2">
                            <span className="font-mono-file text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#1356C8] text-white">
                              {selectedApp.shortLabel}
                            </span>
                            <span className="font-mono-file text-[11px] font-bold text-[#172542] truncate">
                              {selectedApp.category}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedId(null)}
                            aria-label="Đóng cửa sổ"
                            className="w-10 h-10 -mr-1.5 rounded-lg hover:bg-[#172542]/10 flex items-center justify-center text-[#172542] cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="p-4 sm:p-5 space-y-4">
                          <div>
                            <h3 className="font-bricolage text-xl font-extrabold text-[#172542]">
                              {selectedApp.title}
                            </h3>
                            <p className="text-sm text-[#4B5B78] mt-1.5 leading-relaxed">
                              {selectedApp.summary}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-dashed border-[#172542]/15 space-y-2">
                            <div className="font-mono-file text-[11px] uppercase tracking-wider text-[#4B5B78]">
                              CHI TIẾT / DANH SÁCH
                            </div>
                            <ul className="space-y-1.5">
                              {selectedApp.details.map((item, idx) => (
                                <li
                                  key={idx}
                                  className="flex items-start gap-2 text-xs sm:text-sm text-[#172542]"
                                >
                                  <span className="text-[#0E84F5] font-bold mt-0.5">▸</span>
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="empty"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="rounded-xl border border-dashed border-white/20 p-8 text-center space-y-2 text-white/65"
                      >
                        <Sliders className="w-6 h-6 mx-auto text-[#38BDF8]" />
                        <p className="font-mono-file text-xs">
                          Bấm vào một icon bên trái để mở thông số chi tiết.
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between px-2 font-mono-file text-[11px] text-[#4B5B78]">
              <span>CH · 01 — QUAY &amp; DỰNG SETUP</span>
              <span>BẤM ICON ĐỂ XEM CHI TIẾT</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
