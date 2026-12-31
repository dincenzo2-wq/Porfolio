import { ArrowUpRight } from 'lucide-react';
import type { AgencyServiceItem, ContactPrefill } from '../../types/portfolio';
import { mapCategoryToInquiryType } from '../../utils/portfolioLogic';
import { Reveal } from '../ui/reveal';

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
    <section id="dich-vu" className="px-5 py-20 sm:px-8 sm:py-24 lg:py-32">
      <div className="mx-auto w-full max-w-[1240px]">
        <Reveal className="mb-12 max-w-[56ch] sm:mb-16">
          <h2 className="type-section text-[#111111]">Dịch vụ</h2>
          <p className="type-body mt-3 text-[var(--app-text-2)]">
            {subtitle ||
              'Chỉ quay hiện trường, nhận source dựng từ xa hoặc trọn gói quay dựng'}
          </p>
        </Reveal>

        <div className="border-t border-[var(--app-border)]">
          {services.map((service, index) => {
            const deliverables = (service.deliverables || []).filter(
              (item) => typeof item === 'string' && item.trim().length > 0
            );
            const timeline = service.timeline?.trim();
            const price = service.startingPrice?.trim();
            const description = service.description?.trim() || '';
            const stepNumber = service.index?.trim() || String(index + 1).padStart(2, '0');

            return (
              <Reveal key={service.id} delay={index * 0.05}>
                <article className="grid grid-cols-1 gap-5 border-b border-[var(--app-border)] py-10 sm:py-12 lg:grid-cols-12 lg:gap-10">
                  <div className="lg:col-span-4">
                    <span className="type-meta tabular-nums font-medium text-[var(--app-text-3)]">
                      {stepNumber}
                    </span>
                    <h3 className="type-title mt-2 text-[#111111]">{service.title}</h3>
                    {price && (
                      <p className="type-small tabular-nums mt-2 font-medium text-[var(--app-text-2)]">
                        {price}
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-5">
                    {description && (
                      <p className="type-body max-w-[52ch] text-[var(--app-text-2)]">
                        {description}
                      </p>
                    )}
                    {deliverables.length > 0 && (
                      <ul className="mt-5 space-y-2.5">
                        {deliverables.map((item, itemIndex) => (
                          <li
                            key={`${service.id}-${itemIndex}`}
                            className="type-small flex items-start gap-2.5 leading-snug text-[var(--app-text-2)]"
                          >
                            <span
                              aria-hidden="true"
                              className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#c9c4bb]"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-col items-start gap-4 lg:col-span-3 lg:items-end">
                    {timeline && (
                      <p className="type-small text-[var(--app-text-3)] lg:text-right">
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
                      className="btn-secondary"
                    >
                      <span>Nhận báo giá</span>
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
