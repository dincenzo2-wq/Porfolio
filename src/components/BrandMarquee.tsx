import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pause, Play } from 'lucide-react';
import { Reveal } from './ui/reveal';
import { normalizePartnerLogos } from '../utils/partnerLogos';

const FALLBACK_QUOTE =
  'Khung hình rõ ý, nhịp dựng đúng cảm xúc và giao đúng hẹn';

interface PartnerLogosBandProps {
  showBrandMarquee?: boolean;
  brandLogos?: string[];
  brandLogoNames?: string[];
  /** Optional captions below each plate. Off by default so many brands can sit in one rail. */
  showNames?: boolean;
}

interface ManifestoAuroraBandProps {
  manifestoQuote?: string;
  authorName?: string;
}

interface BrandMarqueeProps extends PartnerLogosBandProps, ManifestoAuroraBandProps {
  collaboratorsText?: string;
  brands?: string[];
}

function formatAuthor(raw?: string): string {
  const value = (raw || '').trim() || 'Trần Quốc Vinh';
  const letters = value.replace(/[^A-Za-zÀ-ỹ]/g, '');
  const isCaps =
    letters.length > 0 && letters === letters.toUpperCase() && letters !== letters.toLowerCase();
  if (!isCaps) return value;
  return value
    .toLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase());
}

/** White emphasis on the core promise inside the full-bleed aurora band. */
function renderQuote(quote: string): ReactNode {
  const match = quote.match(/đúng hẹn/i) || quote.match(/đúng cảm xúc/i);
  if (!match || match.index === undefined) return quote;
  const start = match.index;
  const end = start + match[0].length;
  return (
    <>
      <span className="text-[var(--app-text-2)]">{quote.slice(0, start)}</span>
      <span className="font-semibold text-white">{quote.slice(start, end)}</span>
      <span className="text-[var(--app-text-2)]">{quote.slice(end)}</span>
    </>
  );
}

export function getLogoWallColsClass(count: number): string {
  if (count <= 1) return 'grid-cols-1';
  if (count === 2) return 'grid-cols-2';
  if (count === 3 || count === 6 || count === 9) return 'grid-cols-2 sm:grid-cols-3';
  if (count === 4 || count === 7 || count === 8) return 'grid-cols-2 sm:grid-cols-4';
  // Five logos keep two columns (with a centered full-width fifth cell) until the 5-up desktop row.
  if (count === 5) return 'grid-cols-2 lg:grid-cols-5';
  return 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';
}

/** Lets an odd final logo span the full row instead of leaving an empty grid cell beside it. */
export function getLogoCellOrphanClass(index: number, count: number): string {
  if (index !== count - 1) return '';
  if (count === 5) return 'col-span-2 lg:col-span-1';
  if (count > 2 && count % 2 === 1) return 'col-span-2 sm:col-span-1';
  return '';
}

const INITIAL_VISIBLE_LOGOS = 15;

/** Detects legacy transparent pure-white marks so they invert to dark ink on white tiles.
 *  Samples at 128px wide: thin white strokes (e.g. engraved wordmarks) vanish at 16px. */
function isTransparentWhiteLogo(img: HTMLImageElement): boolean {
  if (!img.naturalWidth || !img.naturalHeight) return false;
  try {
    const scale = Math.min(1, 128 / img.naturalWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparentCount = 0;
    let visibleCount = 0;
    let darkCount = 0;
    let lumSum = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) {
        transparentCount += 1;
        continue;
      }
      const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      visibleCount += 1;
      lumSum += lum;
      if (lum < 180) darkCount += 1;
    }
    if (transparentCount === 0 || visibleCount === 0) return false;
    return lumSum / visibleCount > 200 && darkCount / visibleCount < 0.02;
  } catch {
    return false;
  }
}

/** Crops away uniform padding baked into a logo file — transparent margins, a white/near-white
 *  JPG background, or a solid-color tile with a small centered mark — so the artwork fills
 *  its cell at a readable size. Colors are never touched; only the surrounding empty field
 *  is removed. Returns null when the artwork already fills the frame, or canvas access fails. */
