import { useState, useRef, useEffect } from 'react';
import {
  Camera,
  CheckCircle2,
  Play,
  RotateCcw,
  Video,
  AlertCircle,
  Image,
  Upload,
  Trash2,
  X,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Eye,
  User,
  Briefcase,
  Mail,
  Phone,
  Send,
  MapPin,
  Clapperboard,
  Layers,
  ArrowUpRight,
  ChevronDown,
  Plus,
} from 'lucide-react';
import type { SiteProfileData } from '../../types/portfolio';
import { normalizeRoleList } from '../../utils/portfolioLogic';
import { parseVideoUrl, formatVideoDuration } from '../../utils/videoEmbed';
import { compressImageToWebP, resolveSafeUploadedImageUrl } from '../../utils/imageCompression';
import { convertLogoToWhiteWebP } from '../../utils/logoProcessing';
import { MarqueeLogoTile } from '../BrandMarquee';
import { normalizePartnerLogos } from '../../utils/partnerLogos';

function partnerNameFromFile(fileName: string): string {
  return fileName
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

interface GeneralInfoTabProps {
  profile: SiteProfileData;
  onChange: (partial: Partial<SiteProfileData>) => void;
}

const NAV_SECTIONS = [
  { id: 'section-identity', num: '01', label: 'Định danh & Bio' },
  { id: 'section-contact', num: '02', label: 'Kênh liên hệ' },
  { id: 'section-copy-footer', num: '03', label: 'Dòng dẫn & Footer' },
  { id: 'section-marquee', num: '04', label: 'Logo Đối tác' },
  { id: 'section-hero-media', num: '05', label: 'Showreel dự phòng' },
];

function CharCounterBadge({
  current,
  recommendedMax,
}: {
  current: number;
  recommendedMax: number;
}) {
  const isOver = current > recommendedMax;
  return (
    <span
      className={`dinco-meta tabular-nums transition-colors ${
        isOver ? 'text-[#fbbf24]' : 'text-[var(--ink-subtle)]'
      }`}
      title={
        isOver
          ? `Vượt mức khuyến nghị ${recommendedMax} ký tự (cảnh báo mềm, vẫn lưu bình thường)`
          : `Mức khuyến nghị ≤ ${recommendedMax} ký tự`
      }
    >
      {current}/{recommendedMax}
      {isOver ? ' · Hơi dài' : ''}
    </span>
  );
}

export function GeneralInfoTab({ profile, onChange }: GeneralInfoTabProps) {
  const [showAdvancedHeroMedia, setShowAdvancedHeroMedia] = useState(false);
  const currentVideoUrl = profile.showreelUrl || profile.heroBgUrl || '/videos/dem-khong-ngu.mp4';
  const startSec = Math.max(0, profile.heroVideoStart ?? 0);
  const endSec = Math.max(startSec + 1, profile.heroVideoEnd ?? (startSec + 15));
  const loopDuration = endSec - startSec;

  const parsedShowreel = parseVideoUrl(currentVideoUrl, {
    startSec,
    endSec,
    loop: true,
    muted: true,
  });

  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const [currentTime, setCurrentTime] = useState<number>(0);

  // Poster upload & frame capture state
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [capturingPoster, setCapturingPoster] = useState(false);
  const [posterCaptureSuccess, setPosterCaptureSuccess] = useState<string | null>(null);
  const [posterCaptureError, setPosterCaptureError] = useState<string | null>(null);
  const posterFileInputRef = useRef<HTMLInputElement>(null);

  // Portrait (Hồ sơ) upload state
  const portraitFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPortrait, setUploadingPortrait] = useState(false);
  const [portraitUploadSuccess, setPortraitUploadSuccess] = useState<string | null>(null);
  const [portraitUploadError, setPortraitUploadError] = useState<string | null>(null);
  const [isDraggingPortrait, setIsDraggingPortrait] = useState(false);
  const portraitDragDepthRef = useRef(0);

  // Hero Video File Upload State (< 15MB to Cloudflare R2)
  const heroVideoFileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingHeroVideo, setUploadingHeroVideo] = useState(false);
  const [heroVideoUploadProgress, setHeroVideoUploadProgress] = useState<string | null>(null);
  const [heroVideoUploadError, setHeroVideoUploadError] = useState<string | null>(null);
  const [heroVideoUploadSuccess, setHeroVideoUploadSuccess] = useState<string | null>(null);

  // Brand Logos & Marquee State
  const brandLogoFileInputRef = useRef<HTMLInputElement>(null);
  const logoDragDepthRef = useRef(0);
  const [isDraggingLogos, setIsDraggingLogos] = useState(false);
  const [processingLogos, setProcessingLogos] = useState(false);
  const [keepOriginalLogo, setKeepOriginalLogo] = useState(true);
  const [logoUploadProgress, setLogoUploadProgress] = useState<string | null>(null);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);

  const { brandLogos, brandLogoNames } = normalizePartnerLogos(
    profile.brandLogos,
    profile.brandLogoNames
  );

  // The CMS may still carry the bundled default portrait URL; only a remote
  // upload (R2) deserves the "Ảnh riêng" badge.
  const portraitUrl = profile.portraitUrl || '';
  const portraitIsCustomUpload = /^https?:\/\//.test(portraitUrl) || portraitUrl.startsWith('/media/');

  const isSupportedLogoImage = (file: File): boolean => {
    if (file.type && file.type.startsWith('image/')) return true;
    return /\.(png|webp|jpe?g|svg)$/i.test(file.name);
  };

  const processBrandLogoFiles = async (rawFiles: File[]) => {
    const imageFiles = rawFiles.filter(isSupportedLogoImage);
    if (imageFiles.length === 0) {
      setLogoUploadError(
        'Không tìm thấy file ảnh hợp lệ. Vui lòng thả hoặc chọn file .PNG, .WebP, .JPG hoặc .SVG.'
      );
      return;
    }

    try {
      setProcessingLogos(true);
      setLogoUploadError(null);
      setLogoUploadProgress(`Đang xử lý 0/${imageFiles.length} logo...`);

      const processedDataUrls: string[] = [];
      const processedNames: string[] = [];
      let totalKB = 0;
      const failedNames: string[] = [];

      for (let i = 0; i < imageFiles.length; i++) {
        const file = imageFiles[i];
        setLogoUploadProgress(
          keepOriginalLogo
            ? `Đang nén logo gốc (${i + 1}/${imageFiles.length}): ${file.name}...`
            : `Đang chuyển sang logo trắng & xén viền (${i + 1}/${imageFiles.length}): ${file.name}...`
        );

        try {
          if (keepOriginalLogo) {
            const rawUrl = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () =>
                typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Đọc file thất bại'));
              reader.onerror = () => reject(new Error('Lỗi đọc file ảnh'));
              reader.readAsDataURL(file);
            });
            if (file.type === 'image/svg+xml' || /\.svg$/i.test(file.name)) {
              processedDataUrls.push(rawUrl);
              processedNames.push(partnerNameFromFile(file.name));
              totalKB += Math.max(0.1, (rawUrl.length * 3) / 4 / 1024);
            } else {
              const img = await new Promise<HTMLImageElement>((resolve, reject) => {
                const el = new window.Image();
                el.onload = () => resolve(el);
                el.onerror = () => reject(new Error('Không giải mã được ảnh'));
                el.src = rawUrl;
              });
              const maxH = 140;
              const scale = img.naturalHeight > maxH ? maxH / img.naturalHeight : 1;
              const canvas = document.createElement('canvas');
              canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
              canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
              const ctx = canvas.getContext('2d');
              if (!ctx) throw new Error('Không khởi tạo được Canvas');
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              const out = canvas.toDataURL('image/webp', 0.9);
              processedDataUrls.push(out.startsWith('data:image/') ? out : rawUrl);
              processedNames.push(partnerNameFromFile(file.name));
              totalKB += Math.max(0.1, (out.length * 3) / 4 / 1024);
            }
          } else {
            const processed = await convertLogoToWhiteWebP(file, 4, 140);
            processedDataUrls.push(processed.dataUrl);
            processedNames.push(partnerNameFromFile(file.name));
            totalKB += processed.sizeKB;
          }
        } catch (fileErr) {
          console.error(`[Brand Logo] Failed to process ${file.name}:`, fileErr);
          failedNames.push(file.name);
        }
      }

      if (processedDataUrls.length > 0) {
        onChange({
          brandLogos: [...brandLogos, ...processedDataUrls],
          brandLogoNames: [...brandLogoNames, ...processedNames],
        });
        const avgKB = (totalKB / processedDataUrls.length).toFixed(1);
        setLogoUploadProgress(
          keepOriginalLogo
            ? `Đã thêm ${processedDataUrls.length} logo gốc (~${avgKB}KB/logo)`
            : `Đã xử lý ${processedDataUrls.length} logo sang màu trắng (~${avgKB}KB/logo)`
        );
        setTimeout(() => setLogoUploadProgress(null), 4500);
      } else {
        setLogoUploadProgress(null);
      }

      if (failedNames.length > 0) {
        setLogoUploadError(`Không thể đọc ${failedNames.length} file: ${failedNames.join(', ')}`);
      }
    } catch (err: unknown) {
      console.error('Failed to process brand logos:', err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setLogoUploadError(`Lỗi xử lý logo: ${errMsg}`);
      setLogoUploadProgress(null);
    } finally {
      setProcessingLogos(false);
      if (brandLogoFileInputRef.current) {
        brandLogoFileInputRef.current.value = '';
      }
    }
  };

  const handleUploadBrandLogos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    await processBrandLogoFiles(files);
  };

  const handleLogoDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    logoDragDepthRef.current += 1;
    if (e.dataTransfer?.types?.includes('Files') || e.dataTransfer?.items?.length) {
      setIsDraggingLogos(true);
    }
  };

  const handleLogoDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDraggingLogos) {
      setIsDraggingLogos(true);
    }
  };

  const handleLogoDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    logoDragDepthRef.current = Math.max(0, logoDragDepthRef.current - 1);
    if (logoDragDepthRef.current === 0) {
      setIsDraggingLogos(false);
    }
  };

  const handleLogoDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    logoDragDepthRef.current = 0;
    setIsDraggingLogos(false);
    if (processingLogos) return;

    const droppedFiles = Array.from(e.dataTransfer?.files || []);
    if (droppedFiles.length === 0) return;
    await processBrandLogoFiles(droppedFiles);
  };

  const handleBrandLogoNameChange = (index: number, value: string) => {
    const nextNames = brandLogos.map((_, idx) => (idx === index ? value : brandLogoNames[idx] || ''));
    onChange({ brandLogoNames: nextNames });
  };

  const handleRemoveBrandLogo = (indexToRemove: number) => {
    onChange({
      brandLogos: brandLogos.filter((_, idx) => idx !== indexToRemove),
      brandLogoNames: brandLogoNames.filter((_, idx) => idx !== indexToRemove),
    });
  };

  const handleMoveBrandLogo = (index: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= brandLogos.length) return;
    const nextLogos = [...brandLogos];
    const nextNames = [...brandLogoNames];
    [nextLogos[index], nextLogos[targetIndex]] = [nextLogos[targetIndex], nextLogos[index]];
    [nextNames[index], nextNames[targetIndex]] = [nextNames[targetIndex], nextNames[index]];
    onChange({ brandLogos: nextLogos, brandLogoNames: nextNames });
  };

  const handleClearAllBrandLogos = () => {
    if (window.confirm('Bạn có chắc chắn muốn xóa toàn bộ ảnh logo?')) {
      onChange({ brandLogos: [], brandLogoNames: [] });
    }
  };

  // Drag & drop state for Hero video / poster
  const [isDraggingHeroMedia, setIsDraggingHeroMedia] = useState(false);
  const [heroDragKind, setHeroDragKind] = useState<'video' | 'image' | 'unknown'>('unknown');
  const heroDragDepthRef = useRef(0);

  // Dedicated drag & drop state for Hero Poster box
  const [isDraggingPosterZone, setIsDraggingPosterZone] = useState(false);
  const posterDragDepthRef = useRef(0);

  // Global window drag detection to disable pointer-events on iframes & prevent drop swallowing
  const [isWindowDragging, setIsWindowDragging] = useState(false);
  const windowDragDepthRef = useRef(0);

  useEffect(() => {
    const handleWindowDragEnter = (e: DragEvent) => {
      windowDragDepthRef.current += 1;
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
      setIsWindowDragging(true);
    };
    const handleWindowDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };
    const handleWindowDragLeave = () => {
      windowDragDepthRef.current = Math.max(0, windowDragDepthRef.current - 1);
      if (windowDragDepthRef.current === 0) {
        setIsWindowDragging(false);
      }
    };
    const handleWindowDrop = () => {
      windowDragDepthRef.current = 0;
      setIsWindowDragging(false);
    };

    window.addEventListener('dragenter', handleWindowDragEnter);
    window.addEventListener('dragover', handleWindowDragOver);
    window.addEventListener('dragleave', handleWindowDragLeave);
    window.addEventListener('drop', handleWindowDrop);

    return () => {
      window.removeEventListener('dragenter', handleWindowDragEnter);
      window.removeEventListener('dragover', handleWindowDragOver);
      window.removeEventListener('dragleave', handleWindowDragLeave);
      window.removeEventListener('drop', handleWindowDrop);
    };
  }, []);

  // Core handler: Tải trực tiếp file video nền ngắn (.mp4 / .webm) lên Cloudflare R2 (< 15MB)
  const handleUploadHeroVideoFile = async (file: File) => {
    const lowerName = file.name.toLowerCase();
    const isVideo =
      lowerName.endsWith('.mp4') || lowerName.endsWith('.webm') || file.type.startsWith('video/');
    if (!isVideo) {
      setHeroVideoUploadError('Vui lòng chọn file video định dạng .mp4 hoặc .webm');
      setHeroVideoUploadSuccess(null);
      if (heroVideoFileInputRef.current) heroVideoFileInputRef.current.value = '';
      return;
    }

    const MAX_VIDEO_BYTES = 15 * 1024 * 1024; // 15MB
    if (file.size > MAX_VIDEO_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      setHeroVideoUploadError(
        `File video vượt quá 15MB (${sizeMB}MB). Vui lòng nén video dưới 15MB để tải nhanh và tiết kiệm dung lượng Cloudflare R2`
      );
      setHeroVideoUploadSuccess(null);
      if (heroVideoFileInputRef.current) heroVideoFileInputRef.current.value = '';
      return;
    }

    try {
      setUploadingHeroVideo(true);
      setHeroVideoUploadError(null);
      setHeroVideoUploadSuccess(null);
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2);
      setHeroVideoUploadProgress(`${sizeMB}MB`);

      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.url) {
        throw new Error(data.error || 'Lỗi khi tải video lên Cloudflare R2');
      }

      const uploadedUrl = data.url;
      onChange({
        showreelUrl: uploadedUrl,
        heroBgUrl: uploadedUrl,
        heroBgType: 'video',
        heroVideoStart: 0,
        heroVideoEnd: 15,
      });

      setHeroVideoUploadSuccess(
        `Đã tải video nền lên Cloudflare R2 (${sizeMB}MB), gắn cache CDN 1 năm`
      );
    } catch (err: unknown) {
      console.error('Failed to upload hero video to R2:', err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setHeroVideoUploadError(`Lỗi tải video lên R2: ${errMsg}`);
    } finally {
      setUploadingHeroVideo(false);
      setHeroVideoUploadProgress(null);
      if (heroVideoFileInputRef.current) {
        heroVideoFileInputRef.current.value = '';
      }
    }
  };

  const handleUploadHeroVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleUploadHeroVideoFile(file);
    }
  };

  // Core handler: Nén WebP và tải ảnh Poster 0ms lên Cloudflare R2
  const handleUploadPosterFile = async (file: File) => {
    try {
      setUploadingPoster(true);
      setPosterCaptureError(null);
      setPosterCaptureSuccess(null);

      // 1. Nén ảnh thành WebP dưới 400KB
      const res = await compressImageToWebP(file, 1920, 400 * 1024);

      // 2. Upload lên Cloudflare R2
      let uploadedUrl: string | undefined;
      try {
        const formData = new FormData();
        formData.append('file', res.file);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (uploadRes.ok) {
          const data = await uploadRes.json();
          if (data && data.success && data.url) {
            uploadedUrl = data.url;
          }
        }
      } catch (uploadErr) {
        console.warn('R2 poster upload notice, using local WebP:', uploadErr);
      }

      const finalUrl = await resolveSafeUploadedImageUrl(uploadedUrl, res.dataUrl);

      onChange({
        heroPosterUrl: finalUrl,
      });
      setPosterCaptureSuccess('Đã nén và tải ảnh bìa lên Cloudflare R2');
    } catch (err) {
      console.error('Failed to compress/upload poster image:', err);
      setPosterCaptureError('Lỗi tải ảnh poster.');
    } finally {
      setUploadingPoster(false);
      if (posterFileInputRef.current) {
        posterFileInputRef.current.value = '';
      }
    }
  };

  const handlePosterFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleUploadPosterFile(file);
    }
  };

  // Dedicated Drag & Drop handlers for Hero Poster box
  const handlePosterDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    posterDragDepthRef.current += 1;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    setIsDraggingPosterZone(true);
  };

  const handlePosterDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDraggingPosterZone) setIsDraggingPosterZone(true);
  };

  const handlePosterDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    posterDragDepthRef.current = Math.max(0, posterDragDepthRef.current - 1);
    if (posterDragDepthRef.current === 0) {
      setIsDraggingPosterZone(false);
    }
  };

  const handlePosterDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    posterDragDepthRef.current = 0;
    setIsDraggingPosterZone(false);

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const lowerName = file.name.toLowerCase();
    const isImage =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|avif|jfif|bmp|gif|heic)$/i.test(lowerName);

    if (isImage) {
      await handleUploadPosterFile(file);
    } else {
      setPosterCaptureError(
        'Vui lòng kéo thả file ảnh (.jpg, .png, .webp, .avif) vào khung Ảnh bìa Hero.'
      );
    }
  };

  // Core handler: Nén WebP và tải ảnh chân dung (mục Hồ sơ) lên Cloudflare R2
  const handleUploadPortraitFile = async (file: File) => {
    try {
      setUploadingPortrait(true);
      setPortraitUploadError(null);
      setPortraitUploadSuccess(null);

      // 1. Nén ảnh dọc 3:4 thành WebP dưới 250KB (khung hiển thị lớn nhất 344px)
      const res = await compressImageToWebP(file, 960, 250 * 1024);

      // 2. Upload lên Cloudflare R2
      let uploadedUrl: string | undefined;
      try {
        const formData = new FormData();
        formData.append('file', res.file);
        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (uploadRes.ok) {
          const data = await uploadRes.json();
          if (data && data.success && data.url) {
            uploadedUrl = data.url;
          }
        }
      } catch (uploadErr) {
        console.warn('R2 portrait upload notice, using local WebP:', uploadErr);
      }

      const finalUrl = await resolveSafeUploadedImageUrl(uploadedUrl, res.dataUrl);

      onChange({ portraitUrl: finalUrl });
      setPortraitUploadSuccess('Đã nén WebP và tải chân dung lên Cloudflare R2');
    } catch (err) {
      console.error('Failed to compress/upload portrait image:', err);
      setPortraitUploadError('Lỗi tải ảnh chân dung.');
    } finally {
      setUploadingPortrait(false);
      if (portraitFileInputRef.current) {
        portraitFileInputRef.current.value = '';
      }
    }
  };

  const handlePortraitFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleUploadPortraitFile(file);
    }
  };

  // Dedicated Drag & Drop handlers for the Portrait box
  const handlePortraitDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    portraitDragDepthRef.current += 1;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    setIsDraggingPortrait(true);
  };

  const handlePortraitDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDraggingPortrait) setIsDraggingPortrait(true);
  };

  const handlePortraitDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    portraitDragDepthRef.current = Math.max(0, portraitDragDepthRef.current - 1);
    if (portraitDragDepthRef.current === 0) {
      setIsDraggingPortrait(false);
    }
  };

  const handlePortraitDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    portraitDragDepthRef.current = 0;
    setIsDraggingPortrait(false);

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const isImage =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|avif|jfif|heic)$/i.test(file.name);

    if (isImage) {
      await handleUploadPortraitFile(file);
    } else {
      setPortraitUploadError(
        'Vui lòng kéo thả file ảnh (.jpg, .png, .webp, .avif) vào khung Ảnh chân dung.'
      );
    }
  };

  // Drag & drop handlers for Hero preview box
  const handleHeroDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    heroDragDepthRef.current += 1;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    setIsDraggingHeroMedia(true);
    if (e.dataTransfer?.items && e.dataTransfer.items.length > 0) {
      const item = e.dataTransfer.items[0];
      if (item.type.startsWith('video/')) {
        setHeroDragKind('video');
      } else if (item.type.startsWith('image/')) {
        setHeroDragKind('image');
      } else {
        setHeroDragKind('unknown');
      }
    }
  };

  const handleHeroDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDraggingHeroMedia) setIsDraggingHeroMedia(true);
  };

  const handleHeroDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    heroDragDepthRef.current = Math.max(0, heroDragDepthRef.current - 1);
    if (heroDragDepthRef.current === 0) {
      setIsDraggingHeroMedia(false);
      setHeroDragKind('unknown');
    }
  };

  const handleHeroDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    heroDragDepthRef.current = 0;
    setIsDraggingHeroMedia(false);
    setHeroDragKind('unknown');

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    const lowerName = file.name.toLowerCase();
    const isVideo =
      lowerName.endsWith('.mp4') || lowerName.endsWith('.webm') || file.type.startsWith('video/');
    const isImage =
      file.type.startsWith('image/') ||
      /\.(jpe?g|png|webp|avif|jfif|bmp|gif|heic)$/i.test(lowerName);

    if (isVideo) {
      await handleUploadHeroVideoFile(file);
    } else if (isImage) {
      await handleUploadPosterFile(file);
    } else {
      setHeroVideoUploadError(
        'Vui lòng kéo thả file Video (.mp4, .webm) hoặc file Ảnh Poster (.jpg, .png, .webp).'
      );
    }
  };

  // Chụp trực tiếp khung hình đang phát của video làm Poster 0ms (Không cần tải file ảnh lên)
  const handleCaptureCurrentFrameAsPoster = async () => {
    const video = previewVideoRef.current;
    if (!video) return;

    try {
      setCapturingPoster(true);
      setPosterCaptureError(null);
      setPosterCaptureSuccess(null);

      const width = video.videoWidth || 1920;
      const height = video.videoHeight || 1080;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Không thể khởi tạo Canvas 2D context.');
      }

      ctx.drawImage(video, 0, 0, width, height);

      const blob = await new Promise<Blob | null>((resolve, reject) => {
        try {
          canvas.toBlob((b) => resolve(b), 'image/webp', 0.95);
        } catch (err) {
          reject(err);
        }
      });

      if (!blob) {
        throw new Error('Chụp frame thất bại. Trình duyệt không thể trích xuất dữ liệu ảnh từ video.');
      }

      const frameTimeStr = formatVideoDuration(video.currentTime);
      const safeTimeName = frameTimeStr.replace(':', '-');
      const tempFile = new File([blob], `hero-poster-${safeTimeName}.webp`, { type: 'image/webp' });
      const compResult = await compressImageToWebP(tempFile, 1920, 400 * 1024);

      let uploadedUrl: string | undefined;
      const formData = new FormData();
      formData.append('file', compResult.file);

      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });
        if (res.ok) {
          const uploadRes = await res.json();
          if (uploadRes && uploadRes.success && uploadRes.url) {
            uploadedUrl = uploadRes.url;
          }
        }
      } catch (uploadErr) {
        console.warn('Upload notice, using local WebP preview:', uploadErr);
      }

      const finalUrl = await resolveSafeUploadedImageUrl(uploadedUrl, compResult.dataUrl);

      onChange({
        heroPosterUrl: finalUrl,
      });

      setPosterCaptureSuccess(
        `Đã chụp khung hình tại ${frameTimeStr} (${width}x${height}, WebP) và lưu làm poster`
      );
    } catch (err: unknown) {
      console.error('Failed to capture frame as poster:', err);
      const errMsg = err instanceof Error ? err.message : String(err);
      setPosterCaptureError(`Lỗi chụp frame: ${errMsg}`);
    } finally {
      setCapturingPoster(false);
    }
  };

  // Synchronize preview player and ensure autoplay when video source or startSec/endSec changes
  useEffect(() => {
    const video = previewVideoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');

    const tryPlay = () => {
      video.defaultMuted = true;
      video.muted = true;
      const p = video.play();
      if (p !== undefined) {
        p.catch(() => {});
      }
    };

    tryPlay();
  }, [currentVideoUrl]);

  const handleTimeUpdate = () => {
    const video = previewVideoRef.current;
    if (!video) return;
    setCurrentTime(video.currentTime);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const offset = 140;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  };

  const inputClass =
    'w-full bg-[var(--bg-paper-sunken)] border border-white/15 rounded-[var(--radius-tag)] px-4 py-2.5 text-sm text-white focus:bg-[#202124] focus:border-[var(--accent-cobalt)] focus:outline-none transition-colors placeholder:text-[#888b91]';
  const textareaClass =
    'w-full bg-[var(--bg-paper-sunken)] border border-white/15 rounded-[var(--radius-tag)] px-4 py-3 text-sm text-white leading-relaxed min-h-[110px] resize-y focus:bg-[#202124] focus:border-[var(--accent-cobalt)] focus:outline-none transition-colors placeholder:text-[#888b91]';
  const labelClass = 'text-xs font-medium text-[#b8babf]';
  const helperClass = 'text-xs text-[#888b91] mt-1.5';

  const storedRoles =
    Array.isArray(profile.roles) && profile.roles.length > 0
      ? profile.roles
      : normalizeRoleList(undefined, profile.roleTitle);
  const editableRoles = storedRoles.length > 0 ? storedRoles : [''];

  const updateRoleAt = (index: number, value: string) => {
    const next = [...editableRoles];
    next[index] = value;
    onChange({ roles: next });
  };

  const removeRoleAt = (index: number) => {
    if (editableRoles.length <= 1) return;
    onChange({ roles: editableRoles.filter((_, i) => i !== index) });
  };

  const addRole = () => {
    onChange({ roles: [...editableRoles, ''] });
  };

  const handleRoleBlur = (index: number, value: string) => {
    const trimmed = value.trim();
    if (trimmed === value) return;
    if (!trimmed && editableRoles.length > 1) {
      removeRoleAt(index);
      return;
    }
    updateRoleAt(index, trimmed);
  };

  return (
    <div className="admin-tab admin-tab--settings w-full space-y-6">
      {/* Quick Jump Anchor Pill Bar */}
      <div className="admin-quicknav">
        <div className="no-scrollbar">
          {NAV_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                if (sec.id === 'section-hero-media') setShowAdvancedHeroMedia(true);
                scrollToSection(sec.id);
              }}
              className="admin-quicknav__item"
            >
              <span>{sec.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 01. ĐỊNH DANH & HỒ SƠ NĂNG LỰC */}
      <section
        id="section-identity"
        className="admin-panel scroll-mt-24 space-y-6"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border-grid)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] dinco-meta shrink-0">
                01
              </span>
              <h2 className="font-display text-lg font-bold text-[var(--ink-navy)]">
                Định danh &amp; hồ sơ năng lực
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed pl-9.5">
              Tên nghệ danh chính, định danh chuyên môn và lời tựa năng lực xuất hiện tại thanh điều hướng &amp; mở đầu Hero.
            </p>
          </div>
          <div className="pl-9.5 sm:pl-0 shrink-0">
            <span className="dinco-meta px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--bg-paper-sunken)] text-[var(--ink-navy)] border border-[var(--border-grid)] inline-flex items-center gap-1.5">
              <User className="w-3 h-3 text-[var(--accent-cobalt)]" />
              Header &amp; Hero
            </span>
          </div>
        </div>

        {/* Inputs: 2-column balanced grid */}
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className={labelClass}>Tên nghệ danh chính (Headline)</label>
                <CharCounterBadge current={(profile.fullName || '').length} recommendedMax={60} />
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--ink-muted)]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={profile.fullName}
                  onChange={(e) => onChange({ fullName: e.target.value })}
                  className={`${inputClass} pl-10 font-bold`}
                  placeholder="Trần Quốc Vinh"
                />
              </div>
              <p className={helperClass}>Tên nhận diện xuất hiện tại đỉnh trang chủ và thanh điều hướng.</p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className={labelClass}>Định danh chuyên môn (Roles)</label>
                <CharCounterBadge current={(profile.roleTitle || '').length} recommendedMax={60} />
              </div>
              <div className="space-y-2">
                {editableRoles.map((role, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--ink-muted)]">
                        <Briefcase className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        value={role}
                        onChange={(e) => updateRoleAt(index, e.target.value)}
                        onBlur={(e) => handleRoleBlur(index, e.target.value)}
                        className={`${inputClass} pl-10 font-semibold`}
                        placeholder="Videographer"
                        aria-label={`Vai trò ${index + 1}`}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => removeRoleAt(index)}
                      disabled={editableRoles.length <= 1}
                      aria-label={`Xoá vai trò ${index + 1}`}
                      title="Xoá vai trò"
                      className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-tag)] border border-[var(--border-grid)] bg-[var(--bg-paper-sunken)] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent-rec)] hover:text-[var(--accent-rec)] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addRole}
                className="mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-[var(--radius-pill)] border border-[var(--border-grid)] bg-[var(--bg-paper-sunken)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-navy)] transition-colors hover:bg-[var(--bg-sticker)]"
              >
                <Plus className="h-3.5 w-3.5 text-[var(--accent-cobalt)]" />
                Thêm vai trò
              </button>
              <p className={helperClass}>
                Mỗi dòng là một vai trò; hiển thị ngăn cách bởi dấu chấm giữa (·) trên Hero.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className={labelClass}>Định vị năng lực (Positioning)</label>
                <CharCounterBadge current={(profile.positioning || '').length} recommendedMax={120} />
              </div>
              <textarea
                rows={4}
                value={profile.positioning}
                onChange={(e) => onChange({ positioning: e.target.value })}
                className={textareaClass}
                placeholder="Chuyên quay phim thương mại, dựng hậu kỳ tốc độ cao và motion graphics cho Agency, Brand & Production House."
              />
              <p className={helperClass}>Câu tuyên ngôn ngắn gọn về thế mạnh và đối tượng phục vụ chính.</p>
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className={labelClass}>Cam kết tiến độ (Bio Detail)</label>
                <CharCounterBadge current={(profile.bioDetail || '').length} recommendedMax={280} />
              </div>
              <textarea
                rows={4}
                value={profile.bioDetail}
                onChange={(e) => onChange({ bioDetail: e.target.value })}
                className={textareaClass}
                placeholder="Tập trung vào bố cục rõ ý, nhịp dựng chắc tay và bàn giao đúng hẹn"
              />
              <p className={helperClass}>Khuyến nghị ≤ 280 ký tự để hiển thị gọn trên Hồ sơ cá nhân.</p>
            </div>
          </div>

          {/* Ảnh chân dung (mục Hồ sơ): preview 3:4 + upload nén WebP lên R2 */}
          <div
            onDragEnter={handlePortraitDragEnter}
            onDragOver={handlePortraitDragOver}
            onDragLeave={handlePortraitDragLeave}
            onDrop={handlePortraitDrop}
            className={`relative flex flex-col gap-5 rounded-2xl border p-4 transition-colors duration-200 sm:flex-row ${
              isDraggingPortrait
                ? 'border-dashed !border-[#0088ff] bg-[#0088ff]/10'
                : 'border-[var(--border-grid)] bg-[var(--bg-sticker)]'
            }`}
          >
            {isDraggingPortrait && (
              <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0088ff] bg-[#0088ff]/15 p-4 text-center">
                <Image className="mb-1.5 h-6 w-6 text-[#4da6ff]" />
                <p className="text-xs font-semibold text-white">Thả ảnh chân dung vào đây</p>
              </div>
            )}

            <div
              role="button"
              tabIndex={0}
              aria-label="Đổi ảnh chân dung mục Hồ sơ"
              onClick={() => portraitFileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  portraitFileInputRef.current?.click();
                }
              }}
              className="group relative aspect-[3/4] w-36 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-white/10 bg-[#0f0f10]"
            >
              {profile.portraitUrl ? (
                <>
                  <img
                    src={profile.portraitUrl}
                    alt="Ảnh chân dung hiện tại"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/50 p-2 text-center text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Upload className="mb-1 h-4 w-4" />
                    <span className="text-[11px] font-medium">Bấm để thay</span>
                  </div>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-3 text-center text-[#888b91]">
                  <User className="h-5 w-5 text-[#4da6ff]" />
                  <p className="text-[11px] font-semibold text-white">Ảnh mặc định</p>
                  <p className="text-[10px] leading-snug">Bấm hoặc thả ảnh dọc 3:4 để thay</p>
                </div>
              )}
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <User className="h-4 w-4 text-[var(--app-text-3)]" />
                  <span className="text-xs font-bold text-white">Ảnh chân dung (mục Hồ sơ)</span>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                    portraitIsCustomUpload
                      ? 'bg-emerald-500/10 text-[#4ade80]'
                      : 'bg-[#1c1d1f] text-[#888b91]'
                  }`}
                >
                  {portraitIsCustomUpload ? 'Ảnh riêng (R2)' : 'Mặc định trong bundle'}
                </span>
              </div>

              <p className="text-[11px] leading-relaxed text-[#b8babf]">
                Ảnh dọc tỉ lệ 3:4, hiển thị khung tối đa 344px ở mục Hồ sơ. Tự nén WebP ≤ 250KB và
                tải lên Cloudflare R2.
              </p>

              <input
                ref={portraitFileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePortraitFileUpload}
                className="hidden"
              />

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => portraitFileInputRef.current?.click()}
                  disabled={uploadingPortrait}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0088ff] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#2b9bff] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {uploadingPortrait ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Đang nén WebP &amp; R2...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-3.5 w-3.5" />
                      <span>Tải chân dung từ máy</span>
                    </>
                  )}
                </button>

                {profile.portraitUrl && (
                  <button
                    type="button"
                    onClick={() => onChange({ portraitUrl: '' })}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#ff8a8a]/30 bg-[#0f0f10] px-3 py-2 text-xs font-semibold text-[#ff8a8a] transition-colors hover:bg-[#ff8a8a]/15"
                    title="Xoá ảnh riêng, quay về ảnh mặc định"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Gỡ</span>
                  </button>
                )}
              </div>

              {portraitUploadSuccess && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#4ade80]" role="status">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {portraitUploadSuccess}
                </p>
              )}
              {portraitUploadError && (
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-[#ff8a8a]" role="alert">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {portraitUploadError}
                </p>
              )}

              <input
                type="text"
                value={profile.portraitUrl || ''}
                onChange={(e) => onChange({ portraitUrl: e.target.value })}
                placeholder="Hoặc dán URL ảnh chân dung trực tiếp (https://...)"
                className="w-full rounded-lg border border-white/10 bg-[#0f0f10] px-3 py-2 font-mono text-xs text-white focus:border-[#0088ff] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 02. THÔNG TIN LIÊN HỆ & ĐỊA BÀN HOẠT ĐỘNG */}
      <section
        id="section-contact"
        className="admin-panel scroll-mt-32 space-y-6"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-5 border-b border-[var(--border-grid)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] dinco-meta shrink-0">
                02
              </span>
              <h2 className="font-display text-lg font-bold text-[var(--ink-navy)] tracking-tight">
                Kênh liên hệ &amp; địa bàn hoạt động
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed pl-9.5">
              Xuất hiện tại thanh điều hướng Navbar, khối chân trang Footer và hộp thoại gửi brief nhanh khi đối tác bấm nút liên hệ.
            </p>
          </div>
          <div className="pl-9.5 sm:pl-0 shrink-0">
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[var(--bg-paper-sunken)] text-[var(--ink-navy)] border border-[var(--border-grid)] flex items-center gap-1">
              <Mail className="w-3 h-3 text-[var(--accent-cobalt)]" />
              Navbar · Footer · Modal
            </span>
          </div>
        </div>

        {/* Inputs: Balanced 4-card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass}>Email công việc</label>
              <span className="text-xs font-medium text-[#888b91] bg-[#1c1d1f] px-1.5 py-0.5 rounded">
                Chính
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/45">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => onChange({ email: e.target.value })}
                className={`${inputClass} pl-10`}
                placeholder="vinh.film@gmail.com"
              />
            </div>
            <p className={helperClass}>Kênh nhận brief văn bản chính thức.</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass}>Số Zalo / Hotline</label>
              <span className="text-xs font-medium text-[#888b91] bg-[#1c1d1f] px-1.5 py-0.5 rounded">
                Hotline
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/45">
                <Phone className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={profile.zalo}
                onChange={(e) => onChange({ zalo: e.target.value, phone: e.target.value })}
                className={`${inputClass} pl-10`}
                placeholder="0908 123 456"
              />
            </div>
            <p className={helperClass}>Tự động đồng bộ sang trường điện thoại.</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass}>Telegram Username</label>
              <span className="text-xs font-medium text-[#888b91] bg-[#1c1d1f] px-1.5 py-0.5 rounded">
                Chat
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/45">
                <Send className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={profile.telegram}
                onChange={(e) => onChange({ telegram: e.target.value })}
                className={`${inputClass} pl-10 font-mono text-xs`}
                placeholder="@quocvinhfilm"
              />
            </div>
            <p className={helperClass}>Hỗ trợ trao đổi nhanh với Agency quốc tế.</p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass}>Địa bàn hoạt động</label>
              <span className="text-xs font-medium text-[#888b91] bg-[#1c1d1f] px-1.5 py-0.5 rounded">
                Khu vực
              </span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-white/45">
                <MapPin className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={profile.location}
                onChange={(e) => onChange({ location: e.target.value })}
                className={`${inputClass} pl-10`}
                placeholder="TP. Hồ Chí Minh"
              />
            </div>
            <p className={helperClass}>Thành phố nhận đi quay trực tiếp (On-set).</p>
          </div>
        </div>
      </section>

      {/* 03. DÒNG DẪN & KHỐI CHỐT FOOTER */}
      <section
        id="section-copy-footer"
        className="admin-panel scroll-mt-32 space-y-6"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-5 border-b border-[var(--border-grid)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] dinco-meta shrink-0">
                03
              </span>
              <h2 className="font-display text-lg font-bold text-[var(--ink-navy)] tracking-tight">
                Dòng dẫn &amp; khối chốt footer
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed pl-9.5">
              Tinh chỉnh lời tựa cho danh mục Dự án, Dịch vụ Agency và lời kêu gọi kèm cam kết báo giá ở khối chân trang.
            </p>
          </div>
          <div className="pl-9.5 sm:pl-0 shrink-0">
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[var(--bg-paper-sunken)] text-[var(--ink-muted)] border border-[var(--border-grid)] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-[var(--accent-cobalt)]" />
              Kèm Live Preview
            </span>
          </div>
        </div>

        {/* Inputs & Live Preview layout */}
        <div className="space-y-6">
          {/* Dòng dẫn phân mục: 2 cột */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelClass}>Lời tựa mục &quot;DỰ ÁN ĐÃ THỰC HIỆN&quot;</label>
                <span className="text-xs font-medium text-[var(--ink-muted)] bg-[var(--bg-paper-sunken)] px-2 py-0.5 rounded">
                  Mục Dự án
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--ink-muted)]">
                  <Clapperboard className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={profile.projectsSubtitle}
                  onChange={(e) => onChange({ projectsSubtitle: e.target.value })}
                  className={`${inputClass} pl-10`}
                  placeholder="Chọn từng nhóm hạng mục bên dưới để xem sản phẩm thực tế đã bàn giao."
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className={labelClass}>Lời tựa mục &quot;3 ĐẦU VIỆC THỰC CHIẾN&quot;</label>
                <span className="text-xs font-medium text-[var(--ink-muted)] bg-[var(--bg-paper-sunken)] px-2 py-0.5 rounded">
                  Mục Agency
                </span>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[var(--ink-muted)]">
                  <Layers className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={profile.agencySubtitle}
                  onChange={(e) => onChange({ agencySubtitle: e.target.value })}
                  className={`${inputClass} pl-10`}
                  placeholder="Quy trình sản xuất tinh gọn, bảo đảm chất lượng hình ảnh cao nhất trong thời gian ngắn nhất."
                />
              </div>
            </div>
          </div>

          {/* Khối chốt Footer CTA */}
          <div className="pt-2 border-t border-[var(--border-grid)] space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* Cột trái: Form nhập Footer CTA */}
              <div className="md:col-span-6 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={labelClass}>Tiêu đề khối chốt dự án (Footer CTA)</label>
                    <CharCounterBadge current={(profile.footerTitle || '').length} recommendedMax={60} />
                  </div>
                  <input
                    type="text"
                    value={profile.footerTitle}
                    onChange={(e) => onChange({ footerTitle: e.target.value })}
                    className={`${inputClass} font-bold uppercase`}
                    placeholder="GỬI BRIEF DỰ ÁN CỦA BẠN"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={labelClass}>Mô tả cam kết báo giá (Footer CTA)</label>
                    <CharCounterBadge current={(profile.footerDescription || '').length} recommendedMax={220} />
                  </div>
                  <textarea
                    rows={3}
                    value={profile.footerDescription}
                    onChange={(e) => onChange({ footerDescription: e.target.value })}
                    className={textareaClass}
                    placeholder="Báo giá rõ theo từng hạng mục trong 2 giờ. Hỗ trợ nhận file dựng từ xa (Remote) hoặc đi quay trực tiếp tại TP.HCM."
                  />
                  <p className={helperClass}>
                    Hiển thị dưới tiêu đề khối liên hệ
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={labelClass}>Trạng thái nhận lịch (Navbar Badge)</label>
                    <CharCounterBadge current={(profile.availabilityText || '').length} recommendedMax={45} />
                  </div>
                  <input
                    type="text"
                    value={profile.availabilityText || ''}
                    onChange={(e) => onChange({ availabilityText: e.target.value })}
                    className={inputClass}
                    placeholder="Đang nhận lịch quay dựng"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className={labelClass}>Câu tuyên ngôn làm nghề (Manifesto)</label>
                    <CharCounterBadge current={(profile.manifestoQuote || '').length} recommendedMax={180} />
                  </div>
                  <textarea
                    rows={2}
                    value={profile.manifestoQuote || ''}
                    onChange={(e) => onChange({ manifestoQuote: e.target.value })}
                    className={textareaClass}
                    placeholder="Một video tốt không cần quá cầu kỳ — chỉ cần khung hình rõ ý, nhịp dựng đúng cảm xúc và bàn giao đúng hẹn."
                  />
                </div>
              </div>

              {/* Cột phải: Live Preview mô phỏng chân trang thực tế */}
              <div className="md:col-span-6">
                <div className="p-5 rounded-2xl bg-[#0a0b10] border border-white/10 text-white space-y-3.5">
                  <div className="flex items-center justify-between text-[11px] text-white/60 border-b border-white/10 pb-2.5">
                    <span className="dinco-meta text-xs text-white/55">
                      Mô phỏng hiển thị Chân trang (Live Preview)
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#4ade80] font-medium text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                      Thời gian thực
                    </span>
                  </div>

                  <div className="space-y-1.5 py-1">
                    <h4 className="type-subtitle text-white leading-snug">
                      {profile.footerTitle || 'Sẵn sàng cho dự án tiếp theo'}
                    </h4>
                    <p className="text-xs text-white/75 leading-relaxed">
                      {profile.footerDescription ||
                        'Báo giá rõ theo từng hạng mục trong 2 giờ. Hỗ trợ nhận file dựng từ xa (Remote) hoặc đi quay trực tiếp tại TP.HCM.'}
                    </p>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-white/10">
                    <div className="px-3.5 py-2 rounded-[9px] bg-white text-black font-semibold text-xs inline-flex items-center gap-1.5">
                      <span>Gửi brief dự án</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs text-white/55 font-mono">
                      {profile.location || 'TP. Hồ Chí Minh'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04. PARTNER RAIL — thương hiệu & studio đã hợp tác */}
      <section
        id="section-marquee"
        className="admin-panel scroll-mt-32 space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--border-grid)]">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)] dinco-meta shrink-0">
                04
              </span>
              <h2 className="font-display text-lg font-bold text-[var(--ink-navy)] tracking-tight">
                Thương hiệu &amp; studio đã hợp tác
              </h2>
            </div>
            <p className="text-xs text-[var(--ink-muted)] leading-relaxed pl-9.5">
              Partner rail chuyển động chậm, lặp liền mạch trên trang chủ, phù hợp khi hợp tác nhiều nhãn hàng. Tải lên <strong>.jpg</strong>, <strong>.png</strong>, <strong>.webp</strong> hoặc <strong>.svg</strong> — mặc định giữ nguyên màu thật trong plate tối, kể cả ảnh JPEG nền trắng. Tên thương hiệu là tùy chọn.
            </p>
          </div>

          {/* Toggle Bật / Tắt Marquee */}
          <div className="pl-9.5 sm:pl-0 shrink-0 flex flex-col items-start sm:items-end gap-2">
            <label className="inline-flex items-center gap-2.5 cursor-pointer bg-[var(--bg-paper)] px-3.5 py-2 rounded-xl border border-[var(--border-grid)] hover:border-[var(--ink-navy)]/30 transition-colors">
              <input
                type="checkbox"
                checked={profile.showBrandMarquee !== false}
                onChange={(e) => onChange({ showBrandMarquee: e.target.checked })}
                className="w-4 h-4 rounded text-[var(--accent-cobalt)] focus:ring-[var(--accent-cobalt)] border-[var(--border-grid)] cursor-pointer"
              />
              <span className="text-xs font-semibold text-[var(--ink-navy)]">
                Hiển thị dải logo trên trang chủ
              </span>
            </label>
            <label className="inline-flex items-center gap-2.5 cursor-pointer bg-[var(--bg-paper)] px-3.5 py-2 rounded-xl border border-[var(--border-grid)] hover:border-[var(--ink-navy)]/30 transition-colors">
              <input
                type="checkbox"
                checked={profile.showPartnerNames === true}
                onChange={(e) => onChange({ showPartnerNames: e.target.checked })}
                className="w-4 h-4 rounded text-[var(--accent-cobalt)] focus:ring-[var(--accent-cobalt)] border-[var(--border-grid)] cursor-pointer"
              />
              <span className="text-xs font-semibold text-[var(--ink-navy)]">
                Hiển thị tên thương hiệu dưới logo
              </span>
            </label>
          </div>
        </div>

        {/* Content of Marquee Section */}
        {profile.showBrandMarquee !== false ? (
          <div className="space-y-6">
            {/* Hidden Multi-file input for Logo PNGs */}
            <input
              ref={brandLogoFileInputRef}
              type="file"
              multiple
              accept="image/png,image/webp,image/jpeg,image/svg+xml"
              className="hidden"
              onChange={handleUploadBrandLogos}
            />

            {/* KÉO THẢ HOẶC TẢI TRỰC TIẾP NHIỀU FILE LOGO .PNG & XỬ LÝ CANVAS TRẮNG */}
            <div
              onDragEnter={handleLogoDragEnter}
              onDragOver={handleLogoDragOver}
              onDragLeave={handleLogoDragLeave}
              onDrop={handleLogoDrop}
              className={`relative p-5 rounded-2xl border-2 transition-colors duration-200 space-y-4 ${
                isDraggingLogos
                  ? 'border-dashed border-[#0088ff] bg-[#0088ff]/10'
                  : 'border-white/10 bg-[#1c1d1f]'
              }`}
            >
              {/* Drag & Drop Active Overlay */}
              {isDraggingLogos && (
                <div className="pointer-events-none absolute inset-0 z-20 rounded-2xl border-2 border-dashed border-[#0088ff] bg-[#0088ff]/10 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#0088ff] text-white flex items-center justify-center mb-3">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm sm:text-base font-medium text-white bg-[#0f0f10]/95 px-4 py-2 rounded-xl border border-[#0088ff]/30">
                    {keepOriginalLogo
                      ? 'Thả file logo (.jpg, .png, .webp, .svg) vào đây — màu thật, không tách nền'
                      : 'Thả file logo (.jpg, .png, .webp, .svg) vào đây để chuyển sang màu trắng'}
                  </p>
                </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-semibold text-white flex items-center gap-2">
                    <Image className="w-4 h-4 text-[var(--app-text-3)]" />
                    <span>Logo đối tác ({brandLogos.length})</span>
                  </h3>
                  <p className="text-[11px] text-[#b8babf] mt-0.5">
                    {keepOriginalLogo
                      ? 'Hiển thị nguyên màu trong partner plate tối — phù hợp cả ảnh JPEG nền trắng, không cần logo trong suốt. Điền tên thương hiệu để làm chú thích & alt text.'
                      : 'Tự tách nền trắng và chuyển sang logo trắng (#FFFFFF). Điền tên thương hiệu để làm chú thích & alt text.'}
                  </p>
                  <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-[11px] font-medium text-white/80">
                    <input
                      type="checkbox"
                      checked={keepOriginalLogo}
                      onChange={(e) => setKeepOriginalLogo(e.target.checked)}
                      className="h-3.5 w-3.5 rounded accent-[#0088ff] cursor-pointer"
                    />
                    <span>Giữ logo gốc (màu thật, không tách nền)</span>
                  </label>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={processingLogos}
                    onClick={() => brandLogoFileInputRef.current?.click()}
                    className="px-4 py-2 bg-[#0088ff] hover:bg-[#2b9bff] disabled:opacity-40 text-white rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 active:scale-[0.985]"
                  >
                    {processingLogos ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang xử lý...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>Tải logo (.jpg, .png, .webp)</span>
                      </>
                    )}
                  </button>

                  {brandLogos.length > 0 && (
                    <button
                      type="button"
                      onClick={handleClearAllBrandLogos}
                      className="px-3 py-2 bg-[#ff8a8a]/10 hover:bg-[#ff8a8a]/18 text-[#ff8a8a] border border-[#ff8a8a]/30 rounded-xl text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1"
                      title="Xóa tất cả logo (tự động ẩn dải logo trên trang chủ)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Xóa tất cả logo</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Status notifications */}
              {processingLogos && (
                <div className="flex items-center gap-2.5 p-3.5 bg-[#0088ff]/12 border border-[#0088ff]/30 rounded-xl text-xs text-[#4da6ff]">
                  <Loader2 className="w-4 h-4 text-[var(--app-text-3)] animate-spin shrink-0" />
                  <span className="font-medium">{logoUploadProgress}</span>
                </div>
              )}

              {logoUploadError && (
                <div className="flex items-center gap-2.5 p-3.5 bg-[#ff8a8a]/10 border border-[#ff8a8a]/30 rounded-xl text-xs text-[#ff8a8a]">
                  <AlertCircle className="w-4 h-4 text-[#ff8a8a] shrink-0" />
                  <span className="font-medium">{logoUploadError}</span>
                </div>
              )}

              {!processingLogos && logoUploadProgress && (
                <div className="flex items-center gap-2.5 p-3 bg-[#4ade80]/10 border border-[#4ade80]/25 rounded-xl text-xs text-[#4ade80]">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="font-medium">{logoUploadProgress}</span>
                </div>
              )}

              {/* Partner gallery: real colour plates, editable names, reorder and remove */}
              {brandLogos.length > 0 ? (
                <div className="space-y-3">
                  <div
                    className={`p-4 bg-[#0a0a0c] rounded-xl border transition-colors ${
                      isDraggingLogos ? 'border-[#0088ff] bg-blue-950/40' : 'border-white/10'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3 text-[11px] text-white/60">
                      <span className="font-medium">
                        Partner plate màu thật (hỗ trợ .jpg, .png, .webp, .svg). Tên chỉ hiện khi bật công tắc phía trên:
                      </span>
                      <span>Dùng mũi tên để đổi vị trí, dấu X để xóa</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {brandLogos.map((url, idx) => (
                        <div
                          key={`brand-logo-${idx}-${url.slice(-24)}`}
                          className="relative group bg-[#0f0f10] hover:bg-[#16171a] rounded-2xl border border-white/10 hover:border-white/20 p-2.5 flex flex-col gap-2 w-48 shrink-0 transition-colors"
                        >
                          <div className="partner-plate w-full">
                            <MarqueeLogoTile
                              url={url}
                              name={brandLogoNames[idx]}
                              index={idx}
                              showName={profile.showPartnerNames === true}
                            />
                          </div>

                          {profile.showPartnerNames === true ? (
                            <input
                              type="text"
                              value={brandLogoNames[idx] || ''}
                              onChange={(e) => handleBrandLogoNameChange(idx, e.target.value)}
                              aria-label={`Tên thương hiệu cho logo ${idx + 1}`}
                              placeholder="Tên thương hiệu"
                              maxLength={60}
                              className="w-full bg-[#0a0a0c] border border-white/10 rounded px-2 py-1.5 text-[11px] text-white placeholder:text-white/30 focus:border-[#0088ff] focus:outline-none transition-colors"
                            />
                          ) : null}

                          <div className="w-full flex items-center justify-between pt-1.5 border-t border-white/10 text-xs text-white/50">
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveBrandLogo(idx, 'left')}
                                className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent cursor-pointer transition-colors"
                                title="Di chuyển sang trái"
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                              <span className="font-mono text-[11px] text-white/40 tabular-nums">#{idx + 1}</span>
                              <button
                                type="button"
                                disabled={idx === brandLogos.length - 1}
                                onClick={() => handleMoveBrandLogo(idx, 'right')}
                                className="p-1 rounded hover:bg-white/10 text-white/60 hover:text-white disabled:opacity-20 disabled:hover:bg-transparent cursor-pointer transition-colors"
                                title="Di chuyển sang phải"
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveBrandLogo(idx)}
                              className="p-1 rounded hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 cursor-pointer transition-colors"
                              title="Xóa logo này"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Live colour-true plate preview matching the public rail */}
                  <div className="p-4 bg-[#0a0a0c] rounded-xl border border-white/10 overflow-hidden">
                    <p className="text-xs text-[var(--app-text-3)] mb-3">
                      Xem trước trên trang chủ (màu thật, nền tối · #141518):
                    </p>
                    <div className="flex flex-wrap items-start gap-3">
                      {brandLogos.map((url, idx) => (
                        <div
                          key={`sim-${idx}-${url.slice(-24)}`}
                          className="partner-plate w-48 shrink-0"
                        >
                          <MarqueeLogoTile
                            url={url}
                            name={brandLogoNames[idx]}
                            index={idx}
                            showName={profile.showPartnerNames === true}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => !processingLogos && brandLogoFileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !processingLogos) {
                      e.preventDefault();
                      brandLogoFileInputRef.current?.click();
                    }
                  }}
                  className={`p-7 rounded-xl border-2 border-dashed text-center space-y-2 transition-colors cursor-pointer ${
                    isDraggingLogos
                      ? 'border-[#0088ff] bg-[#0088ff]/10'
                      : 'border-white/15 bg-[#0f0f10] hover:border-[#0088ff]/60 hover:bg-[#0088ff]/18'
                  }`}
                >
                  <Upload className="w-8 h-8 text-[#4da6ff]/70 mx-auto" />
                  <p className="text-xs font-semibold text-white">
                    Kéo thả các file logo (.jpg, .png, .webp, .svg) vào đây hoặc bấm để chọn từ máy tính
                  </p>
                  <p className="text-[11px] text-[#888b91] max-w-md mx-auto">
                    Chưa có logo nào — dải logo đang tự động ẩn trên trang chủ. Khi bạn thả ít nhất 1 logo vào đây, dải logo chuyển động màu thật sẽ xuất hiện.
                  </p>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="p-4 rounded-xl bg-[#1c1d1f] border border-white/10 text-xs text-[#888b91] text-center">
            Partner rail đang tắt. Trang chủ sẽ không hiển thị khối “Thương hiệu &amp; studio đã hợp tác”.
          </div>
        )}
      </section>
      {/* 05 (Collapsed Accordion by default): CÀI ĐẶT NÂNG CAO / NỀN HERO & SHOWREEL DỰ PHÒNG */}
      <section
        id="section-hero-media"
        className="admin-panel admin-panel--flush scroll-mt-24 overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setShowAdvancedHeroMedia((v) => !v)}
          aria-expanded={showAdvancedHeroMedia}
          className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[var(--bg-paper)]/70 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-[var(--radius-tag)] bg-[var(--bg-paper-sunken)] text-[var(--ink-muted)] dinco-meta shrink-0">
              05
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-[var(--ink-navy)]">
                  Cài đặt nâng cao · Nền Hero &amp; Showreel dự phòng
                </h2>
                <span className="dinco-meta px-2 py-0.5 rounded-[var(--radius-pill)] bg-[var(--bg-paper-sunken)] text-[var(--ink-muted)]">
                  Dự phòng (D1/R2)
                </span>
              </div>
              <p className="text-xs text-[var(--ink-muted)] mt-0.5 truncate">
                Trang chủ hiện dùng dải ảnh trượt 3D ở Hero; bấm để mở chỉnh sửa video/poster dự phòng.
              </p>
            </div>
          </div>
          <ChevronDown
            className={`w-5 h-5 text-[var(--ink-muted)] shrink-0 transition-colors duration-200 ${
              showAdvancedHeroMedia ? 'rotate-180' : ''
            }`}
          />
        </button>

        {showAdvancedHeroMedia && (
          <div className="px-6 sm:px-7 pb-7 pt-4 border-t border-[var(--border-grid)] space-y-6">
            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[var(--border-grid)]">
              <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                Chọn 1 trong 2: ảnh bìa tĩnh hoặc video loop 16:9 (tự nén WebP khi tải lên)
              </p>
              <div className="flex items-center gap-2 flex-wrap shrink-0">
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-[#4ade80]/10 text-[#4ade80] border border-[#4ade80]/20 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#4ade80]" />
                  Upload Cloudflare R2
            </span>
            <span
              className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${
                profile.heroBgType === 'image'
                  ? 'bg-[#fbbf24]/15 text-[#fbbf24] border border-[#fbbf24]/30'
                  : 'bg-[#0088ff]/15 text-[#4da6ff] border border-[#0088ff]/25'
              }`}
            >
              {profile.heroBgType === 'image'
                ? 'Đang chọn: Ảnh bìa tĩnh'
                : 'Đang chọn: Video loop'}
            </span>
          </div>
        </div>

        {/* Bộ chọn 1 trong 2: Ảnh bìa tĩnh HOẶC Video Loop */}
        <div className="p-1.5 bg-[#0a0a0c] rounded-2xl flex flex-col sm:flex-row gap-1.5 border border-white/10">
          <button
            type="button"
            onClick={() => onChange({ heroBgType: 'image' })}
            className={`flex-1 flex items-center gap-3 py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer ${
              profile.heroBgType === 'image'
                ? 'bg-[#0f0f10] text-white border border-white/10 '
                : 'text-[#b8babf] hover:text-white hover:bg-white/10'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                profile.heroBgType === 'image' ? 'bg-[#0088ff] text-white' : 'bg-[#1c1d1f] text-[#888b91]'
              }`}
            >
              <Image className="w-4 h-4" />
            </div>
            <div className="text-left flex-1 min-w-0">
              <p className="font-bold text-xs truncate">1. Chỉ dùng Ảnh bìa Hero (Ảnh tĩnh 0ms)</p>
              <p className="text-xs text-[#888b91] truncate">
                Hiển thị 100% ảnh bìa nghệ thuật, không bị video loop đè lên
              </p>
            </div>
            {profile.heroBgType === 'image' && (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            )}
          </button>

          <button
            type="button"
            onClick={() => onChange({ heroBgType: 'video' })}
            className={`flex-1 flex items-center gap-3 py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer ${
              (profile.heroBgType ?? 'video') === 'video'
                ? 'bg-[#0f0f10] text-white border border-white/10 '
                : 'text-[#b8babf] hover:text-white hover:bg-white/10'
            }`}
          >
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                (profile.heroBgType ?? 'video') === 'video' ? 'bg-[#0088ff] text-white' : 'bg-[#1c1d1f] text-[#888b91]'
              }`}
            >
              <Video className="w-4 h-4" />
            </div>
            <div className="text-left flex-1 min-w-0">
              <p className="font-bold text-xs truncate">2. Video Loop Showreel (Video chuyển động)</p>
              <p className="text-xs text-[#888b91] truncate">
                Phát lặp video nền showreel kèm ảnh Poster 0ms lúc khởi động
              </p>
            </div>
            {(profile.heroBgType ?? 'video') === 'video' && (
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            )}
          </button>
        </div>

        {/* Hai cột song song: Cột 1 là Ảnh bìa Hero, Cột 2 là Video Loop Showreel */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* KHUNG 1: ẢNH BÌA HERO (POSTER 0MS / NỀN CHÍNH TĨNH) */}
          <div
            onDragEnter={handlePosterDragEnter}
            onDragOver={handlePosterDragOver}
            onDragLeave={handlePosterDragLeave}
            onDrop={handlePosterDrop}
            className={`relative p-4 rounded-2xl border transition-colors duration-200 flex flex-col justify-between space-y-3.5 ${
              profile.heroBgType === 'image'
                ? 'border-[#0088ff] bg-[#0088ff]/10'
                : 'border-white/10 bg-[#1c1d1f]'
            } ${
              isDraggingPosterZone
                ? '!border-dashed !border-[#0088ff] !bg-[#0088ff]/12'
                : ''
            }`}
          >
            {/* Drag Overlay for Poster Box */}
            {isDraggingPosterZone && (
              <div
                onDragOver={handlePosterDragOver}
                onDrop={handlePosterDrop}
                className="absolute inset-0 z-30 rounded-2xl border-2 border-dashed border-[#0088ff] bg-[#0088ff]/15 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center cursor-copy [&>*]:pointer-events-none"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#0088ff] text-white flex items-center justify-center mb-2">
                  <Image className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-white bg-[#0f0f10]/95 px-4 py-1.5 rounded-xl border border-[#0088ff]/30">
                  Thả ảnh vào đây để nén WebP và đặt làm ảnh bìa Hero
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Image className="w-4 h-4 text-[var(--app-text-3)]" />
                <span className="text-xs font-medium text-white">
                  {profile.heroBgType === 'image' ? 'Nền Hero chính (Ảnh tĩnh)' : 'Ảnh bìa poster'}
                </span>
              </div>
              {profile.heroBgType === 'image' ? (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#4ade80]/15 text-[#4ade80] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Đang dùng
                </span>
              ) : profile.heroPosterUrl ? (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-[#4ade80] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#4ade80]" />
                  Poster đệm 0ms (R2)
                </span>
              ) : (
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-[#1c1d1f] text-[#888b91]">
                  Chưa có ảnh riêng
                </span>
              )}
            </div>

            {/* 16:9 Image Preview / Drop Target */}
            <div
              onClick={() => posterFileInputRef.current?.click()}
              className="relative aspect-video w-full rounded-xl overflow-hidden bg-[#1c1d1f] border border-white/15 shadow-inner cursor-pointer group flex items-center justify-center"
            >
              {profile.heroPosterUrl ? (
                <>
                  <img
                    src={profile.heroPosterUrl}
                    alt="Hero Poster Preview"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-4 text-center text-white">
                    <Upload className="w-5 h-5 mb-1.5 text-white" />
                    <span className="text-xs font-medium">Bấm hoặc kéo thả ảnh mới</span>
                    <span className="text-[11px] text-white/75 mt-0.5">Tự nén WebP dưới 400KB</span>
                  </div>
                </>
              ) : (
                <div className="p-6 text-center flex flex-col items-center justify-center space-y-2 text-[#b8babf]">
                  <div className="w-10 h-10 rounded-xl bg-[#0f0f10] border border-white/10 flex items-center justify-center text-[#4da6ff] transition-colors">
                    <Image className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-bold text-white">Kéo thả ảnh bìa Hero vào đây</p>
                  <p className="text-[11px] text-[#888b91] max-w-[260px] leading-relaxed">
                    Hỗ trợ .jpg, .png, .webp. Tự động nén chuẩn cinema &lt; 400KB và tải lên Cloudflare R2
                  </p>
                </div>
              )}
            </div>

            {/* Actions for Poster */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  ref={posterFileInputRef}
                  accept="image/*"
                  onChange={handlePosterFileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => posterFileInputRef.current?.click()}
                  disabled={uploadingPoster}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#0088ff] hover:bg-[#2b9bff] disabled:opacity-40 text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.985]"
                >
                  {uploadingPoster ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                      <span>Đang nén WebP &amp; R2...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5 text-white" />
                      <span>Tải ảnh bìa từ máy</span>
                    </>
                  )}
                </button>

                {profile.heroPosterUrl && (
                  <button
                    type="button"
                    onClick={() => onChange({ heroPosterUrl: '' })}
                    className="px-3 py-2.5 rounded-xl bg-[#0f0f10] border border-[#ff8a8a]/30 hover:bg-[#ff8a8a]/18 text-[#ff8a8a] text-xs font-semibold cursor-pointer flex items-center gap-1 shrink-0 transition-colors "
                    title="Gỡ ảnh Poster hiện tại"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Gỡ</span>
                  </button>
                )}
              </div>

              <input
                type="text"
                value={profile.heroPosterUrl || ''}
                onChange={(e) => onChange({ heroPosterUrl: e.target.value })}
                placeholder="Hoặc dán URL ảnh bìa trực tiếp (https://...)"
                className="w-full px-3 py-2 rounded-lg bg-[#0f0f10] border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-[#0088ff]"
              />
            </div>
          </div>

          {/* KHUNG 2: VIDEO LOOP SHOWREEL NỀN HERO */}
          <div
            onDragEnter={handleHeroDragEnter}
            onDragOver={handleHeroDragOver}
            onDragLeave={handleHeroDragLeave}
            onDrop={handleHeroDrop}
            className={`relative p-4 rounded-2xl border transition-colors duration-200 flex flex-col justify-between space-y-3.5 ${
              (profile.heroBgType ?? 'video') === 'video'
                ? 'border-[#0088ff] bg-[#0088ff]/10'
                : 'border-white/10 bg-[#1c1d1f] opacity-85'
            } ${
              isDraggingHeroMedia
                ? '!border-dashed !border-[#0088ff] !bg-[#0088ff]/12'
                : ''
            }`}
          >
            {/* Drag Overlay for Video Box */}
            {isDraggingHeroMedia && (
              <div
                onDragOver={handleHeroDragOver}
                onDrop={handleHeroDrop}
                className="absolute inset-0 z-30 rounded-2xl border-2 border-dashed border-[#0088ff] bg-[#0088ff]/15 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center cursor-copy [&>*]:pointer-events-none"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#0088ff] text-white flex items-center justify-center mb-2">
                  <Upload className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-white bg-[#0f0f10]/95 px-4 py-1.5 rounded-xl border border-[#0088ff]/30">
                  {heroDragKind === 'video'
                    ? 'Thả video vào đây để tải lên R2 (dưới 15MB)'
                    : 'Thả ảnh vào đây để nén WebP và đặt làm ảnh bìa'}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Video className="w-4 h-4 text-[var(--app-text-3)]" />
                <span className="text-xs font-medium text-white">
                  Video loop showreel (16:9)
                </span>
              </div>
              {(profile.heroBgType ?? 'video') === 'video' ? (
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-[#0088ff] text-white flex items-center gap-1 ">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                  Đang chiếu trang chủ
                </span>
              ) : (
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-white/10 text-[#b8babf]">
                  Tạm ngưng (Đang ưu tiên ảnh tĩnh)
                </span>
              )}
            </div>

            {/* 16:9 Video Player Preview */}
            <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black border border-white/15 ">
              <div
                className={`w-full h-full ${
                  isWindowDragging || isDraggingHeroMedia || isDraggingPosterZone ? 'pointer-events-none' : ''
                }`}
              >
                {(parsedShowreel.type === 'youtube' ||
                  parsedShowreel.type === 'vimeo' ||
                  parsedShowreel.type === 'gdrive' ||
                  parsedShowreel.type === 'vk') &&
                parsedShowreel.embedUrl ? (
                  <iframe
                    src={parsedShowreel.embedUrl}
                    title="Video Loop Showreel Preview"
                    className={`w-full h-full border-0 ${
                      isWindowDragging || isDraggingHeroMedia ? 'pointer-events-none' : ''
                    }`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <video
                    ref={previewVideoRef}
                    key={currentVideoUrl}
                    src={parsedShowreel.directUrl || currentVideoUrl}
                    poster={profile.heroPosterUrl || ''}
                    crossOrigin="anonymous"
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls
                    onTimeUpdate={handleTimeUpdate}
                    className={`w-full h-full object-cover ${
                      isWindowDragging || isDraggingHeroMedia ? 'pointer-events-none' : ''
                    }`}
                  />
                )}
              </div>

              {profile.heroPosterUrl && (
                <div className="absolute top-2.5 left-2.5 pointer-events-none">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[11px] font-medium text-white">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    Poster 0ms gắn kèm
                  </span>
                </div>
              )}
            </div>

            {/* Actions for Video */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Nút Chụp Frame làm Poster */}
                <button
                  type="button"
                  onClick={handleCaptureCurrentFrameAsPoster}
                  disabled={capturingPoster}
                  className="px-3 py-2.5 rounded-xl bg-[#0088ff] hover:bg-[#0088ff] disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer active:scale-[0.985]"
                  title="Chụp ngay khung hình đang chiếu làm ảnh Poster 0ms"
                >
                  <Camera className="w-3.5 h-3.5 text-white" />
                  <span className="truncate">
                    {capturingPoster
                      ? 'Đang chụp WebP…'
                      : `Chụp frame (${formatVideoDuration(currentTime)}) làm poster`}
                  </span>
                </button>

                {/* Nút Tải Video lên R2 */}
                <input
                  ref={heroVideoFileInputRef}
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={handleUploadHeroVideo}
                />
                <button
                  type="button"
                  disabled={uploadingHeroVideo}
                  onClick={() => heroVideoFileInputRef.current?.click()}
                  className="px-3 py-2.5 rounded-xl bg-[#0f0f10] border border-white/15 hover:border-white/25 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer hover:bg-white/[0.08] active:scale-[0.985]"
                  title="Tải video MP4/WebM < 15MB lên Cloudflare R2"
                >
                  {uploadingHeroVideo ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#4da6ff]" />
                      <span className="truncate">Tải lên R2 ({heroVideoUploadProgress})...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5 text-[#b8babf]" />
                      <span className="truncate">Tải Video R2 (&lt; 15MB)</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <p className="text-[11px] font-mono text-[#888b91] truncate" title={currentVideoUrl}>
                  {currentVideoUrl}
                </p>

                {(profile.showreelUrl || profile.heroBgUrl) &&
                  ((profile.showreelUrl && profile.showreelUrl !== '/videos/dem-khong-ngu.mp4') ||
                    (profile.heroBgUrl && profile.heroBgUrl !== '/videos/dem-khong-ngu.mp4')) && (
                    <button
                      type="button"
                      onClick={() =>
                        onChange({
                          showreelUrl: '/videos/dem-khong-ngu.mp4',
                          heroBgUrl: '/videos/dem-khong-ngu.mp4',
                          heroBgType: 'video',
                          heroVideoStart: 0,
                          heroVideoEnd: 15,
                        })
                      }
                      className="text-[11px] text-[#888b91] hover:text-[#4da6ff] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Mặc định</span>
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>

        {/* Status messages for video upload & poster capture */}
        {heroVideoUploadSuccess && (
          <div className="flex items-center gap-2.5 p-3.5 bg-[#4ade80]/10 border border-[#4ade80]/25 rounded-xl text-xs text-[#4ade80]">
            <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
            <span className="font-medium">{heroVideoUploadSuccess}</span>
          </div>
        )}

        {heroVideoUploadError && (
          <div className="flex items-center gap-2.5 p-3.5 bg-[#ff8a8a]/10 border border-[#ff8a8a]/30 rounded-xl text-xs text-[#ff8a8a]">
            <AlertCircle className="w-4 h-4 text-[#ff8a8a] shrink-0" />
            <span className="font-medium">{heroVideoUploadError}</span>
          </div>
        )}

        {posterCaptureSuccess && (
          <div className="flex items-center gap-2.5 p-3.5 bg-[#4ade80]/10 border border-[#4ade80]/25 rounded-xl text-xs text-[#4ade80]">
            <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
            <span className="font-medium">{posterCaptureSuccess}</span>
          </div>
        )}

        {posterCaptureError && (
          <div className="flex items-center gap-2.5 p-3.5 bg-[#fbbf24]/10 border border-[#fbbf24]/30 rounded-xl text-xs text-[#fbbf24]">
            <AlertCircle className="w-4 h-4 text-[#fbbf24] shrink-0" />
            <span className="font-medium">{posterCaptureError}</span>
          </div>
        )}
          </div>
        )}
      </section>
    </div>
  );
}
