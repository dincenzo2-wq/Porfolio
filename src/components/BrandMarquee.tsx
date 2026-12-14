import { useMemo } from 'react';
import { SparkleMark, TornPaperEdge } from './creative-files/TactileProps';

export const DEFAULT_BRAND_MARQUEE: string[] = [
  'DENTSU REDDER',
  'PEPSICO VIETNAM',
  'HAVAS VIETNAM',
  'VINFAST',
  'OGILVY VIETNAM',
  'HEINEKEN SILVER',
  'STUDIO 09',
  'VNG GAMES',
  'TECH IN ASIA',
  'T&A OGILVY',
  "L'OFFICIEL VIETNAM",
  'VIBE NATION',
  'TIGER BEER VIETNAM',
];

interface BrandMarqueeProps {
  showBrandMarquee?: boolean;
  collaboratorsText?: string;
  brands?: string[];
  brandLogos?: string[];
}

export function BrandMarquee({
  showBrandMarquee = true,
  brandLogos,
}: BrandMarqueeProps) {
  const validLogos = useMemo(
    () => (brandLogos || []).filter((u) => typeof u === 'string' && u.trim().length > 0),
    [brandLogos]
  );
  const hasLogos = validLogos.length > 0;

  const displayLogos = useMemo(() => {
    if (validLogos.length === 0) return [];
    let result = [...validLogos];
    while (result.length < 8) {
      result = [...result, ...validLogos];
    }
    return result;
  }, [validLogos]);

  if (showBrandMarquee === false || !hasLogos) {
    return null;
  }

  return (
    <section
      aria-label="Thương hiệu và Agency đã hợp tác"
      className="w-full overflow-hidden select-none my-4"
    >
      {/* Top hand-torn black paper edge with exposed white fiber */}
      <TornPaperEdge position="top" />

      <div className="w-full bg-[var(--bg-torn-black)] py-10 md:py-12">
        <div className="max-w-6xl mx-auto px-[var(--space-md)] sm:px-[var(--space-lg)] mb-6 flex items-center justify-center gap-2">
          <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)]" />
          <span className="dinco-meta text-white/90">
            Đối tác &amp; thương hiệu đã hợp tác
          </span>
          <SparkleMark className="w-3.5 h-3.5 text-[var(--accent-washi)]" />
        </div>

        <div className="brand-marquee-container brand-marquee-mask relative w-full overflow-hidden">
          <div className="flex w-max animate-brand-marquee">
            {[0, 1].map((copyIdx) => (
              <div
                key={copyIdx}
                aria-hidden={copyIdx > 0}
                className="flex shrink-0 items-center"
              >
                {displayLogos.map((logoUrl, idx) => (
                  <span
                    key={`${copyIdx}-${logoUrl}-${idx}`}
                    className="inline-flex items-center shrink-0"
                  >
                    {/* Uniform 40px logo height, bright crisp white on Torn Black Paper (#111317) */}
                    <span className="inline-flex items-center justify-center h-10 px-1">
                      <img
                        src={logoUrl}
                        alt={`Logo đối tác ${(idx % validLogos.length) + 1}`}
                        className="h-10 w-auto max-w-[160px] object-contain dinco-brand-logo--light select-none"
                        loading="lazy"
                        draggable={false}
                      />
                    </span>
                    <SparkleMark className="w-3 h-3 mx-7 md:mx-10 text-[var(--accent-washi)]/60" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom hand-torn black paper edge with exposed white fiber */}
      <TornPaperEdge position="bottom" />
    </section>
  );
}