function getCroppedLogo(
  img: HTMLImageElement
): { src: string; ratio: number; bboxHPct: number } | null {
  if (!img.naturalWidth || !img.naturalHeight) return null;
  try {
    const maxSide = 512;
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    // Background reference: average of the four corners.
    let bgR = 0;
    let bgG = 0;
    let bgB = 0;
    let bgA = 0;
    const cornerPoints: Array<[number, number]> = [
      [0, 0],
      [w - 1, 0],
      [0, h - 1],
      [w - 1, h - 1],
    ];
    for (const [cx, cy] of cornerPoints) {
      const i = (cy * w + cx) * 4;
      bgR += data[i];
      bgG += data[i + 1];
      bgB += data[i + 2];
      bgA += data[i + 3];
    }
    bgR /= 4;
    bgG /= 4;
    bgB /= 4;
    bgA /= 4;
    const hasOpaqueBg = bgA >= 24;

    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (data[i + 3] < 24) continue;
        if (hasOpaqueBg) {
          const distance =
            Math.abs(data[i] - bgR) + Math.abs(data[i + 1] - bgG) + Math.abs(data[i + 2] - bgB);
          if (distance < 48) continue;
        }
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (maxX < 0) return null;

    const pad = Math.max(2, Math.round(Math.max(w, h) * 0.02));
    const x0 = Math.max(0, minX - pad);
    const y0 = Math.max(0, minY - pad);
    const x1 = Math.min(w - 1, maxX + pad);
    const y1 = Math.min(h - 1, maxY + pad);
    const cropW = x1 - x0 + 1;
    const cropH = y1 - y0 + 1;
    // Already tight: keep the original file untouched.
    if (cropW >= w * 0.94 && cropH >= h * 0.94) return null;

    const out = document.createElement('canvas');
    out.width = cropW;
    out.height = cropH;
    const outCtx = out.getContext('2d');
    if (!outCtx) return null;
    outCtx.drawImage(canvas, x0, y0, cropW, cropH, 0, 0, cropW, cropH);
    return {
      src: out.toDataURL('image/png'),
      ratio: cropW / cropH,
      bboxHPct: ((maxY - minY + 1) / h) * 100,
    };
  } catch {
    return null;
  }
}

/** Samples the four corners of a logo image to detect whether it has a solid opaque
 *  background (e.g. crimson TABLEKING box or light grey Lotus JPG) so the 1:1 badge
 *  inherits that exact edge color instead of showing an ugly mismatched inner rectangle. */
