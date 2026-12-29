/**
 * Compatibility metadata for partner logos uploaded before `brandLogoNames` existed.
 *
 * The live CMS stores logos as data URLs. Matching by the tail of the stored URL — never by
 * position — lets the public band and `/admin` show the right partner names immediately,
 * without risking a wrong name if the upload order changes. New uploads carry editable names.
 */
const LEGACY_PARTNER_LOGO_NAMES: Array<{ signature: string; name: string }> = [
  { signature: 'dpR0K0jv0Et0F/5q2cwyzH7M5TDW+Jbzv8MRNJUcehQAAAA=', name: 'TABLEKING' },
  { signature: 'qeDRg3/+bmssdedpmUcyMwahMT0pHMEt3OQFVgPNAAAAAAA=', name: 'Lotus Wedding House' },
  { signature: 'ciIRcE6ODFNlYMPhS+fyjfmVahLpQn4PgFTAlBm5CAAAAAAA', name: 'Nha Khoa Trồng Răng Sài Gòn' },
  { signature: 'uk7b6AVCRkdHM05gsi48s4yO4hMmJ7fQ+SdbhNlHlTQAAAA=', name: 'CAM' },
  { signature: '3vDuqrVIIxa3vvf0GuPuR0uwfTzMV0nKNgAODN0cAAAAAAAA', name: 'Dove' },
];

export function resolveLegacyPartnerLogoName(url: string): string {
  const value = (url || '').trim();
  if (!value) return '';
  return LEGACY_PARTNER_LOGO_NAMES.find(({ signature }) => value.endsWith(signature))?.name ?? '';
}

/**
 * Keeps `brandLogos` and `brandLogoNames` aligned: drops empty URLs together with their
 * names and fills missing names from the legacy signature map when available.
 */
export function normalizePartnerLogos(
  logos?: unknown,
  names?: unknown
): { brandLogos: string[]; brandLogoNames: string[] } {
  const logoList = Array.isArray(logos) ? logos : [];
  const nameList = Array.isArray(names) ? names : [];
  const brandLogos: string[] = [];
  const brandLogoNames: string[] = [];

  logoList.forEach((rawUrl, index) => {
    const url = typeof rawUrl === 'string' ? rawUrl.trim() : '';
    if (!url) return;
    const providedName = typeof nameList[index] === 'string' ? nameList[index].trim() : '';
    brandLogos.push(url);
    brandLogoNames.push(providedName || resolveLegacyPartnerLogoName(url));
  });

  return { brandLogos, brandLogoNames };
}
