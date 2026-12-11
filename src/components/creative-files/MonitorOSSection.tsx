import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Compass, Mic, Move, Scissors, Sliders, X } from 'lucide-react';
import type { GearSpecSheetData, SoftwareToolType } from '../../types/portfolio';
import {
  GridSlot,
  RecBadge,
  SectionFileHeader,
  SparkleMark,
  StickerSurface,
} from './TactileProps';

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

/**
 * Backup component synced with DINCO ARCHIVE SYSTEM v1.0 CSS tokens.
 * Intentionally not mounted in App.tsx to avoid duplicating Tab 3 of PersonalDossierSection.
 */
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
        accentColor: idx % 2 === 0 ? 'var(--accent-cobalt)' : 'var(--accent-cobalt-deep)',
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
        title: 'Hệ thống ghi hình',
        category: 'Thiết bị quay',
        accentColor: 'var(--accent-cobalt)',
        summary: 'Hệ thống ghi hình 4K 10-bit gọn nhẹ, linh hoạt trong nhiều điều kiện ánh sáng.',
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
        accentColor: 'var(--accent-cobalt-deep)',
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
        accentColor: 'var(--ink-navy)',
        summary: 'Thu âm rõ tiếng cho phỏng vấn, sự kiện và kiểm soát ánh sáng ngoài trời.',
        details:
          gear?.audioAndLight && gear.audioAndLight.length > 0
            ? gear.audioAndLight
            : ['Micro không dây đôi', 'Filter VND / CPL'],
        icon: 'audio',
      },
    ];

    return [...normalizedTools, ...gearApps];
  }, [tools, gear]);

  const [selectedId, setSelectedId] = useState<string>(apps[0]?.id ?? '');
  const activeApp = apps.find((a) => a.id === selectedId) || apps[0];

  const renderIcon = (icon: OSAppItem['icon']) => {
    switch (icon) {
      case 'camera':
        return <Compass className="w-5 h-5" />;
      case 'gimbal':
        return <Move className="w-5 h-5" />;
      case 'audio':
        return <Mic className="w-5 h-5" />;
      default:
        return <Scissors className="w-5 h-5" />;
    }
  };

  return (
    <section
      id="thiet-bi"
      className="py-[var(--space-xl)] sm:py-[var(--space-2xl)] border-b border-[var(--border-grid)]"
    >
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <SectionFileHeader
          fileCode="FILE 005"
          tag="THIẾT BỊ & PHẦN MỀM"
          title="Bàn công cụ"
          accentWord="thực chiến."
          subtitle="Bộ công cụ phần mềm dựng và thiết bị ghi hình gọn nhẹ luôn sẵn sàng cho mọi dự án."
          rightSlot={<RecBadge label="DINCO · KIT" />}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-[var(--space-lg)] items-stretch">
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-[var(--space-md)] items-stretch">
            {apps.map((app) => {
              const isSelected = activeApp?.id === app.id;
              return (
                <GridSlot key={app.id} className="h-full">
                  <button
                    type="button"
                    onClick={() => setSelectedId(app.id)}
                    className="block w-full h-full text-left cursor-pointer"
                  >
                    <StickerSurface
                      interactive
                      className={`h-full p-4 flex flex-col justify-between gap-3 ${
                        isSelected ? 'bg-[var(--accent-washi)]' : 'bg-[var(--bg-sticker)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          style={{ backgroundColor: app.accentColor }}
                          className="w-9 h-9 rounded-[var(--radius-tag)] text-[var(--bg-sticker)] flex items-center justify-center dinco-meta"
                        >
                          {app.shortLabel}
                        </span>
                        <span className="text-[var(--accent-cobalt)]">
                          {renderIcon(app.icon)}
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="dinco-meta text-[var(--ink-muted)]">
                          {app.category}
                        </div>
                        <div className="font-display font-bold text-sm text-[var(--ink-navy)] line-clamp-2">
                          {app.title}
                        </div>
                      </div>
                    </StickerSurface>
                  </button>
                </GridSlot>
              );
            })}
          </div>

          <div className="lg:col-span-5">
            <AnimatePresence mode="wait">
              {activeApp && (
                <motion.div
                  key={activeApp.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="h-full rounded-[var(--radius-sticker)] bg-[var(--ink-navy)] text-[var(--bg-sticker)] border-2 border-[var(--border-ink)] shadow-[var(--shadow-sticker)] p-6 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-white/15 pb-3">
                      <span className="inline-flex items-center gap-2 dinco-meta text-[var(--accent-washi)]">
                        <Sliders className="w-3.5 h-3.5" />
                        <span>{activeApp.category}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedId(apps[0]?.id ?? '')}
                        aria-label="Đặt lại lựa chọn"
                        className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <h3 className="font-display font-bold text-xl text-[var(--bg-sticker)]">
                      {activeApp.title}
                    </h3>
                    <p className="text-sm text-white/80 leading-relaxed">
                      {activeApp.summary}
                    </p>

                    <ul className="space-y-2 pt-2">
                      {activeApp.details.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs sm:text-sm text-white/90"
                        >
                          <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)] mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-3 border-t border-white/15 dinco-meta text-white/70">
                    dinco · studio kit
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