function sampleCornerBackground(img: HTMLImageElement): string | null {
  if (!img.naturalWidth || !img.naturalHeight) return null;
  try {
    const scale = Math.min(1, 128 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    const { data } = ctx.getImageData(0, 0, w, h);

    // Sample slightly inset mid-edges (and slightly deeper corner points) so rounded-square
    // avatars like CAM report their actual blush-pink fill instead of outside white corners.
    const inset = Math.min(6, Math.max(2, Math.floor(Math.min(w, h) * 0.08)));
    const coords: Array<[number, number]> = [
      [inset, Math.floor(h / 2)],
      [w - 1 - inset, Math.floor(h / 2)],
      [Math.floor(w / 2), inset],
      [Math.floor(w / 2), h - 1 - inset],
    ];
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let opaqueCount = 0;
    const samples: Array<[number, number, number]> = [];
    for (const [cx, cy] of coords) {
      const i = (cy * w + cx) * 4;
      if (data[i + 3] < 200) continue;
      opaqueCount += 1;
      samples.push([data[i], data[i + 1], data[i + 2]]);
      rSum += data[i];
      gSum += data[i + 1];
      bSum += data[i + 2];
    }
    if (opaqueCount < 3) return null;

    const rAvg = rSum / opaqueCount;
    const gAvg = gSum / opaqueCount;
    const bAvg = bSum / opaqueCount;
    // Only treat as solid backdrop when corners roughly agree in color.
    const isUniform = samples.every(
      ([r, g, b]) =>
        Math.abs(r - rAvg) + Math.abs(g - gAvg) + Math.abs(b - bAvg) < 60
    );
    if (!isUniform) return null;

    return `rgb(${Math.round(rAvg)}, ${Math.round(gAvg)}, ${Math.round(bAvg)})`;
  } catch {
    return null;
  }
}

interface PartnerLogoMarkProps {
  url: string;
  /** Partner name for alt text and the visible caption. */
  name?: string;
  /** Zero-based position, used for a generic alt fallback when no name is set. */
  index?: number;
  /** `compact` is for the small admin cards; default matches the public cells. */
  variant?: 'default' | 'compact';
}

/** Renders every partner logo inside a uniform 1:1 rounded-square badge so mixed
 *  sources (1:1 Facebook avatars, solid-background JPG boxes, transparent PNG wordmarks)
 *  share one visual weight and corner radius on the dark Midnight Aurora canvas. */
export function PartnerLogoMark({
  url,
  name,
  index = 0,
  variant = 'default',
}: PartnerLogoMarkProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const processedUrlRef = useRef<string>('');
  const [tileBg, setTileBg] = useState<string>('#ffffff');
  const [isFullBleedSquare, setIsFullBleedSquare] = useState(false);
  const [src, setSrc] = useState(url);

  const altText = name?.trim() ? `Logo ${name.trim()}` : `Logo đối tác ${index + 1}`;
  const isCompact = variant === 'compact';

  const measure = (img: HTMLImageElement | null) => {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    if (processedUrlRef.current === url) return;
    processedUrlRef.current = url;

    const originalRatio = img.naturalWidth / img.naturalHeight;
    const isNearSquare = originalRatio >= 0.78 && originalRatio <= 1.28;
    const cornerBg = sampleCornerBackground(img);
    const whiteTransparent = isTransparentWhiteLogo(img);
    const cropped = getCroppedLogo(img);

    // Pure-white transparent mark: sit on a dark obsidian badge with original crisp white ink.
    if (whiteTransparent) {
      setTileBg('#1c1d1f');
      setIsFullBleedSquare(false);
      setSrc(cropped ? cropped.src : url);
      return;
    }

    // Near-square opaque avatar (e.g. Facebook/Zalo 1:1 icon like CAM): fill the tile cleanly.
    if (isNearSquare && (cornerBg !== null || !cropped || cropped.bboxHPct >= 55)) {
      setTileBg(cornerBg ?? '#ffffff');
      setIsFullBleedSquare(true);
      setSrc(url);
      return;
    }

    // Wide or transparent lockups (e.g. TABLEKING red box, Lotus grey box, Dove/Nha Khoa PNG):
    // inherit corner color when opaque so there is no mismatched inner rectangle.
    setTileBg(cornerBg ?? '#ffffff');
    setIsFullBleedSquare(false);
    setSrc(cropped ? cropped.src : url);
  };

  const mountedUrlRef = useRef(url);
  useEffect(() => {
    if (mountedUrlRef.current !== url) {
      mountedUrlRef.current = url;
      processedUrlRef.current = '';
      setTileBg('#ffffff');
      setIsFullBleedSquare(false);
      setSrc(url);
    }
    if (imgRef.current?.complete) {
      measure(imgRef.current);
    }
  }, [url]);

  return (
    <span
      className={`partner-logo-tile${isCompact ? ' partner-logo-tile--compact' : ''}`}
      style={{ backgroundColor: tileBg }}
    >
      <img
        ref={imgRef}
        src={src}
        alt={altText}
        loading="lazy"
        draggable={false}
        onLoad={(e) => measure(e.currentTarget)}
        className={
          isFullBleedSquare
            ? 'h-full w-full object-cover'
            : `h-full w-full object-contain ${isCompact ? 'p-1' : 'p-1.5'}`
        }
      />
    </span>
  );
}

/** Partner plate: the real uploaded artwork (including opaque JPEG/WebP) sits inside
 *  a subdued obsidian frame. No recolouring, no background-keying and no cropping of
 *  the brand mark — only a neutral surface lift on hover. */
export function MarqueeLogoTile({
  url,
  name,
  index,
  showName = true,
}: {
  url: string;
  name?: string;
  index: number;
  showName?: boolean;
}) {
  const displayName = name?.trim();
  const altText = displayName ? `Logo ${displayName}` : `Logo đối tác ${index + 1}`;

  return (
    <figure
      className={`partner-plate__figure${showName ? '' : ' partner-plate__figure--plain'}`}
      title={showName && displayName ? displayName : undefined}
    >
      <span className="partner-plate__plate">
        <img
          src={url}
          alt={altText}
          loading="eager"
          decoding="async"
          draggable={false}
          className="partner-plate__logo"
        />
      </span>
      {!showName ? null : displayName ? (
        <figcaption className="partner-plate__name">{displayName}</figcaption>
      ) : (
        <span className="partner-plate__name partner-plate__name--empty" aria-hidden="true">
          &nbsp;
        </span>
      )}
    </figure>
  );
}

/** Section 2 (directly below Hero): a slow film-strip of partner plates.
 *  - Real artwork stays in its uploaded colour inside obsidian frames (opaque JPEG is fine).
 *  - The rail loops seamlessly for large rosters and keeps travelling on hover.
 *    Reduced motion switches to a static wrap instead of moving.
 *  - Captions are optional and off by default. Names still feed every image's alt text. */
export function PartnerLogosBand({
  showBrandMarquee = true,
  brandLogos,
  brandLogoNames,
  showNames = false,
}: PartnerLogosBandProps) {
  const validLogos = useMemo(() => {
    const normalized = normalizePartnerLogos(brandLogos, brandLogoNames);
    return normalized.brandLogos.map((url, index) => ({
      url,
      name: normalized.brandLogoNames[index] || '',
    }));
  }, [brandLogos, brandLogoNames]);

  // Motion respects the viewer: pause off-screen, on hidden tabs, on reduced-motion,
  // and whenever the visitor presses the explicit pause control.
  const railRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [showBrandMarquee, validLogos.length]);

  useEffect(() => {
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  if (showBrandMarquee === false || validLogos.length === 0) return null;

  const isRailPaused = userPaused || reducedMotion || !inView || !pageVisible;

  // Each half of the track is identical and wide enough to cover the 1200px panel.
  const repeatCount = Math.max(1, Math.ceil(12 / validLogos.length));
  const halfItems = Array.from({ length: repeatCount }, () => validLogos).flat();
  const durationSec = Math.max(34, Math.round(halfItems.length * 4));

  const renderGroup = (group: 'primary' | 'clone') => (
    <ul
      aria-label={group === 'primary' ? 'Logo đối tác và thương hiệu' : undefined}
      aria-hidden={group === 'clone' ? 'true' : undefined}
      className={`partner-rail-group${group === 'clone' ? ' partner-rail-group--clone' : ''}`}
    >
      {halfItems.map((item, idx) => (
        <li
          key={`${group}-${idx}-${item.url.slice(-16)}`}
          aria-hidden={group === 'primary' && idx >= validLogos.length ? 'true' : undefined}
          className={`partner-plate partner-rail__item${
            idx >= validLogos.length ? ' partner-rail__repeat' : ''
          }`}
        >
          <MarqueeLogoTile
            url={item.url}
            name={item.name}
            index={idx % validLogos.length}
            showName={showNames}
          />
        </li>
      ))}
    </ul>
  );

  return (
    <section
      aria-label="Đối tác và thương hiệu đã hợp tác"
      className="relative overflow-hidden bg-black px-5 py-16 sm:px-8 sm:py-20 lg:py-24"
    >
      <div className="relative z-10 mx-auto w-full max-w-[1200px]">
        <Reveal className="overflow-hidden rounded-[24px] bg-[#0f0f10]">
          {/* Asymmetric 3fr / 2fr header */}
          <div className="px-6 pt-7 sm:px-8 sm:pt-9 lg:px-10 lg:pt-10">
            <div className="grid grid-cols-1 gap-4 border-b border-white/10 pb-6 sm:pb-7 lg:grid-cols-[3fr_2fr] lg:items-end lg:gap-8 lg:pb-8">
          <h2 className="type-section text-balance text-white">
                Thương hiệu &amp; studio đã hợp tác
              </h2>
              <div className="flex items-center gap-4 lg:justify-self-end">
                <p className="type-body max-w-[44ch] text-balance text-[var(--app-text-2)] lg:text-right">
                  Quay và dựng cho <span className="text-white">sự kiện, nha khoa, studio cưới</span> và thương hiệu tại TP.HCM
                </p>
              </div>
            </div>
          </div>

          {/* Colour-true partner plates on a slow, continuous rail. */}
          <div ref={railRef} className="partner-rail partner-rail-viewport">
            <div
              className="partner-rail-track"
              style={{
                animationDuration: `${durationSec}s`,
                animationPlayState: isRailPaused ? 'paused' : 'running',
              }}
            >
              {renderGroup('primary')}
              {renderGroup('clone')}
            </div>
          </div>
          {!reducedMotion && (
            <div className="flex items-center justify-end border-t border-white/10 px-5 py-1 sm:px-6">
              <button
                type="button"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? 'Tiếp tục dải logo đối tác' : 'Tạm dừng dải logo đối tác'}
                aria-pressed={userPaused}
                className="type-meta inline-flex min-h-11 items-center gap-2 rounded-lg px-2 font-medium text-[var(--app-text-2)] transition-colors hover:text-white"
              >
                {userPaused ? (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{userPaused ? 'Tiếp tục' : 'Tạm dừng'}</span>
              </button>
            </div>
          )}
        </Reveal>
      </div>
    </section>
  );
}

/** Section 6 (between Projects and Services): full-bleed second aurora band ending in a hard cut to #000000. */
export function ManifestoAuroraBand({ manifestoQuote, authorName }: ManifestoAuroraBandProps) {
  const quote = (manifestoQuote || '').trim() || FALLBACK_QUOTE;

  return (
    <section
      id="dinh-huong"
      aria-label="Định hướng làm việc"
      className="aurora-band relative px-5 py-16 sm:px-8 sm:py-32 lg:py-36"
    >
      <Reveal y={16} duration={0.55} className="mx-auto w-full max-w-[920px] text-center">
        <figure>
          <blockquote className="type-quote mx-auto max-w-[28ch] text-white">
            “{renderQuote(quote)}”
          </blockquote>
          <figcaption className="type-small mt-8 font-medium text-[var(--app-text-2)]">
            — {formatAuthor(authorName)}
          </figcaption>
        </figure>
      </Reveal>
    </section>
  );
}

export function BrandMarquee(props: BrandMarqueeProps) {
  return (
    <>
      <PartnerLogosBand
        showBrandMarquee={props.showBrandMarquee}
        brandLogos={props.brandLogos}
        brandLogoNames={props.brandLogoNames}
        showNames={props.showNames}
      />
      <ManifestoAuroraBand
        manifestoQuote={props.manifestoQuote}
        authorName={props.authorName}
      />
    </>
  );
}
