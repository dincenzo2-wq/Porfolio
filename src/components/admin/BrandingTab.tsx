import { useId, useMemo, useRef, useState } from 'react';
import {
  Upload,
  Code2,
  Check,
  Globe,
  Eye,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import type { SiteBrandingData } from '../../types/portfolio';
import { BRANDING_PRESETS } from '../../data/brandingPresets';
import {
  cleanSvgWhiteBackground,
  generateFaviconSvg,
  invertSvgColors,
  svgToDataUrl,
  autoCropSvgViewBox,
  getLogoShadowClass,
} from '../../utils/brandingLogic';

interface BrandingTabProps {
  branding?: SiteBrandingData;
  onChange: (partial: Partial<SiteBrandingData>) => void;
  onMarkUnsaved?: () => void;
}

function parseHexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  if (clean.length === 6) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return null;
}

function getRelativeLuminance(hex: string): number {
  const rgb = parseHexToRgb(hex);
  if (!rgb) return 0;
  const [r, g, b] = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function getContrastRatio(fgHex: string, bgHex: string): number {
  const l1 = getRelativeLuminance(fgHex);
  const l2 = getRelativeLuminance(bgHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function extractPrimarySvgColor(svg: string | null, fallback: string): string {
  if (!svg) return fallback;
  const match = svg.match(/(?:fill|stroke)\s*[:=]\s*["']?(#[0-9a-fA-F]{3,6})\b/i);
  return match ? match[1] : fallback;
}

export function BrandingTab({ branding, onChange, onMarkUnsaved }: BrandingTabProps) {
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [inputMode, setInputMode] = useState<'upload' | 'code'>('upload');

  // Safe defaults
  const currentBranding: SiteBrandingData = useMemo(() => ({
    logoSvg: BRANDING_PRESETS[0].svg,
    brandName: 'Trần Quốc Vinh',
    showBrandName: true,
    logoHeight: 24,
    autoRemoveWhiteBg: true,
    invertNavbarColor: true,
    faviconDarkSquare: true,
    faviconPadding: 12,
    faviconTheme: 'dark',
    ...branding,
  }), [branding]);

  // Compute processed SVG for Navbar Preview
  const processedNavbarSvg = useMemo(() => {
    if (!currentBranding.logoSvg) return null;
    let svg = currentBranding.logoSvg;

    if (currentBranding.autoRemoveWhiteBg) {
      svg = cleanSvgWhiteBackground(svg);
    }

    // Tự động cắt sát viewBox để biểu tượng trên Navbar không bị thu nhỏ
    svg = autoCropSvgViewBox(svg);

    if (currentBranding.invertNavbarColor) {
      svg = invertSvgColors(svg, '#FFFFFF');
    }

    const height = currentBranding.logoHeight || 24;
    svg = svg.replace(/<svg\b([^>]*)>/i, (_match, attrs) => {
      const cleanAttrs = attrs
        .replace(/\bwidth\s*=\s*["'][^"']*["']/gi, '')
        .replace(/\bheight\s*=\s*["'][^"']*["']/gi, '')
        .trim();
      return `<svg ${cleanAttrs} style="height: ${height}px; width: auto; max-height: 100%; display: block;">`;
    });
    return svg;
  }, [
    currentBranding.logoSvg,
    currentBranding.autoRemoveWhiteBg,
    currentBranding.invertNavbarColor,
    currentBranding.logoHeight,
  ]);

  // Live WCAG 4.5:1 Contrast evaluation for Navbar stage
  const contrastReport = useMemo(() => {
    const bgHex = '#0F0F10';
    const fgHex = currentBranding.invertNavbarColor
      ? '#FFFFFF'
      : extractPrimarySvgColor(processedNavbarSvg, '#FFFFFF');
    const ratio = getContrastRatio(fgHex, bgHex);
    return {
      fgHex,
      bgHex,
      ratio,
      passAA: ratio >= 4.5,
      passAAA: ratio >= 7,
    };
  }, [currentBranding.invertNavbarColor, processedNavbarSvg]);

  // Compute Favicon SVG for Browser Tab Preview
  const faviconSvg = useMemo(() => {
    if (!currentBranding.logoSvg) return '';
    return generateFaviconSvg(currentBranding.logoSvg, {
      darkSquare: currentBranding.faviconDarkSquare,
      padding: currentBranding.faviconPadding,
      autoRemoveWhite: currentBranding.autoRemoveWhiteBg,
      theme: currentBranding.faviconTheme || 'dark',
    });
  }, [
    currentBranding.logoSvg,
    currentBranding.faviconDarkSquare,
    currentBranding.faviconPadding,
    currentBranding.autoRemoveWhiteBg,
    currentBranding.faviconTheme,
  ]);

  const faviconDataUrl = useMemo(() => {
    return svgToDataUrl(faviconSvg);
  }, [faviconSvg]);

  // Handle file upload (.svg or .png)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type === 'image/svg+xml' || file.name.endsWith('.svg')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        if (text && text.includes('<svg')) {
          // Tự động gỡ nền trắng và cắt sát viền thực tế của SVG khi tải lên
          const cropped = autoCropSvgViewBox(cleanSvgWhiteBackground(text));
          onChange({
            logoSvg: cropped,
            logoDataUrl: undefined,
          });
          onMarkUnsaved?.();
        }
      };
      reader.readAsText(file);
    } else {
      // PNG or raster image: convert to data URL
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        onChange({
          logoDataUrl: dataUrl,
          logoSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><image href="${dataUrl}" width="100" height="100"/></svg>`,
        });
        onMarkUnsaved?.();
      };
      reader.readAsDataURL(file);
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleApplyPreset = (presetSvg: string) => {
    const cropped = autoCropSvgViewBox(presetSvg);
    onChange({ logoSvg: cropped, logoDataUrl: undefined });
    onMarkUnsaved?.();
  };

  const handleAutoCropCode = () => {
    if (!currentBranding.logoSvg) return;
    const cropped = autoCropSvgViewBox(currentBranding.logoSvg);
    onChange({ logoSvg: cropped, logoDataUrl: undefined });
    onMarkUnsaved?.();
  };

  const inputClass =
    'w-full bg-[var(--bg-sticker)] border border-[var(--border-grid)] rounded-xl px-4 py-2.5 text-sm text-[var(--ink-navy)] focus:border-[var(--accent-cobalt)] focus:ring-2 focus:ring-[var(--accent-cobalt)]/15 focus:outline-none transition-colors placeholder:text-[var(--ink-muted)]/60';

  return (
    <div className="admin-tab admin-tab--branding w-full">
      {/* Main 2-Column Grid: Settings (Left 7 cols) & Live Previews (Right 5 cols) */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* CỘT TRÁI: CÔNG CỤ TẢI LÊN & 4 TÙY CHỌN CHỈNH SỬA */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Tải file & Mã nguồn SVG */}
          <div className="admin-panel space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white tracking-tight">
                  Tải lên biểu tượng Logo &amp; Favicon
                </h3>
                <p className="text-xs text-[#888b91] mt-0.5">
                  Hỗ trợ định dạng vector <code className="text-white/90 font-bold">.svg</code> hoặc hình ảnh <code className="text-white/90 font-bold">.png</code> trong suốt.
                </p>
              </div>

              {/* Mode Switcher */}
              <div className="inline-flex p-1 bg-[#1c1d1f] rounded-xl border border-white/10 text-xs font-semibold shrink-0">
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    inputMode === 'upload' ? 'bg-[#0f0f10] text-white font-bold' : 'text-[#b8babf] hover:text-white'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5 inline mr-1" />
                  <span>File ảnh</span>
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('code')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    inputMode === 'code' ? 'bg-[#0f0f10] text-white font-bold' : 'text-[#b8babf] hover:text-white'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5 inline mr-1" />
                  <span>Mã SVG</span>
                </button>
              </div>
            </div>

            {inputMode === 'upload' ? (
              <div>
                <input
                  ref={fileInputRef}
                  id={fileInputId}
                  type="file"
                  accept=".svg,.png,image/svg+xml,image/png"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <label
                  htmlFor={fileInputId}
                  className="flex flex-col items-center justify-center border-2 border-dashed border-white/15 hover:border-white/25 rounded-2xl p-6 sm:p-8 bg-[#1c1d1f] hover:bg-white/[0.08] transition-colors cursor-pointer group text-center space-y-2.5"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#0f0f10] border border-white/10 flex items-center justify-center transition-colors">
                    <Upload className="w-5 h-5 text-[#4da6ff]" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-white">
                      Nhấp để chọn file hoặc kéo thả logo vào đây
                    </p>
                    <p className="text-[11px] text-[#888b91] mt-1">
                      Định dạng khuyến nghị: SVG vector chuẩn để icon sắc nét tối đa ở mọi tỉ lệ
                    </p>
                  </div>
                </label>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-white/80">
                    Mã nguồn thẻ &lt;svg&gt;...&lt;/svg&gt;
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoCropCode}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#1c1d1f] hover:bg-white/10 text-white border border-white/10 transition-colors cursor-pointer"
                    title="Tự động tính toán getBBox() và cắt bỏ khoảng trắng thừa quanh biểu tượng"
                  >
                    <span>Cắt sát viền biểu tượng (Auto-crop)</span>
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={currentBranding.logoSvg || ''}
                  onChange={(e) => {
                    onChange({ logoSvg: e.target.value, logoDataUrl: undefined });
                    onMarkUnsaved?.();
                  }}
                  placeholder="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1024 1024'>...</svg>"
                  className="w-full bg-[#0a0a0c] text-[#4ade80] font-mono text-xs rounded-[9px] p-4 leading-relaxed focus:ring-2 focus:ring-[#0088ff]/25 focus:border-[#0088ff] focus:outline-none border border-white/10 resize-y"
                  spellCheck={false}
                />
              </div>
            )}

            {/* Presets */}
            <div className="pt-3 border-t border-white/10 space-y-2.5">
              <span className="block text-xs font-medium text-[#888b91]">
                Mẫu logo biểu tượng có sẵn (Presets):
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {BRANDING_PRESETS.map((preset) => {
                  const isCurrent = currentBranding.logoSvg === preset.svg;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset.svg)}
                      className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between ${
                        isCurrent
                          ? 'border-[#0088ff] bg-[#1c1d1f] ring-1 ring-white/10'
                          : 'border-white/10 hover:border-white/25 bg-[#1c1d1f]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div
                          className="w-7 h-7 rounded-lg bg-black border border-white/10 p-1 flex items-center justify-center shrink-0 [&_svg]:brightness-0 [&_svg]:invert"
                          dangerouslySetInnerHTML={{
                            __html: preset.svg.replace(
                              /<svg\b([^>]*)>/i,
                              '<svg $1 style="width:100%;height:100%;display:block;">'
                            ),
                          }}
                        />
                        {isCurrent && <Check className="w-4 h-4 text-[#4ade80]" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white truncate">{preset.name}</p>
                        <p className="text-[11px] text-[#888b91] line-clamp-2 mt-0.5 leading-snug">{preset.description}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Card 2: 4 Công cụ chỉnh sửa nhanh trực quan */}
          <div className="admin-panel space-y-6">
            <h3 className="text-base font-semibold text-white tracking-tight">
              Tinh chỉnh nhận diện &amp; hiển thị
            </h3>

            {/* Công cụ 1: Tự động xóa nền trắng SVG */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div className="space-y-1">
                <label className="text-xs sm:text-sm font-bold text-white cursor-pointer block">
                  Tự động xóa nền trắng SVG
                </label>
                <p className="text-xs text-[#b8babf] leading-relaxed">
                  Nhận diện và gỡ thẻ <code className="text-white/90 font-semibold">&lt;rect&gt;</code> hoặc <code className="text-white/90 font-semibold">&lt;path&gt;</code> màu trắng bao quanh file để logo trong suốt trên mọi nền
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={currentBranding.autoRemoveWhiteBg}
                onClick={() => {
                  onChange({ autoRemoveWhiteBg: !currentBranding.autoRemoveWhiteBg });
                  onMarkUnsaved?.();
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-[var(--ease-app)] focus:outline-none ${
                  currentBranding.autoRemoveWhiteBg ? 'bg-[#0088ff]' : 'bg-white/10'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-[var(--ease-app)] ${
                    currentBranding.autoRemoveWhiteBg ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Công cụ 2: Đảo màu sáng trên thanh Menu tối */}
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-white/10">
              <div className="space-y-1">
                <label className="text-xs sm:text-sm font-bold text-white cursor-pointer block">
                  Đảo màu sáng trên thanh Menu tối
                </label>
                <p className="text-xs text-[#b8babf] leading-relaxed">
                  Tự động chuyển các nét màu đen/tối của biểu tượng sang màu trắng kem <code className="text-white/90 font-bold">#F7F6F2</code> khi hiển thị trên thanh Navbar nền đen hoặc ảnh nền Hero.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={currentBranding.invertNavbarColor}
                onClick={() => {
                  onChange({ invertNavbarColor: !currentBranding.invertNavbarColor });
                  onMarkUnsaved?.();
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-[var(--ease-app)] focus:outline-none ${
                  currentBranding.invertNavbarColor ? 'bg-[#0088ff]' : 'bg-white/10'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-[var(--ease-app)] ${
                    currentBranding.invertNavbarColor ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Công cụ 3: Đóng khung nền cho Favicon & Thanh chỉnh padding */}
            <div className="space-y-4 pb-5 border-b border-white/10">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <label className="text-xs sm:text-sm font-bold text-white cursor-pointer block">
                    Đóng khung nền cho Favicon
                  </label>
                  <p className="text-xs text-[#b8babf] leading-relaxed">
                    Tự động tạo bản SVG Favicon với nền vuông bo góc nhẹ chuẩn Studio (<code className="text-white/90 font-bold">rx="14"</code>) và đặt biểu tượng ở trung tâm sắc nét.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={currentBranding.faviconDarkSquare}
                  onClick={() => {
                    onChange({ faviconDarkSquare: !currentBranding.faviconDarkSquare });
                    onMarkUnsaved?.();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-[var(--ease-app)] focus:outline-none ${
                    currentBranding.faviconDarkSquare ? 'bg-[#0088ff]' : 'bg-white/10'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-[var(--ease-app)] ${
                      currentBranding.faviconDarkSquare ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {currentBranding.faviconDarkSquare && (
                <div className="p-4 rounded-xl bg-[#1c1d1f] border border-white/10 space-y-4">
                  {/* Phối màu khung Favicon */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-white">
                      Phối màu khung Favicon:
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onChange({ faviconTheme: 'dark' });
                          onMarkUnsaved?.();
                        }}
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          (currentBranding.faviconTheme || 'dark') === 'dark'
                            ? 'border-[#0088ff] bg-[#1c1d1f] ring-1 ring-white/10'
                            : 'border-white/10 bg-[#0f0f10] hover:border-white/25'
                        }`}
                      >
                        <div className="w-5 h-5 rounded-md bg-[#111111] border border-white/20 flex items-center justify-center text-xs text-[#F7F6F2] font-bold">
                          ●
                        </div>
                        <div className="text-xs">
                          <span className="font-bold text-white block">Nền tối Studio</span>
                          <span className="text-xs text-[#888b91]">Nền #111111 · Icon kem #F7F6F2</span>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onChange({ faviconTheme: 'light' });
                          onMarkUnsaved?.();
                        }}
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                          currentBranding.faviconTheme === 'light'
                            ? 'border-[#0088ff] bg-[#1c1d1f] ring-1 ring-white/10'
                            : 'border-white/10 bg-[#0f0f10] hover:border-white/25'
                        }`}
                      >
                        <div className="w-5 h-5 rounded-md bg-[#F7F6F2] border border-white/15 flex items-center justify-center text-xs text-[#111111] font-bold">
                          ●
                        </div>
                        <div className="text-xs">
                          <span className="font-bold text-white block">Nền kem tương phản</span>
                          <span className="text-xs text-[#888b91]">Nền #F7F6F2 · Icon đen #111111</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Thanh chỉnh khoảng đệm (Padding) */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-white">
                        Khoảng đệm biểu tượng trong Favicon (Padding):
                      </span>
                      <span className="tabular-nums font-semibold text-white">
                        {currentBranding.faviconPadding}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="8"
                      max="25"
                      step="1"
                      value={currentBranding.faviconPadding}
                      onChange={(e) => {
                        onChange({ faviconPadding: Number(e.target.value) });
                        onMarkUnsaved?.();
                      }}
                      className="w-full accent-[#0088ff] cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                    />
                    <div className="flex justify-between text-xs text-[#888b91]">
                      <span>8% (Biểu tượng lớn)</span>
                      <span>12% (Chuẩn Studio đề xuất)</span>
                      <span>20% (Thoáng mắt)</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Công cụ 4: Kích thước Logo trên Navbar & Tên thương hiệu */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <label className="font-bold text-white">
                    Kích thước chiều cao Logo trên thanh Menu:
                  </label>
                  <span className="tabular-nums font-semibold px-2 py-0.5 rounded-md bg-[#1c1d1f] text-white">
                    {currentBranding.logoHeight}px
                  </span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="32"
                  step="1"
                  value={currentBranding.logoHeight}
                  onChange={(e) => {
                    onChange({ logoHeight: Number(e.target.value) });
                    onMarkUnsaved?.();
                  }}
                  className="w-full accent-[#0088ff] cursor-pointer h-1.5 bg-white/10 rounded-lg appearance-none"
                />
                <div className="flex justify-between text-xs text-[#888b91]">
                  <span>20px (Nhỏ gọn)</span>
                  <span>24px (Mặc định)</span>
                  <span>32px (Nổi bật)</span>
                </div>
              </div>

              {/* Tên thương hiệu hiển thị cạnh logo */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-white/80 mb-1.5">
                    Tên thương hiệu hiển thị cạnh logo
                  </label>
                  <input
                    type="text"
                    value={currentBranding.brandName}
                    onChange={(e) => {
                      onChange({ brandName: e.target.value });
                      onMarkUnsaved?.();
                    }}
                    className={`${inputClass} font-bold`}
                  placeholder="Trần Quốc Vinh"
                  />
                </div>

                <div className="flex items-center gap-2 pb-3">
                  <input
                    id="showBrandNameCheck"
                    type="checkbox"
                    checked={currentBranding.showBrandName}
                    onChange={(e) => {
                      onChange({ showBrandName: e.target.checked });
                      onMarkUnsaved?.();
                    }}
                    className="w-4 h-4 rounded-md accent-[#0088ff] cursor-pointer"
                  />
                  <label htmlFor="showBrandNameCheck" className="text-xs font-semibold text-white cursor-pointer select-none">
                    Hiện chữ cạnh logo
                  </label>
                </div>
              </div>

              {/* Tùy chọn độ bóng Logo trên Navbar */}
              <div className="pt-3 border-t border-white/10 space-y-2">
                <label className="block text-xs font-medium text-white/80">
                  Hiệu ứng bóng Logo trên thanh Menu:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ logoShadow: 'none' });
                      onMarkUnsaved?.();
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      (currentBranding.logoShadow || 'none') === 'none'
                        ? 'border-[#0088ff] bg-[#1c1d1f] ring-1 ring-white/10'
                        : 'border-white/10 bg-[#0f0f10] hover:border-white/25'
                    }`}
                  >
                    <span className="font-bold text-xs text-white block">Không đổ bóng</span>
                    <span className="text-xs text-[#888b91] block leading-tight mt-0.5">
                      Sắc nét phẳng, loại bỏ hoàn toàn viền lem đen (Khuyên dùng)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onChange({ logoShadow: 'subtle' });
                      onMarkUnsaved?.();
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      currentBranding.logoShadow === 'subtle'
                        ? 'border-[#0088ff] bg-[#1c1d1f] ring-1 ring-white/10'
                        : 'border-white/10 bg-[#0f0f10] hover:border-white/25'
                    }`}
                  >
                    <span className="font-bold text-xs text-white block">Bóng vi mô nhẹ</span>
                    <span className="text-xs text-[#888b91] block leading-tight mt-0.5">
                      Độ mờ 1px cực mịn, êm ái trên nền sáng
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onChange({ logoShadow: 'soft' });
                      onMarkUnsaved?.();
                    }}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      currentBranding.logoShadow === 'soft'
                        ? 'border-[#0088ff] bg-[#1c1d1f] ring-1 ring-white/10'
                        : 'border-white/10 bg-[#0f0f10] hover:border-white/25'
                    }`}
                  >
                    <span className="font-bold text-xs text-white block">Bóng mềm điện ảnh</span>
                    <span className="text-xs text-[#888b91] block leading-tight mt-0.5">
                      Khuếch tán tự nhiên êm mắt
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: KHUNG XEM TRƯỚC TRỰC TIẾP (LIVE PREVIEW) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-[84px]">
          {/* Preview Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[var(--accent-cobalt)]" />
              <h3 className="font-display text-sm font-bold text-[var(--ink-navy)] tracking-tight">
                Xem trước thực tế (Live Preview)
              </h3>
            </div>
            <span className="type-meta text-[var(--app-text-3)]">Cập nhật trực tiếp</span>
          </div>

          {/* MÔ PHỎNG 1: TAB TRÌNH DUYỆT (BROWSER TAB) */}
          <div className="admin-preview-card space-y-0">
            <div className="px-4 py-3 bg-[var(--bg-paper-sunken)] border-b border-[var(--border-grid)] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-3.5 w-3.5 text-[var(--ink-muted)]" aria-hidden="true" />
                <span className="text-xs font-medium text-[var(--ink-muted)]">
                  Tab trình duyệt
                </span>
              </div>
              <span className="type-meta tabular-nums text-[var(--ink-muted)]">16 × 16px</span>
            </div>

            {/* Tab Chrome */}
            <div className="p-4 bg-[var(--bg-paper)] border-b border-[var(--border-grid)] flex items-center">
              {/* Active Tab */}
              <div className="max-w-[260px] bg-[var(--bg-sticker)] rounded-t-xl px-3 py-2 flex items-center gap-2 border-t border-x border-[var(--border-grid)] text-xs">
                {/* 16x16 Favicon Real Size */}
                <div className="w-4 h-4 shrink-0 overflow-hidden flex items-center justify-center">
                  {faviconDataUrl ? (
                    <img
                      src={faviconDataUrl}
                      alt="Favicon preview"
                      className="w-4 h-4 object-contain"
                    />
                  ) : (
                    <Globe className="w-4 h-4 text-[var(--ink-muted)]" />
                  )}
                </div>

                {/* Page Title */}
                <span className="truncate text-xs font-medium text-[var(--ink-navy)]">
                  {currentBranding.brandName || 'Trần Quốc Vinh'} — Videographer
                </span>

                {/* Close Tab X */}
                <span className="text-[var(--ink-muted)] hover:text-[var(--ink-navy)] text-xs shrink-0 cursor-pointer ml-auto">
                  ×
                </span>
              </div>
            </div>

            {/* Magnifier Loupe 8x to inspect favicon clarity */}
            <div className="p-4 bg-[var(--bg-sticker)] flex items-center justify-between gap-4">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[var(--ink-navy)]">Kính lúp kiểm tra Favicon (Zoom 8x):</p>
                <p className="text-[11px] text-[var(--ink-muted)]">
                  Hiển thị độ nét chi tiết khi xuất sang icon trình duyệt
                </p>
              </div>

              <div className="w-16 h-16 rounded-2xl bg-black p-1.5 flex items-center justify-center border border-[var(--border-grid)] shrink-0">
                {faviconSvg && (
                  <div
                    className="w-full h-full flex items-center justify-center"
                    dangerouslySetInnerHTML={{ __html: faviconSvg }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* MÔ PHỎNG 2: THANH ĐIỀU HƯỚNG (NAVBAR PREVIEW) + WCAG 4.5:1 GUARD */}
          <div className="admin-preview-card space-y-0">
            <div className="px-4 py-3 bg-[var(--bg-paper-sunken)] border-b border-[var(--border-grid)] flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--ink-muted)]">
                Mô phỏng Navbar &amp; Tương phản
              </span>

              <span className="type-meta text-[var(--app-text-3)]">Midnight Aurora</span>
            </div>

            {/* Same floating glass nav pill and dark canvas as the public homepage */}
            <div className="border-b border-white/[0.08] bg-black p-4 sm:p-5">
              <div className="glass-nav relative mx-auto flex h-14 w-fit max-w-full items-center justify-between gap-2 rounded-full px-2 sm:h-[58px] lg:gap-3">
                <div className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full px-2 sm:min-h-10">
                  {processedNavbarSvg ? (
                    <div
                      className={`shrink-0 flex items-center justify-center ${getLogoShadowClass(currentBranding.logoShadow)}`}
                      dangerouslySetInnerHTML={{ __html: processedNavbarSvg }}
                    />
                  ) : (
                    <div className="flex h-6 w-6 items-center justify-center rounded bg-[var(--app-accent)] text-xs font-semibold text-white">
                      d
                    </div>
                  )}

                  {currentBranding.showBrandName && (
                    <span
                      className="type-small whitespace-nowrap font-semibold tracking-tight text-white"
                    >
                      {currentBranding.brandName || 'Trần Quốc Vinh'}
                    </span>
                  )}
                </div>

                <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80 sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--app-accent)]" aria-hidden="true" />
                  Hồ sơ
                </div>
              </div>
            </div>

            {/* WCAG 4.5:1 Live Contrast Bar (DESIGN.md Section 5) */}
            <div
              className={`px-4 py-3 flex items-center justify-between gap-3 text-xs ${
                contrastReport.passAA
                  ? 'bg-[#4ade80]/10 text-[#4ade80]'
                  : 'bg-[#fbbf24]/10 text-[#fbbf24]'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                {contrastReport.passAA ? (
                  <ShieldCheck className="w-4 h-4 text-[#4ade80] shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#fbbf24] shrink-0" />
                )}
                <div className="min-w-0">
                  <p className="font-bold text-[11px] leading-tight">
                    {contrastReport.passAAA
                      ? 'Đạt chuẩn tương phản WCAG AAA'
                      : contrastReport.passAA
                        ? 'Đạt chuẩn tương phản WCAG AA (≥ 4.5:1)'
                        : 'Cảnh báo tương phản thấp (< 4.5:1)'}
                  </p>
                  <p className="text-xs opacity-80 truncate">
                    Logo {contrastReport.fgHex.toUpperCase()} trên nền {contrastReport.bgHex.toUpperCase()}
                    {!contrastReport.passAA && ' · Nên bật "Đảo màu sáng/tối"'}
                  </p>
                </div>
              </div>
              <span
                className={`tabular-nums text-xs font-semibold px-2 py-0.5 rounded-md border shrink-0 ${
                  contrastReport.passAA
                    ? 'bg-[#0f0f10] border-[#4ade80]/25 text-[#4ade80]'
                    : 'bg-[#0f0f10] border-[#fbbf24]/30 text-[#fbbf24]'
                }`}
              >
                {contrastReport.ratio.toFixed(2)}:1
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
