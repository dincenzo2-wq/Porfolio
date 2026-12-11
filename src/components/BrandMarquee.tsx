import { useMemo } from 'react';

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
      className="w-full bg-[#172542] border-y-2 border-[#172542] py-10 md:py-12 overflow-hidden select-none"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 mb-6 flex items-center justify-center gap-2.5">
        <span
          className="w-2 h-2 rounded-full bg-[#0E84F5] shrink-0"
          aria-hidden="true"
        />
        <span className="font-bricolage text-xs font-bold tracking-[0.06em] text-white/85">
          Đối tác &amp; thương hiệu đã hợp tác
        </span>
      </div>

      <div
        className="brand-marquee-container brand-marquee-mask relative w-full overflow-hidden"
      >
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
                  <span className="inline-flex items-center justify-center h-12 px-1">
                    <img
                      src={logoUrl}
                      alt={`Logo đối tác ${(idx % validLogos.length) + 1}`}
                      className="h-9 md:h-10 w-auto max-w-[165px] object-contain opacity-90 hover:opacity-100 brightness-105 transition-opacity duration-200 select-none"
                      loading="lazy"
                      draggable={false}
                    />
                  </span>
                  <span
                    className="flex items-center mx-7 md:mx-10 text-[#60A5FA]/80 text-xs leading-none select-none shrink-0"
                    aria-hidden="true"
                  >
                    ✦
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
