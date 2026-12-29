import type { StillsItem } from '../types/portfolio';

export const MAX_HERO_STILLS = 7;

const CATEGORY_RULES: Array<[string, RegExp]> = [
  ['automotive', /(automotive|headlights?|xe hơi|car silhouette)/i],
  ['fashion', /(fashion|lookbook|thời trang|thoi trang|campaign|twilight smile)/i],
  ['product', /(product|atelier|glass|amber|macro|sản phẩm|san pham)/i],
  ['architecture', /(architect|sunbeam|doorway|interior|kiến trúc|kien truc)/i],
  ['event', /(concert|event|recap|aftermovie|sự kiện|su kien|crimson)/i],
  ['motion', /(motion|graphic|visual effects|vfx|after effects|animation|3d title)/i],
  ['stage', /(monochrome|stage|performance|studio lighting)/i],
  ['brand', /(brand|highland|mist|cinematography|thương hiệu|thuong hieu)/i],
  ['tvc', /(tvc|commercial|quảng cáo|quang cao|neon)/i],
];

function classifyStill(still: StillsItem): string {
  const text = `${still.title || ''} ${still.alt || ''} ${still.src || ''}`;
  for (const [category, pattern] of CATEGORY_RULES) {
    if (pattern.test(text)) return category;
  }
  return 'other';
}

/** Normalized project/shoot key so near-duplicate frames from one shoot group together. */
function seriesKey(still: StillsItem): string {
  let value = (still.title || still.alt || still.src || '').toLowerCase();
  value = value.split('/').pop() || value;
  value = value.replace(/\.[a-z0-9]{2,5}$/i, '');
  value = value.replace(/\b\d{10,}_[a-z0-9]{4,8}_?/g, ' ');
  value = value.replace(/\b\d{10,}\b/g, ' ');
  value = value.replace(/frame[_\s-]*\d+s?/g, ' ');
  value = value.replace(/view[_\s-]*[\d_\s-]+/g, 'view');
  value = value.replace(/\b(?=[a-z0-9]*\d)[a-z0-9]{5,8}\b/g, ' ');
  value = value.replace(/[^a-z0-9à-ỹ]+/gi, ' ').trim();
  return value || still.id;
}

const validStills = (stills: StillsItem[]) =>
  (stills || []).filter((still) => typeof still?.src === 'string' && still.src.trim().length > 0);

/**
 * Picks up to 7 frames for the hero ribbon.
 * - If the editor explicitly marks frames with `heroFeatured`, those win (in list order).
 * - Otherwise pick round-robin across visual categories, de-duplicating frames
 *   from the same shoot/project, so the first seven uploaded wedding frames
 *   cannot monopolize the hero when more varied work exists.
 */
export function curateHeroStills(
  stills: StillsItem[],
  max = MAX_HERO_STILLS
): StillsItem[] {
  const valid = validStills(stills);
  if (valid.length === 0 || max <= 0) return [];

  const featured = valid.filter((still) => still.heroFeatured);
  if (featured.length > 0) return featured.slice(0, max);

  const order = new Map(valid.map((still, index) => [still.id, index]));
  const buckets = new Map<string, StillsItem[]>();

  for (const still of valid) {
    const category = classifyStill(still);
    if (!buckets.has(category)) buckets.set(category, []);
    buckets.get(category)!.push(still);
  }

  // Keep one candidate per series inside each category.
  const dedupedBuckets = new Map<string, StillsItem[]>();
  for (const [category, items] of buckets) {
    const seenSeries = new Set<string>();
    const unique: StillsItem[] = [];
    for (const item of items) {
      const key = seriesKey(item);
      if (seenSeries.has(key)) continue;
      seenSeries.add(key);
      unique.push(item);
    }
    dedupedBuckets.set(category, unique);
  }

  const selected: StillsItem[] = [];
  const usedIds = new Set<string>();
  const take = (item: StillsItem) => {
    if (selected.length >= max || usedIds.has(item.id)) return;
    usedIds.add(item.id);
    selected.push(item);
  };

  const bucketKeys = Array.from(dedupedBuckets.keys());
  const MAX_PER_BUCKET = 2;

  // Round-robin across categories so no single format dominates the ribbon.
  for (let round = 0; round < MAX_PER_BUCKET && selected.length < max; round += 1) {
    for (const key of bucketKeys) {
      if (selected.length >= max) break;
      const candidate = dedupedBuckets.get(key)?.[round];
      if (candidate) take(candidate);
    }
  }

  // If there are fewer varied categories than slots, fill from the remaining list.
  if (selected.length < max) {
    for (const item of valid) {
      if (selected.length >= max) break;
      take(item);
    }
  }

  return selected.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}
