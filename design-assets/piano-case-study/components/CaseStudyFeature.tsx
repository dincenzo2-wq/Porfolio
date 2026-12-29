import { useState, type KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, Play } from 'lucide-react';
import { CASE_STUDIES, type CaseStudy } from '../data/caseStudies';

interface CaseStudyFeatureProps {
  onOpenVideo: (study: CaseStudy) => void;
}

export function CaseStudyFeature({ onOpenVideo }: CaseStudyFeatureProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = CASE_STUDIES.length;
  const active = CASE_STUDIES[activeIndex] || CASE_STUDIES[0];

  if (!active) return null;

  const goTo = (index: number) => {
    setActiveIndex(((index % total) + total) % total);
  };

  const handleTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (index + 1 + total) % total;
    else if (e.key === 'ArrowLeft') next = (index - 1 + total) % total;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = total - 1;

    if (next !== null) {
      e.preventDefault();
      goTo(next);
      const nextStudy = CASE_STUDIES[next];
      if (nextStudy) {
        window.requestAnimationFrame(() => {
          document.getElementById(`case-tab-${nextStudy.id}`)?.focus();
        });
      }
    }
  };

  const indexLabel = String(activeIndex + 1).padStart(2, '0');
  const totalLabel = String(total).padStart(2, '0');
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;
  const prevStudy = CASE_STUDIES[prevIndex] || active;
  const nextStudy = CASE_STUDIES[nextIndex] || active;

  const hasActiveVideo = Boolean(active.videoUrl?.trim());
  const facts = [
    active.client?.trim()
      ? { label: 'Khách hàng', value: active.client.trim(), span: 'lg:col-span-3' }
      : null,
    active.year?.trim()
      ? { label: 'Năm', value: active.year.trim(), span: 'lg:col-span-2' }
      : null,
    active.role?.trim()
      ? { label: 'Vai trò', value: active.role.trim(), span: 'lg:col-span-3' }
      : null,
  ].filter((item): item is { label: string; value: string; span: string } => Boolean(item));
  const deliverables = (active.deliverables || [])
    .map((item) => item.trim())
    .filter(Boolean);

  const posterInner = (
    <>
      <span className="relative block aspect-[16/10] w-full overflow-hidden sm:aspect-video">
        <img
          src={active.videoPoster}
          alt={`Trích đoạn phim ${active.title}`}
          loading="eager"
          decoding="async"
          draggable={false}
          className="h-full w-full object-cover"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-black/10 transition-colors duration-300 group-hover:bg-black/20"
        />
      </span>

      {/* Dossier stamp */}
      <span className="glass-dark absolute right-4 top-4 rotate-[-4deg] rounded-[8px] px-3 py-1.5 font-editorial text-[11px] font-bold uppercase tracking-[0.14em] text-[#f6f6f6] sm:right-6 sm:top-6 sm:text-xs">
        Hồ sơ {indexLabel} · {active.year || totalLabel}
      </span>

      {/* Glass play/label bar */}
      <span className="glass-dark pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-[14px] px-4 py-3 sm:inset-x-6 sm:bottom-6 sm:px-5 sm:py-4">
        <span className="flex min-w-0 items-center gap-3">
          {hasActiveVideo && (
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f6f6f6] text-[#111111]">
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </span>
          )}
          <span className="truncate font-serif-accent text-lg italic leading-none text-[#f6f6f6] sm:text-xl">
            {active.italicLabel}
          </span>
        </span>
        <span className="shrink-0 text-[13px] font-medium text-[#f6f6f6]/75">
          {hasActiveVideo ? 'Xem phim' : 'Bộ ảnh dự án'}
        </span>
      </span>
    </>
  );

  return (
    <div>
      {/* Dossier section heading */}
      <div className="flex flex-col items-center gap-3 pb-6 text-center">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--app-text-3)]">
          Hồ sơ dự án · {totalLabel} câu chuyện
        </div>
        <h2 className="font-editorial text-3xl font-bold leading-[0.94] tracking-[-0.04em] text-[#111111] sm:text-4xl">
          Dự án tiêu biểu
        </h2>
      </div>

      {/* Quick switch: numbered pill per case study */}
      <div
        role="tablist"
        aria-label="Chọn dự án tiêu biểu"
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {CASE_STUDIES.map((study, idx) => {
          const isSelected = idx === activeIndex;
          return (
            <button
              key={study.id}
              id={`case-tab-${study.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls="case-study-panel"
              tabIndex={isSelected ? 0 : -1}
              onClick={() => goTo(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
              className="studio-tab studio-tab--glass"
            >
              <span className="text-[11px] font-semibold tabular-nums opacity-60">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{study.tabLabel}</span>
            </button>
          );
        })}
      </div>

      <div
        id="case-study-panel"
        role="tabpanel"
        aria-labelledby={`case-tab-${active.id}`}
        className="mt-10 sm:mt-12"
      >
        <div key={active.id} className="case-fade">
          {/* Cover spread */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <div className="flex items-end gap-4">
                <span className="font-editorial text-[60px] font-bold leading-[0.76] tracking-[-0.06em] tabular-nums text-[#111111] sm:text-[80px] xl:text-[96px]">
                  {indexLabel}
                </span>
                <div className="pb-1">
                  <div className="font-serif-accent text-lg italic leading-none text-[var(--app-accent)] sm:text-xl">
                    {active.italicLabel}
                  </div>
                  <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                    Hồ sơ {indexLabel} / {totalLabel}
                    {active.client?.trim() ? ` · ${active.client.trim()}` : ''}
                  </div>
                </div>
              </div>
              <h3 className="mt-5 font-editorial text-[46px] font-bold uppercase leading-[0.86] tracking-[-0.055em] text-[#111111] sm:text-[68px] xl:text-[88px]">
                {active.title}
              </h3>
            </div>
            <div className="lg:col-span-4 lg:pb-1">
              <p className="max-w-[44ch] text-[15px] leading-relaxed text-[var(--app-text-2)] sm:text-base">
                {active.summary || active.approach}
              </p>
            </div>
          </div>

          {/* Cover media */}
          <div className="group relative mt-8 overflow-hidden rounded-[20px] bg-[#111111] sm:mt-10">
            {hasActiveVideo ? (
              <button
                type="button"
                onClick={() => onOpenVideo(active)}
                aria-label={`Xem phim ${active.title}`}
                className="block w-full cursor-pointer overflow-hidden text-left"
              >
                {posterInner}
              </button>
            ) : (
              <div className="block w-full overflow-hidden">{posterInner}</div>
            )}
          </div>

          {/* Dossier facts */}
          {facts.length > 0 || deliverables.length > 0 ? (
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-5 border-y border-[var(--app-border)] py-5 sm:mt-6 lg:grid-cols-12">
              {facts.map((fact) => (
                <div key={fact.label} className={`min-w-0 ${fact.span}`}>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                    {fact.label}
                  </div>
                  <div className="mt-1.5 text-[15px] font-medium leading-snug text-[#111111]">
                    {fact.value}
                  </div>
                </div>
              ))}
              {deliverables.length > 0 && (
                <div className="col-span-2 min-w-0 lg:col-span-4">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                    Đầu ra
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {deliverables.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center rounded-[6px] border border-[var(--app-border-strong)] bg-white/50 px-2.5 py-1 text-xs font-medium leading-tight text-[#111111]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="mt-5 border-y border-[var(--app-border)] py-5 text-[12px] font-medium uppercase leading-relaxed tracking-[0.04em] text-[var(--app-text-2)] sm:text-[13px]">
              {active.meta.join(' · ')}
            </p>
          )}

          {/* Large editorial pull quote */}
          <figure className="mx-auto mt-12 max-w-[1120px] text-center sm:mt-16">
            <div aria-hidden="true" className="mx-auto h-8 w-px bg-[rgba(30,30,30,0.16)]" />
            <blockquote className="mt-6 font-editorial text-[26px] font-bold leading-[1.08] tracking-[-0.04em] text-[#111111] sm:text-4xl lg:text-[44px]">
              “{active.pullQuote || active.challenge}”
            </blockquote>
            <figcaption className="mt-5 text-sm font-medium text-[#5c5b5b]">
              — Ghi chú từ hồ sơ dự án
            </figcaption>
          </figure>

          {/* Challenge + Approach */}
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[var(--app-border)] pt-10 sm:mt-16 lg:grid-cols-12 lg:gap-12">
            <section className="lg:col-span-7">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                01 · Thử thách
              </h4>
              <p className="mt-4 max-w-[40ch] font-editorial text-[22px] font-semibold leading-[1.2] tracking-[-0.025em] text-[#111111] sm:text-[28px]">
                {active.challenge}
              </p>
            </section>
            <section className="lg:col-span-5">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                02 · Cách làm
              </h4>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--app-text-2)] sm:text-base">
                {active.approach}
              </p>
            </section>
          </div>

          {/* Detail filmstrip */}
          {active.images.length > 0 && (
            <div className="mt-12 sm:mt-16">
              <div className="flex items-end justify-between gap-4 border-b border-[var(--app-border)] pb-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                    Chi tiết dự án
                  </div>
                  <h4 className="mt-2 font-editorial text-2xl font-bold tracking-[-0.03em] text-[#111111] sm:text-3xl">
                    Khung hình &amp; chất liệu
                  </h4>
                </div>
                <span className="shrink-0 text-sm tabular-nums text-[var(--app-text-3)]">
                  {String(Math.min(active.images.length, 6)).padStart(2, '0')} ảnh
                </span>
              </div>
              <div className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 sm:gap-4">
                {active.images.slice(0, 6).map((image, idx) => (
                  <figure
                    key={`${active.id}-${idx}`}
                    className="group relative aspect-[4/5] w-[168px] shrink-0 snap-start overflow-hidden rounded-[12px] border border-[var(--app-border)] bg-[#e4e4e4] sm:w-[212px]"
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      decoding="async"
                      draggable={false}
                      style={{ objectPosition: image.position || '50% 50%' }}
                      className="showcase-img h-full w-full object-cover"
                    />
                  </figure>
                ))}
              </div>
            </div>
          )}

          {/* Process + Results */}
          <div className="mt-12 grid grid-cols-1 gap-8 border-t border-[var(--app-border)] pt-10 sm:mt-16 lg:grid-cols-12 lg:gap-12">
            <section className="lg:col-span-6">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                Quy trình thực hiện
              </h4>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {active.steps.map((step, idx) => {
                  const Icon = step.icon;
                  return (
                    <div
                      key={step.label}
                      className="flex min-w-0 flex-col gap-3 rounded-[14px] border border-[var(--app-border)] p-4 transition-colors duration-300 hover:border-[var(--app-border-strong)] hover:bg-white"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-editorial text-2xl font-bold leading-none tabular-nums tracking-[-0.03em] text-[var(--app-text-3)]">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <Icon
                          className="h-[18px] w-[18px] shrink-0 text-[#111111]"
                          strokeWidth={1.5}
                        />
                      </div>
                      <span className="text-[13px] font-medium leading-snug text-[#111111]">
                        {step.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="lg:col-span-6">
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                Kết quả bàn giao
              </h4>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {active.results.slice(0, 2).map((result) => (
                  <div
                    key={result.label}
                    className="min-w-0 rounded-[24px] border border-[var(--app-accent-border)] bg-[var(--app-accent-bg)] px-4 py-5 sm:px-6 sm:py-6"
                  >
                    <div className="whitespace-nowrap text-[28px] font-medium leading-none tabular-nums tracking-[-0.03em] text-[var(--app-accent)] sm:text-[38px]">
                      {result.value}
                    </div>
                    <div className="mt-2.5 text-[13px] font-medium leading-snug text-[var(--app-text-2)] sm:text-sm">
                      {result.label}
                    </div>
                  </div>
                ))}
              </div>
              {hasActiveVideo && (
                <button
                  type="button"
                  onClick={() => onOpenVideo(active)}
                  className="btn-studio mt-5"
                >
                  <span className="btn-studio__label">Xem phim đầy đủ</span>
                  <span className="btn-studio__arrow">
                    <Play className="h-4 w-4 fill-current" />
                  </span>
                </button>
              )}
            </section>
          </div>

          {/* Named project navigation */}
          <div className="mt-12 flex items-center justify-between gap-4 border-t border-[var(--app-border)] pt-6 sm:mt-16">
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label={`Dự án trước: ${prevStudy.tabLabel}`}
              className="group flex cursor-pointer items-center gap-3 text-left"
            >
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--app-border-strong)] text-[#111111] transition-colors duration-150 group-hover:bg-[#111111] group-hover:text-[#f6f6f6]">
                <ArrowLeft className="h-4 w-4" />
              </span>
              <span className="hidden flex-col sm:flex">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                  Dự án trước
                </span>
                <span className="text-sm font-medium text-[#111111]">
                  {prevStudy.tabLabel}
                </span>
              </span>
            </button>

            <span className="text-sm font-medium tabular-nums tracking-[0.04em] text-[var(--app-accent)]">
              {indexLabel} / {totalLabel}
            </span>

            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label={`Dự án tiếp theo: ${nextStudy.tabLabel}`}
              className="group flex cursor-pointer items-center gap-3 text-right"
            >
              <span className="hidden flex-col sm:flex">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--app-text-3)]">
                  Dự án tiếp
                </span>
                <span className="text-sm font-medium text-[#111111]">
                  {nextStudy.tabLabel}
                </span>
              </span>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--app-border-strong)] text-[#111111] transition-colors duration-150 group-hover:bg-[#111111] group-hover:text-[#f6f6f6]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
