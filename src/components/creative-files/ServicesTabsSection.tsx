import { ArrowUpRight } from 'lucide-react';
import type { AgencyServiceItem, ContactPrefill } from '../../types/portfolio';
import { mapCategoryToInquiryType } from '../../utils/portfolioLogic';

interface ServicesTabsSectionProps {
  services: AgencyServiceItem[];
  subtitle?: string;
  onOpenContact: (prefill?: ContactPrefill) => void;
}

export function ServicesTabsSection({
  services,
  subtitle,
  onOpenContact,
}: ServicesTabsSectionProps) {
  if (!services || services.length === 0) return null;

  return (
    <section id="dich-vu" className="bg-[var(--app-bg)] px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
      <div className="mx-auto w-full max-w-[1200px]">
        <div className="mb-12 max-w-[56ch] sm:mb-14">
          <h2 className="type-section text-white">Dịch vụ</h2>
          <p className="type-body mt-3 text-[var(--app-text-2)]">
            {subtitle ||
              'Chỉ quay hiện trường, nhận source dựng từ xa hoặc trọn gói quay dựng'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
          {services.map((service, index) => {
            const deliverables = (service.deliverables || []).filter(
              (item) => typeof item === 'string' && item.trim().length > 0
            );
            const timeline = service.timeline?.trim();
            const price = service.startingPrice?.trim();
            const description = service.description?.trim() || '';
            const stepNumber = service.index?.trim() || String(index + 1).padStart(2, '0');

            return (
              <div key={service.id} className="h-full">
              <article
                className="flex h-full flex-col rounded-[12px] border border-[var(--app-border)] bg-[var(--app-surface)] p-6 transition-colors duration-200 hover:border-[var(--app-border-strong)] sm:p-7 lg:p-8"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="type-meta tabular-nums font-semibold tracking-wider text-[var(--app-text-3)]">
                    {stepNumber}
                  </span>
                  {price && (
                    <span className="type-meta tabular-nums text-[var(--app-text-3)]">
                      {price}
                    </span>
                  )}
                </div>

                <h3 className="type-title mt-5 text-white md:min-h-[4.1rem]">{service.title}</h3>

                {description && (
                  <p className="type-body mt-3 text-[var(--app-text-2)] md:min-h-[5rem]">
                    {description}
                  </p>
                )}

                {deliverables.length > 0 && (
                  <ul className="mt-6 space-y-3 border-t border-[var(--app-border)] pt-6">
                    {deliverables.map((item, itemIndex) => (
                      <li
                        key={`${service.id}-${itemIndex}`}
                        className="type-small flex items-start gap-2.5 leading-snug text-[var(--app-text-2)]"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--app-text-3)]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto pt-8">
                  {timeline && (
                    <p className="type-small mb-4 border-t border-[var(--app-border)] pt-4 text-[var(--app-text-3)]">
                      {timeline}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      onOpenContact({
                        projectType: mapCategoryToInquiryType(service.title),
                        brief: `Mình quan tâm gói: ${service.title}${
                          service.startingPrice ? ` (${service.startingPrice})` : ''
                        }.\n`,
                      })
                    }
                    className="btn-secondary w-full"
                  >
                    <span>Nhận báo giá</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
