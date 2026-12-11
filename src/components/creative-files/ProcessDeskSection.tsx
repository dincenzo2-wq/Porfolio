import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { MaskingTape, PushPin, SectionFileHeader } from './TactileProps';

const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Nhận yêu cầu & Báo giá',
    subtitle: 'thống nhất rõ ngay từ đầu',
    desc: 'Trao đổi mục tiêu video, phong cách mong muốn, thời lượng và deadline để chốt báo giá minh bạch theo từng hạng mục.',
    tags: 'brief · báo giá · lịch quay',
    rotate: -1.5,
    pinColor: 'cobalt' as const,
  },
  {
    num: '02',
    title: 'Quay phim / Nhận source',
    subtitle: 'ghi hình gọn gàng, chắc khung',
    desc: 'Đi quay trực tiếp với thiết bị gọn nhẹ theo shotlist đã chốt, hoặc nhận toàn bộ file gốc từ xa qua Drive/Cloud để bắt tay dựng.',
    tags: 'shotlist · ghi hình · source',
    rotate: 1.5,
    pinColor: 'azure' as const,
  },
  {
    num: '03',
    title: 'Dựng & Chỉnh sửa',
    subtitle: 'chắc nhịp, đúng cảm xúc',
    desc: 'Cắt dựng mạch câu chuyện, ghép nhạc, hiệu ứng âm thanh, chạy chữ cơ bản và gửi bản dựng nháp trong 24–48 giờ để bạn góp ý.',
    tags: 'offline cut · feedback · tinh chỉnh',
    rotate: -1,
    pinColor: 'cobalt' as const,
  },
  {
    num: '04',
    title: 'Bàn giao thành phẩm',
    subtitle: 'đúng định dạng, sẵn sàng đăng',
    desc: 'Xuất file chất lượng cao chuẩn ngang 16:9 và dọc 9:16 theo đúng nền tảng đăng tải, lưu trữ backup an toàn sau bàn giao.',
    tags: 'master 4k · 16:9 & 9:16 · backup',
    rotate: 1.5,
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
    <section id="quy-trinh" className="py-16 sm:py-24 border-b border-[#172542]/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-10">
        <SectionFileHeader
          fileCode="FILE 005"
          tag="QUY TRÌNH QUAY DỰNG"
          title="QUY TRÌNH"
          accentWord="rõ ràng."
          subtitle={
            canDrag
              ? '4 bước gọn gàng giúp dự án đi từ ý tưởng đến file hoàn thiện. Bạn có thể kéo nhẹ các tờ ghi chú trên bàn.'
              : '4 bước gọn gàng giúp dự án đi từ ý tưởng đến file hoàn thiện nhanh chóng và đúng hẹn.'
          }
          rightSlot={
            <span className="font-bricolage text-xs font-bold text-[#4B5B78] px-3 py-1.5 rounded-full bg-white border border-[#172542]/12">
              4 bước thực chiến
            </span>
          }
        />

        <div
          ref={deskRef}
          className="relative rounded-2xl bg-[#EAF2FE]/75 border border-[#1356C8]/15 p-5 sm:p-8 md:p-10"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                drag={canDrag}
                dragConstraints={deskRef}
                dragElastic={0.15}
                whileDrag={canDrag ? { scale: 1.04, zIndex: 30, cursor: 'grabbing' } : undefined}
                whileHover={canDrag ? { y: -4 } : undefined}
                style={{
                  rotate: canDrag ? step.rotate : 0,
                  touchAction: canDrag ? 'none' : 'pan-y',
                }}
                className={`relative rounded-xl bg-white border border-[#172542]/15 paper-card-shadow p-5 pt-7 flex flex-col justify-between min-h-[240px] ${
                  canDrag ? 'cursor-grab select-none' : ''
                }`}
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
                    <span className="inline-block font-bricolage text-sm font-extrabold text-[#1356C8] tabular-nums">
                      {step.num}
                    </span>
                    <div className="text-xs text-[#4B5B78] font-medium truncate">
                      {step.subtitle}
                    </div>
                  </div>
                  <h3 className="font-bricolage text-lg font-extrabold text-[#172542] leading-snug lg:min-h-[3.25rem]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4B5B78] leading-relaxed">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-dashed border-[#172542]/12 text-xs font-medium text-[#4B5B78]">
                  {step.tags}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#DBEAFE] border border-[#1356C8]/25 text-xs font-medium text-[#172542] shadow-xs">
              <span aria-hidden="true" className="text-[#1356C8]">✦</span>
              <span>“Luôn sao lưu source 2 nơi ngay sau khi đóng máy!”</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
