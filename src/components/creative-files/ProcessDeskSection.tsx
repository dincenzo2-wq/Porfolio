import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  GridSlot,
  MaskingTape,
  PushPin,
  SectionFileHeader,
  SparkleMark,
  StickerSurface,
} from './TactileProps';

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Nhận yêu cầu & Báo giá',
    subtitle: 'thống nhất rõ ngay từ đầu',
    desc: 'Trao đổi mục tiêu video, phong cách mong muốn, thời lượng và deadline để chốt báo giá minh bạch theo từng hạng mục.',
    tags: 'brief · báo giá · lịch quay',
    pinColor: 'cobalt' as const,
  },
  {
    num: '02',
    title: 'Quay phim / Nhận source',
    subtitle: 'ghi hình gọn gàng, chắc khung',
    desc: 'Đi quay trực tiếp với thiết bị gọn nhẹ theo shotlist đã chốt, hoặc nhận toàn bộ file gốc từ xa qua Drive/Cloud để bắt tay dựng.',
    tags: 'shotlist · ghi hình · source',
    pinColor: 'azure' as const,
  },
  {
    num: '03',
    title: 'Dựng & Chỉnh sửa',
    subtitle: 'chắc nhịp, đúng cảm xúc',
    desc: 'Cắt dựng mạch câu chuyện, ghép nhạc, hiệu ứng âm thanh, chạy chữ cơ bản và gửi bản dựng nháp trong 24–48 giờ để bạn góp ý.',
    tags: 'offline cut · feedback · tinh chỉnh',
    pinColor: 'cobalt' as const,
  },
  {
    num: '04',
    title: 'Bàn giao thành phẩm',
    subtitle: 'đúng định dạng, sẵn sàng đăng',
    desc: 'Xuất file chất lượng cao chuẩn ngang 16:9 và dọc 9:16 theo đúng nền tảng đăng tải, lưu trữ backup an toàn sau bàn giao.',
    tags: 'master 4k · 16:9 & 9:16 · backup',
    pinColor: 'azure' as const,
  },
];

export function ProcessDeskSection() {
  const deskRef = useRef<HTMLDivElement>(null);
  // Only enable pointer-drag on fine-pointer desktop devices so mobile vertical touch scroll is NEVER blocked
  const [canDrag, setCanDrag] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setCanDrag(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return (
    <section
      id="quy-trinh"
      className="py-[var(--space-xl)] sm:py-[var(--space-2xl)] border-b border-[var(--border-grid)]"
    >
      <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] space-y-10">
        <SectionFileHeader
          fileCode="FILE 005"
          tag="QUY TRÌNH QUAY DỰNG"
          title="Quy trình"
          accentWord="rõ ràng."
          subtitle={
            canDrag
              ? '4 bước gọn gàng giúp dự án đi từ ý tưởng đến file hoàn thiện. Bạn có thể kéo nhẹ các tờ ghi chú trên bàn.'
              : '4 bước gọn gàng giúp dự án đi từ ý tưởng đến file hoàn thiện nhanh chóng và đúng hẹn.'
          }
          rightSlot={
            <span className="dinco-meta text-[var(--ink-navy)] px-3 py-1.5 rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] border-2 border-[var(--border-ink)]">
              4 bước thực chiến
            </span>
          }
        />

        <div
          ref={deskRef}
          className="relative rounded-[var(--radius-sticker)] bg-[var(--accent-washi)]/60 border-2 border-[var(--border-ink)] p-4 sm:p-7 md:p-9"
        >
          {/* Equal height cards (items-stretch) wrapped in GridSlot + StickerSurface */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[var(--space-lg)] items-stretch">
            {PROCESS_STEPS.map((step, idx) => (
              <GridSlot key={step.num} className="h-full">
                <motion.div
                  drag={canDrag}
                  dragConstraints={deskRef}
                  dragElastic={0.15}
                  whileDrag={
                    canDrag ? { scale: 1.03, zIndex: 30, cursor: 'grabbing' } : undefined
                  }
                  style={{
                    touchAction: canDrag ? 'none' : 'pan-y',
                  }}
                  className={`h-full ${canDrag ? 'cursor-grab select-none' : ''}`}
                >
                  <StickerSurface
                    interactive
                    className="relative h-full p-5 pt-7 flex flex-col justify-between min-h-[250px]"
                  >
                    {idx % 2 === 0 ? (
                      <PushPin
                        color={step.pinColor}
                        className="w-6 h-6 absolute -top-3 left-1/2 -translate-x-1/2"
                      />
                    ) : (
                      <MaskingTape
                        className="absolute -top-3 left-1/2 -translate-x-1/2"
                        rotation={idx === 1 ? '-4deg' : '3deg'}
                      />
                    )}

                    <div className="space-y-3">
                      <div className="space-y-1">
                        <span className="dinco-meta text-[var(--accent-cobalt)]">
                          BƯỚC {step.num}
                        </span>
                        <div className="text-xs text-[var(--ink-muted)] font-semibold truncate">
                          {step.subtitle}
                        </div>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--ink-navy)] leading-snug">
                        {step.title}
                      </h3>
                      <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                        {step.desc}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-dashed border-[var(--border-grid)] dinco-meta text-[var(--ink-muted)]">
                      {step.tags}
                    </div>
                  </StickerSurface>
                </motion.div>
              </GridSlot>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[var(--radius-tag)] bg-[var(--bg-paper)] border-2 border-[var(--border-ink)] shadow-[2px_2px_0px_var(--ink-navy)]">
              <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
              <span className="dinco-handnote">
                “Luôn sao lưu source 2 nơi ngay sau khi đóng máy!”
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
