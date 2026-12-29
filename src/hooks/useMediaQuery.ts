import { useEffect, useState } from 'react';

/**
 * Subscribe to a CSS media query. Used only for structural responsive decisions
 * (reordering bands, mobile-only sheets) — never for visual styling, which stays in CSS.
 */
export function useMediaQuery(query: string): boolean {
  const readMatch = () =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false;

  const [matches, setMatches] = useState<boolean>(readMatch);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** Phone portrait / compact layout: < 640px (below Tailwind's `sm`). */
export const PHONE_QUERY = '(max-width: 639px)';
/** Single-column public layout: < 1024px (below Tailwind's `lg`). */
export const COMPACT_LAYOUT_QUERY = '(max-width: 1023px)';
