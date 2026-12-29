import { Reveal } from '../ui/reveal';

const PROCESS_STEPS = [
  {
    title: 'Nhận yêu cầu & Báo giá',
    desc: 'Trao đổi mục tiêu video, phong cách mong muốn, thời lượng và deadline để báo giá theo từng hạng mục.',
  },
  {
    title: 'Quay phim / Nhận source',
    desc: 'Quay trực tiếp với thiết bị gọn nhẹ theo shotlist đã chốt, hoặc nhận file gốc qua Drive/Cloud để bắt đầu dựng.',
  },
  {
    title: 'Dựng & Chỉnh sửa',
    desc: 'Cắt dựng mạch câu chuyện, ghép nhạc, hiệu ứng âm thanh, chạy chữ cơ bản và gửi bản dựng nháp để bạn góp ý.',
  },
  {
    title: 'Bàn giao thành phẩm',
    desc: 'Xuất file theo chuẩn từng nền tảng đăng tải và gửi link tải.',
  },
];

export function ProcessDeskSection() {
  return (
    <section id="quy-trinh" className="bg-black px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
      <div className="mx-auto w-full max-w-[1200px]">
        <Reveal className="mb-10 max-w-[54ch] sm:mb-12">
          <h2 className="type-section text-white">Quy trình làm việc</h2>
        </Reveal>

        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal delay={0.06} className="lg:col-span-7">
          <ol className="divide-y divide-white/10 border-y border-white/10">
            {PROCESS_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-2 py-6 sm:flex-row sm:items-start sm:gap-6 sm:py-7"
              >
                <span className="type-meta tabular-nums shrink-0 font-semibold text-[var(--app-text-3)] sm:pt-1">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="type-subtitle text-white">{step.title}</h3>
                  <p className="type-body mt-2 max-w-[54ch] text-[var(--app-text-2)]">
                    {step.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          </Reveal>

          <Reveal delay={0.12} className="lg:col-span-5 lg:sticky lg:top-28">
            <aside className="rounded-[20px] border border-white/10 bg-[#0f0f10] p-6 sm:p-7">
              <p className="type-lead text-white">
                Từ nhận brief đến lúc gửi file cuối
              </p>
              <p className="type-small mt-3 leading-relaxed text-[var(--app-text-2)]">
                Duyệt bản dựng nháp trực tiếp theo từng vòng góp ý trước khi xuất bản cuối đúng tỷ lệ 16:9 hoặc 9:16.
              </p>

              <dl className="mt-6 space-y-4 border-t border-white/10 pt-5">
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="type-meta text-[var(--app-text-3)]">Phản hồi nháp</dt>
                  <dd className="type-small tabular-nums font-medium text-white">Theo mốc thống nhất</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="type-meta text-[var(--app-text-3)]">Định dạng bàn giao</dt>
                  <dd className="type-small tabular-nums font-medium text-white">16:9 &amp; 9:16</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="type-meta text-[var(--app-text-3)]">Hình thức nhận việc</dt>
                  <dd className="type-small font-medium text-white">On-set &amp; Remote</dd>
                </div>
              </dl>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
