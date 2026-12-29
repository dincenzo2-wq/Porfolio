import { useMemo } from 'react';
import type { SiteBrandingData } from '../types/portfolio';
import {
  autoCropSvgViewBox,
  cleanSvgWhiteBackground,
  getLogoShadowClass,
  invertSvgColors,
  svgToDataUrl,
} from '../utils/brandingLogic';

interface BrandLogoProps {
  branding?: SiteBrandingData;
  /** Target rendered height in px. Defaults to `branding.logoHeight` (24px). */
  height?: number;
  className?: string;
}

/**
 * Renders the logo configured in `/admin` → Thương hiệu (`logoDataUrl` or `logoSvg`)
 * safely via `<img>` data URL, with a clean monogram fallback when empty.
 */
export function BrandLogo({ branding, height, className = '' }: BrandLogoProps) {
  const resolvedHeight = Math.max(16, Math.round(height ?? branding?.logoHeight ?? 24));

  const logoSrc = useMemo(() => {
    const dataUrl = branding?.logoDataUrl?.trim();
    if (dataUrl) return dataUrl;

    const rawSvg = branding?.logoSvg?.trim();
    if (!rawSvg) return null;

    let svg = rawSvg;
    if (branding?.autoRemoveWhiteBg !== false) {
      svg = cleanSvgWhiteBackground(svg);
    }
    svg = autoCropSvgViewBox(svg);
    if (branding?.invertNavbarColor !== false) {
      svg = invertSvgColors(svg, '#FFFFFF');
    }
    return svgToDataUrl(svg);
  }, [
    branding?.logoDataUrl,
    branding?.logoSvg,
    branding?.autoRemoveWhiteBg,
    branding?.invertNavbarColor,
  ]);

  if (!logoSrc) {
    const fallbackText = (branding?.brandName || 'QV')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'QV';

    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center font-semibold leading-none tracking-tight text-white ${className}`}
        style={{ height: resolvedHeight, minWidth: resolvedHeight, fontSize: Math.max(12, Math.round(resolvedHeight * 0.56)) }}
      >
        {fallbackText}
      </span>
    );
  }

  return (
    <img
      src={logoSrc}
      alt=""
      draggable={false}
      className={`block w-auto max-w-full shrink-0 object-contain ${getLogoShadowClass(branding?.logoShadow)} ${className}`.trim()}
      style={{ height: resolvedHeight }}
    />
  );
}
