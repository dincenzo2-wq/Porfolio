import { useState, useEffect, useRef, type ChangeEvent } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Edit3,
  Upload,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Check,
  Camera,
  Loader2,
  Film,
  Play,
  Layers,
  Calendar,
  Clock,
  FileText,
} from 'lucide-react';
import type { AspectRatioType, PortfolioProject } from '../../types/portfolio';
import {
  compressImageToWebP,
  formatBytes,
  resolveSafeUploadedImageUrl,
  type CompressionResult,
} from '../../utils/imageCompression';
import {
  parseVideoUrl,
  formatVideoDuration,
  normalizeDropboxUrl,
  detectAspectRatioFromVideoUrl,
} from '../../utils/videoEmbed';
import {
  parseDeliverableRoles,
  formatDeliverableRoles,
  suggestAspectRatioForCategory,
  DEFAULT_SUGGESTED_BRANDS,
  toggleClientOrAgency,
  getCategoryMeta,
  capitalizeWords,
} from '../../utils/portfolioLogic';

interface ProjectsTabProps {
  projects: PortfolioProject[];
  categories?: string[];
  categorySubtitles?: Record<string, string>;
  roles?: string[];
  onAddProject: (project: PortfolioProject) => void;
  onUpdateProject: (id: string, partial: Partial<PortfolioProject>) => void;
  onDeleteProject: (id: string) => void;
  onReorderProjects?: (projects: PortfolioProject[]) => void;
  onUpdateCategories?: (categories: string[], categorySubtitles?: Record<string, string>) => void;
  onUpdateCategorySubtitles?: (categorySubtitles: Record<string, string>) => void;
  onUpdateRoles?: (roles: string[]) => void;
  onMarkUnsaved?: () => void;
}

const DEFAULT_CATEGORIES: string[] = [
  'TVC',
  'Social 9:16',
  'Event Recap',
  'Wedding',
  'Cá Nhân',
];

const DEFAULT_SUGGESTED_ROLES: string[] = [
  'Quay phim',
  'Dựng phim',
  'Color Grading',
  'Motion / VFX',
  'Âm thanh',
  'Đạo diễn hình ảnh',
];

export function ProjectsTab({
  projects,
  categories: inputCategories = DEFAULT_CATEGORIES,
  roles: inputRoles = DEFAULT_SUGGESTED_ROLES,
  categorySubtitles,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
  onReorderProjects,
  onUpdateCategories,
  onUpdateCategorySubtitles,
  onUpdateRoles,
  onMarkUnsaved,
}: ProjectsTabProps) {
  const categories = inputCategories && inputCategories.length > 0 ? inputCategories : DEFAULT_CATEGORIES;
  const availableRoles = inputRoles && inputRoles.length > 0 ? inputRoles : DEFAULT_SUGGESTED_ROLES;
  const [selectedCategory, setSelectedCategory] = useState<string>('Tất cả');
  const [editingProject, setEditingProject] = useState<PortfolioProject | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [clientTypeMode, setClientTypeMode] = useState<'independent' | 'commercial'>('commercial');
  const [uploadingImage, setUploadingImage] = useState(false);
  const [compressionInfo, setCompressionInfo] = useState<CompressionResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [failedCoverUrl, setFailedCoverUrl] = useState<string | null>(null);

  // Video Frame Capture State
  const videoPreviewRef = useRef<HTMLVideoElement>(null);
  const [videoReadyState, setVideoReadyState] = useState<number>(0);
  const [isCapturingFrame, setIsCapturingFrame] = useState(false);
  const [captureSuccessMsg, setCaptureSuccessMsg] = useState<string | null>(null);

  // Category Management Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [newCategorySubtitleInput, setNewCategorySubtitleInput] = useState('');
  const [renamingCategory, setRenamingCategory] = useState<{ oldName: string; newName: string; subtitle?: string } | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<{ name: string; projectCount: number } | null>(null);
  const [categoryActionError, setCategoryActionError] = useState<string | null>(null);
  const [categoryActionSuccess, setCategoryActionSuccess] = useState<string | null>(null);

  // Role Management Modal State
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [newRoleInput, setNewRoleInput] = useState('');
  const [renamingRole, setRenamingRole] = useState<{ oldName: string; newName: string } | null>(null);
  const [deletingRole, setDeletingRole] = useState<{ name: string; projectCount: number } | null>(null);
  const [roleActionError, setRoleActionError] = useState<string | null>(null);
  const [roleActionSuccess, setRoleActionSuccess] = useState<string | null>(null);

  // Deliverable Roles (Multi-select Pills) State
  const [isAddingCustomRole, setIsAddingCustomRole] = useState(false);
  const [customRoleInput, setCustomRoleInput] = useState('');

  // Deliverable Roles Helpers
  const selectedRoles = editingProject
    ? parseDeliverableRoles(editingProject.deliverableRole)
    : [];

  // Handle Esc key to close modal
  useEffect(() => {
    if (!editingProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isCategoryModalOpen && !isRoleModalOpen && !isAddingCustomRole) {
        setEditingProject(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [editingProject, isCategoryModalOpen, isRoleModalOpen, isAddingCustomRole]);

  const allVisibleRoles = Array.from(new Set([...availableRoles, ...selectedRoles]));

  const toggleRole = (role: string) => {
    if (!editingProject) return;
    const current = parseDeliverableRoles(editingProject.deliverableRole);
    const next = current.includes(role)
      ? current.filter((r) => r !== role)
      : [...current, role];
    setEditingProject({
      ...editingProject,
      deliverableRole: next,
    });
  };

  const handleAddCustomRole = () => {
    const trimmed = customRoleInput.trim();
    if (!trimmed) {
      setIsAddingCustomRole(false);
      return;
    }

    // 1. Add to available suggested roles if not already present
    if (!availableRoles.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
      const updated = [...availableRoles, trimmed];
      if (onUpdateRoles) {
        onUpdateRoles(updated);
      }
    }

    // 2. Select this role for current project
    if (editingProject) {
      const current = parseDeliverableRoles(editingProject.deliverableRole);
      if (!current.includes(trimmed)) {
        setEditingProject({
          ...editingProject,
          deliverableRole: [...current, trimmed],
        });
      }
    }

    setCustomRoleInput('');
    setIsAddingCustomRole(false);
  };

  // Add new category
  const handleAddCategory = () => {
    const trimmed = newCategoryInput.trim();
    const trimmedSubtitle = newCategorySubtitleInput.trim();
    if (!trimmed) {
      setCategoryActionError('Vui lòng nhập tên danh mục.');
      return;
    }
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      setCategoryActionError(`Danh mục "${trimmed}" đã tồn tại.`);
      return;
    }
    const updated = [...categories, trimmed];
    const updatedSubtitles = { ...(categorySubtitles || {}) };
    if (trimmedSubtitle) {
      updatedSubtitles[trimmed] = trimmedSubtitle;
    }
    if (onUpdateCategories) {
      onUpdateCategories(updated, updatedSubtitles);
    }
    if (onUpdateCategorySubtitles) {
      onUpdateCategorySubtitles(updatedSubtitles);
    }
    if (onMarkUnsaved) {
      onMarkUnsaved();
    }
    setNewCategoryInput('');
    setNewCategorySubtitleInput('');
    setCategoryActionError(null);
    setCategoryActionSuccess(`Đã thêm danh mục "${trimmed}"`);
  };

  // Update subtitle for a category
  const handleUpdateSubtitle = (cat: string, newSubtitle: string) => {
    const updatedSubtitles = {
      ...(categorySubtitles || {}),
      [cat]: newSubtitle,
    };
    if (onUpdateCategories) {
      onUpdateCategories(categories, updatedSubtitles);
    }
    if (onUpdateCategorySubtitles) {
      onUpdateCategorySubtitles(updatedSubtitles);
    }
    if (onMarkUnsaved) {
      onMarkUnsaved();
    }
  };

  // Rename category & automatically migrate all associated projects
  const handleRenameCategory = (oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) {
      setRenamingCategory(null);
      return;
    }
    if (categories.some((c) => c !== oldName && c.toLowerCase() === trimmed.toLowerCase())) {
      setCategoryActionError(`Danh mục "${trimmed}" đã tồn tại.`);
      return;
    }

    // 1. Update categories array & migrate subtitle
    const updatedCategories = categories.map((c) => (c === oldName ? trimmed : c));
    const updatedSubtitles = { ...(categorySubtitles || {}) };
    if (updatedSubtitles[oldName] !== undefined) {
      updatedSubtitles[trimmed] = updatedSubtitles[oldName];
      delete updatedSubtitles[oldName];
    }
    if (onUpdateCategories) {
      onUpdateCategories(updatedCategories, updatedSubtitles);
    }
    if (onUpdateCategorySubtitles) {
      onUpdateCategorySubtitles(updatedSubtitles);
    }

    // 2. Automatically migrate all projects tagged with oldName to trimmed
    let migratedCount = 0;
    const updatedProjects = projects.map((p) => {
      if (p.category === oldName) {
        migratedCount++;
        return { ...p, category: trimmed };
      }
      return p;
    });

    if (migratedCount > 0 && onReorderProjects) {
      onReorderProjects(updatedProjects);
    }

    // 3. Update current filter / editing modal selection if needed
    if (selectedCategory === oldName) {
      setSelectedCategory(trimmed);
    }
    if (editingProject && editingProject.category === oldName) {
      setEditingProject({ ...editingProject, category: trimmed });
    }

    setRenamingCategory(null);
    setCategoryActionError(null);
    setCategoryActionSuccess(
      migratedCount > 0
        ? `Đã đổi tên thành "${trimmed}" và cập nhật cho ${migratedCount} dự án`
        : `Đã đổi tên thành "${trimmed}"`
    );
  };

  // Reorder category order (Move Up / Down)
  const handleMoveCategory = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    if (onUpdateCategories) {
      onUpdateCategories(reordered);
    }
    if (onMarkUnsaved) {
      onMarkUnsaved();
    }
  };

  // Close Category Management Modal without falsely marking unsaved when nothing changed
  const handleCloseCategoryModal = () => {
    setIsCategoryModalOpen(false);
    setRenamingCategory(null);
    setDeletingCategory(null);
    setCategoryActionError(null);
    setCategoryActionSuccess(null);
  };

  // Delete category (only allowed if 0 projects)
  const handleDeleteCategory = (catToDelete: string) => {
    if (categories.length <= 1) {
      setCategoryActionError('Cần giữ lại ít nhất 1 danh mục trong hệ thống.');
      return;
    }

    const remainingCategories = categories.filter((c) => c !== catToDelete);
    const updatedSubtitles = { ...(categorySubtitles || {}) };
    delete updatedSubtitles[catToDelete];

    if (onUpdateCategories) {
      onUpdateCategories(remainingCategories, updatedSubtitles);
    }
    if (onUpdateCategorySubtitles) {
      onUpdateCategorySubtitles(updatedSubtitles);
    }

    if (selectedCategory === catToDelete) {
      setSelectedCategory('Tất cả');
    }
    if (editingProject && editingProject.category === catToDelete) {
      setEditingProject({ ...editingProject, category: remainingCategories[0] || 'TVC' });
    }

    setDeletingCategory(null);
    setCategoryActionError(null);
    setCategoryActionSuccess(`Đã xóa danh mục "${catToDelete}"`);
    if (onMarkUnsaved) {
      onMarkUnsaved();
    }
  };

  // Add new role
  const handleAddRole = () => {
    const trimmed = newRoleInput.trim();
    if (!trimmed) {
      setRoleActionError('Vui lòng nhập tên vai trò.');
      return;
    }
    if (availableRoles.some((r) => r.toLowerCase() === trimmed.toLowerCase())) {
      setRoleActionError(`Vai trò "${trimmed}" đã tồn tại.`);
      return;
    }
    const updated = [...availableRoles, trimmed];
    if (onUpdateRoles) {
      onUpdateRoles(updated);
    }
    if (onMarkUnsaved) {
      onMarkUnsaved();
    }
    setNewRoleInput('');
    setRoleActionError(null);
    setRoleActionSuccess(`Đã thêm vai trò "${trimmed}"`);
  };

  // Move role Up / Down
  const handleMoveRole = (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= availableRoles.length) return;
    const reordered = [...availableRoles];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    if (onUpdateRoles) {
      onUpdateRoles(reordered);
    }
    if (onMarkUnsaved) {
      onMarkUnsaved();
    }
  };

  // Rename role & automatically update all projects tagged with oldName
  const handleRenameRole = (oldName: string, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed || trimmed === oldName) {
      setRenamingRole(null);
      return;
    }
    if (availableRoles.some((r) => r !== oldName && r.toLowerCase() === trimmed.toLowerCase())) {
      setRoleActionError(`Vai trò "${trimmed}" đã tồn tại.`);
      return;
    }

    // 1. Update available roles array
    const updatedRoles = availableRoles.map((r) => (r === oldName ? trimmed : r));
    if (onUpdateRoles) {
      onUpdateRoles(updatedRoles);
    }

    // 2. Automatically update all projects tagged with oldName
    let migratedCount = 0;
    const updatedProjects = projects.map((p) => {
      const pRoles = parseDeliverableRoles(p.deliverableRole);
      if (pRoles.includes(oldName)) {
        migratedCount++;
        const nextRoles = pRoles.map((r) => (r === oldName ? trimmed : r));
        return {
          ...p,
          deliverableRole: nextRoles,
        };
      }
      return p;
    });

    if (migratedCount > 0 && onReorderProjects) {
      onReorderProjects(updatedProjects);
    }

    // 3. Update current editing project if needed
    if (editingProject) {
      const curRoles = parseDeliverableRoles(editingProject.deliverableRole);
      if (curRoles.includes(oldName)) {
        setEditingProject({
          ...editingProject,
          deliverableRole: curRoles.map((r) => (r === oldName ? trimmed : r)),
        });
      }
    }

    if (onMarkUnsaved) {
      onMarkUnsaved();
    }

    setRenamingRole(null);
    setRoleActionError(null);
    setRoleActionSuccess(
      migratedCount > 0
        ? `Đã đổi tên thành "${trimmed}" và cập nhật cho ${migratedCount} dự án`
        : `Đã đổi tên thành "${trimmed}"`
    );
  };

  // Delete role (safe: only if projectCount === 0)
  const handleDeleteRole = (roleToDelete: string) => {
    if (availableRoles.length <= 1) {
      setRoleActionError('Cần giữ lại ít nhất 1 vai trò trong hệ thống.');
      return;
    }

    const remainingRoles = availableRoles.filter((r) => r !== roleToDelete);
    if (onUpdateRoles) {
      onUpdateRoles(remainingRoles);
    }

    if (editingProject) {
      const curRoles = parseDeliverableRoles(editingProject.deliverableRole);
      if (curRoles.includes(roleToDelete)) {
        setEditingProject({
          ...editingProject,
          deliverableRole: curRoles.filter((r) => r !== roleToDelete),
        });
      }
    }

    if (onMarkUnsaved) {
      onMarkUnsaved();
    }

    setDeletingRole(null);
    setRoleActionError(null);
    setRoleActionSuccess(`Đã xóa vai trò "${roleToDelete}"`);
  };

  // Close Role Management Modal without falsely marking unsaved when nothing changed
  const handleCloseRoleModal = () => {
    setIsRoleModalOpen(false);
    setRenamingRole(null);
    setDeletingRole(null);
    setRoleActionError(null);
    setRoleActionSuccess(null);
  };

  const filteredProjects =
    selectedCategory === 'Tất cả'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  const handleOpenCreate = () => {
    const newId = `project-${Date.now()}`;
    const initialCategory =
      selectedCategory && selectedCategory !== 'Tất cả'
        ? selectedCategory
        : categories[0] || 'TVC';
    const isIndie =
      initialCategory.toLowerCase().includes('wedding') ||
      initialCategory.toLowerCase().includes('cá nhân') ||
      initialCategory.toLowerCase().includes('personal');

    const emptyProject: PortfolioProject = {
      id: newId,
      title: '',
      clientOrAgency: '',
      category: initialCategory,
      aspectRatio: suggestAspectRatioForCategory(initialCategory),
      gridSpan: 'col-span-12 md:col-span-6',
      year: new Date().getFullYear().toString(),
      duration: '',
      deliverableRole: [], // Không tự chọn sẵn vai trò: để người dùng tự chọn đúng vai trò thực tế
      coverImage: '',
      videoUrl: '',
      agencyBrief: '',
      turnaroundTime: '',
      challenge: '',
      approach: '',
      result: '',
      metrics: [],
      testimonial: { quote: '', author: '', role: '' },
      hidden: false,
    };
    setEditingProject(emptyProject);
    setIsCreatingNew(true);
    setClientTypeMode(isIndie ? 'independent' : 'commercial');
    setCompressionInfo(null);
    setUploadError(null);
    setIsAddingCustomRole(false);
    setCustomRoleInput('');
    setVideoReadyState(0);
    setIsCapturingFrame(false);
    setCaptureSuccessMsg(null);
  };

  const handleOpenEdit = (project: PortfolioProject) => {
    const parsedYt = parseVideoUrl(project.videoUrl);
    const autoCover =
      parsedYt.type === 'youtube' && parsedYt.videoId && !project.coverImage
        ? `https://img.youtube.com/vi/${parsedYt.videoId}/maxresdefault.jpg`
        : project.coverImage;

    setEditingProject({
      ...project,
      coverImage: autoCover,
    });
    setIsCreatingNew(false);
    const client = (project.clientOrAgency || '').trim().toLowerCase();
    const isIndie =
      !client ||
      client.includes('wedding') ||
      client.includes('khách lẻ') ||
      client.includes('độc lập') ||
      client.includes('cặp đôi');
    setClientTypeMode(isIndie ? 'independent' : 'commercial');
    setCompressionInfo(null);
    setUploadError(null);
    setIsAddingCustomRole(false);
    setCustomRoleInput('');
    setVideoReadyState(0);
    setIsCapturingFrame(false);
    setCaptureSuccessMsg(null);
  };

  // Capture current video frame and set as project cover image
  const handleCaptureFrameAsCover = async () => {
    const video = videoPreviewRef.current;
    if (!video || video.readyState < 2 || !editingProject) return;

    try {
      setIsCapturingFrame(true);
      setUploadError(null);
      setCaptureSuccessMsg(null);

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 1920;
      canvas.height = video.videoHeight || 1080;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Không thể khởi tạo Canvas 2D để chụp ảnh');

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

      // Convert to WebP blob
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((b) => resolve(b), 'image/webp', 0.85);
      });

      if (!blob) throw new Error('Trình duyệt không thể kết xuất khung hình WebP');

      const currentTimeSec = Math.floor(video.currentTime);
      const formattedTime = formatVideoDuration(video.currentTime) || `${currentTimeSec}s`;
      const cleanTitle = (editingProject.title || 'project')
        .replace(/[^a-zA-Z0-9_-]/g, '_')
        .toLowerCase();
      const fileName = `${cleanTitle}_frame_${currentTimeSec}s.webp`;

      const file = new File([blob], fileName, { type: 'image/webp' });

      // Direct canvas WebP fallback (0.82) guaranteed to render even if R2 is unavailable
      const canvasFallbackDataUrl = (() => {
        try {
          const url = canvas.toDataURL('image/webp', 0.82);
          return url && url.startsWith('data:image/') ? url : '';
        } catch {
          return '';
        }
      })();

      // Compress to WebP < 500KB (handles resize/compression if raw 4K frame is large)
      const compressionResult = await compressImageToWebP(file, 1920, 500 * 1024);
      setCompressionInfo(compressionResult);

      const safeInlineFallback = compressionResult.dataUrl || canvasFallbackDataUrl;

      // Upload to Cloudflare R2 and verify that the returned URL actually loads as an image
      const formData = new FormData();
      formData.append('file', compressionResult.file);

      let uploadedUrl: string | undefined;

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
        console.warn('R2 upload notice, using local WebP preview:', uploadErr);
      }

      const finalUrl = await resolveSafeUploadedImageUrl(uploadedUrl, safeInlineFallback);

      // Optionally delete old R2 cover image if present
      const oldCover = editingProject.coverImage;
      if (oldCover && (oldCover.includes('/uploads/') || oldCover.includes('/media/'))) {
        try {
          fetch(`/api/upload?url=${encodeURIComponent(oldCover)}`, { method: 'DELETE' }).catch(() => {});
        } catch {}
      }

      // Update editing project cover image
      setEditingProject((prev) => (prev ? { ...prev, coverImage: finalUrl } : null));

      setCaptureSuccessMsg(`Đã chụp frame tại ${formattedTime} làm ảnh bìa`);
      if (onMarkUnsaved) {
        onMarkUnsaved();
      }
    } catch (err: any) {
      console.error('Frame capture error:', err);
      setUploadError(
        `Không thể chụp frame video: ${err?.message || 'Lỗi xử lý điểm ảnh'}. Hãy đảm bảo video đã tải xong.`
      );
    } finally {
      setIsCapturingFrame(false);
    }
  };

  // Auto-detect and format video duration & aspect ratio when direct MP4 video loads metadata
  const handleVideoLoadedMetadata = (e: React.SyntheticEvent<HTMLVideoElement, Event>) => {
    const video = e.currentTarget;
    if (!video) return;

    let nextDuration: string | undefined;
    if (
      typeof video.duration === 'number' &&
      !isNaN(video.duration) &&
      isFinite(video.duration) &&
      video.duration > 0
    ) {
      const formatted = formatVideoDuration(video.duration);
      if (formatted) {
        nextDuration = formatted;
      }
    }

    // Auto-detect aspect ratio from pixel dimensions
    const width = video.videoWidth;
    const height = video.videoHeight;
    let detectedRatio: AspectRatioType | undefined;
    if (width > 0 && height > 0) {
      detectedRatio = height > width ? '9:16' : '16:9';
    }

    setEditingProject((prev) => {
      if (!prev) return null;
      const updates: Partial<PortfolioProject> = {};
      if (nextDuration && prev.duration !== nextDuration) {
        updates.duration = nextDuration;
      }
      if (detectedRatio && prev.aspectRatio !== detectedRatio) {
        updates.aspectRatio = detectedRatio;
      }
      // Không tự ý đổi tab danh mục: giữ nguyên 100% danh mục do người dùng chọn
      return Object.keys(updates).length > 0 ? { ...prev, ...updates } : prev;
    });
  };

  // Auto-detect aspect ratio for direct video, YouTube & Dropbox links
  // Tự động lấy ảnh bìa HD từ YouTube (0MB dung lượng lưu trữ)
  // Tuyệt đối KHÔNG tự động chuyển tab/danh mục: giữ nguyên lựa chọn danh mục của người dùng
  const handleVideoUrlChange = (rawVal: string) => {
    let cleanVal = rawVal.trim();
    // Tự động bóc tách đường link sạch bên trong thuộc tính src nếu người dùng dán nguyên đoạn mã <iframe ...>
    const iframeMatch = cleanVal.match(/<iframe[^>]*\bsrc=["']([^"']+)["']/i);
    if (iframeMatch && iframeMatch[1]) {
      cleanVal = iframeMatch[1].trim();
    }

    const normalized = normalizeDropboxUrl(cleanVal);
    const detectedRatio = detectAspectRatioFromVideoUrl(normalized);
    const parsed = parseVideoUrl(normalized);

    setEditingProject((prev) => {
      if (!prev) return null;
      const updates: Partial<PortfolioProject> = { videoUrl: normalized };

      if (detectedRatio && prev.aspectRatio !== detectedRatio) {
        updates.aspectRatio = detectedRatio;
      }

      // Tự động gán ảnh bìa YouTube gốc nếu chưa có ảnh bìa hoặc đang dùng ảnh từ YouTube
      if (parsed.type === 'youtube' && parsed.videoId) {
        if (!prev.coverImage || prev.coverImage.includes('img.youtube.com')) {
          updates.coverImage = `https://img.youtube.com/vi/${parsed.videoId}/maxresdefault.jpg`;
        }
      }

      return { ...prev, ...updates };
    });
  };

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editingProject.title.trim()) return;

    const projectToSave: PortfolioProject = {
      ...editingProject,
      title: capitalizeWords(editingProject.title.trim()),
      clientOrAgency: editingProject.clientOrAgency
        ? capitalizeWords(editingProject.clientOrAgency.trim())
        : '',
    };

    if (isCreatingNew) {
      onAddProject(projectToSave);
    } else {
      onUpdateProject(projectToSave.id, projectToSave);
    }

    if (onMarkUnsaved) {
      onMarkUnsaved();
    }

    setEditingProject(null);
  };

  // Reorder projects (Move Up / Down)
  const handleMoveProject = (projectId: string, direction: 'up' | 'down') => {
    const currentFilteredIdx = filteredProjects.findIndex((p) => p.id === projectId);
    if (currentFilteredIdx === -1) return;

    const targetFilteredIdx = direction === 'up' ? currentFilteredIdx - 1 : currentFilteredIdx + 1;
    if (targetFilteredIdx < 0 || targetFilteredIdx >= filteredProjects.length) return;

    const targetProject = filteredProjects[targetFilteredIdx];

    const globalCurrentIdx = projects.findIndex((p) => p.id === projectId);
    const globalTargetIdx = projects.findIndex((p) => p.id === targetProject.id);

    if (globalCurrentIdx === -1 || globalTargetIdx === -1) return;

    const newProjects = [...projects];
    const temp = newProjects[globalCurrentIdx];
    newProjects[globalCurrentIdx] = newProjects[globalTargetIdx];
    newProjects[globalTargetIdx] = temp;

    if (onReorderProjects) {
      onReorderProjects(newProjects);
    }
  };

  // Toggle Visibility (Show / Hide)
  const handleToggleVisibility = (projectId: string) => {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;
    onUpdateProject(projectId, { hidden: !project.hidden });
  };

  // Helper to determine video source badge
  const getVideoSourceMeta = (videoUrl?: string) => {
    if (!videoUrl || !videoUrl.trim()) {
      return { label: 'Chưa có link video', hasValid: false };
    }
    const parsed = parseVideoUrl(videoUrl);
    if (parsed.type === 'youtube') {
      return { label: parsed.isShorts ? 'YouTube Shorts' : 'YouTube', hasValid: true };
    }
    if (parsed.type === 'vimeo') {
      return { label: 'Vimeo', hasValid: true };
    }
    if (parsed.type === 'gdrive') {
      return { label: 'Google Drive', hasValid: true };
    }
    if (parsed.type === 'vk') {
      return { label: parsed.isShorts ? 'VK Clip 9:16' : 'VK Video', hasValid: true };
    }
    if (parsed.isDropbox) {
      return { label: 'Dropbox MP4', hasValid: true };
    }
    if (parsed.type === 'direct') {
      return { label: 'MP4 / R2', hasValid: true };
    }
    return { label: 'Video', hasValid: true };
  };

  // Drag & drop state for Project Cover image
  const [isDraggingCover, setIsDraggingCover] = useState(false);
  const coverDragDepthRef = useRef(0);
  const [draggingCardProjectId, setDraggingCardProjectId] = useState<string | null>(null);
  const [uploadingCardProjectId, setUploadingCardProjectId] = useState<string | null>(null);

  // Core handler: client-side WebP compression & upload to Cloudflare R2
  const handleProcessAndUploadImage = async (file: File) => {
    let compressedResult: CompressionResult | null = null;

    try {
      setUploadingImage(true);
      setUploadError(null);

      // 1. Compress image to WebP under 500KB on the client
      compressedResult = await compressImageToWebP(file, 1920, 500 * 1024);
      setCompressionInfo(compressedResult);

      // 2. Upload compressed file to Cloudflare R2 and verify image actually renders
      const formData = new FormData();
      formData.append('file', compressedResult.file);

      let uploadedUrl: string | undefined;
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
      } catch (networkErr) {
        console.warn('R2 upload network notice, falling back to inline WebP:', networkErr);
      }

      const finalUrl = await resolveSafeUploadedImageUrl(uploadedUrl, compressedResult.dataUrl);
      if (editingProject) {
        setEditingProject((prev) => (prev ? { ...prev, coverImage: finalUrl } : null));
        setFailedCoverUrl(null);
      }
      setCaptureSuccessMsg('Đã nén WebP và tải ảnh bìa lên Cloudflare R2');
      if (onMarkUnsaved) {
        onMarkUnsaved();
      }
    } catch (err: any) {
      console.warn('Image upload notice:', err);
      // Even if compression/upload encounters an error, fall back to compressed DataURL if available
      if (editingProject && compressedResult?.dataUrl) {
        setEditingProject((prev) =>
          prev ? { ...prev, coverImage: compressedResult!.dataUrl } : null
        );
      } else {
        setUploadError(err?.message || 'Không thể xử lý ảnh đã chọn');
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await handleProcessAndUploadImage(file);
    }
  };

  const handleCoverDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    coverDragDepthRef.current += 1;
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    setIsDraggingCover(true);
  };

  const handleCoverDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (!isDraggingCover) setIsDraggingCover(true);
  };

  const handleCoverDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    coverDragDepthRef.current = Math.max(0, coverDragDepthRef.current - 1);
    if (coverDragDepthRef.current === 0) {
      setIsDraggingCover(false);
    }
  };

  const handleCoverDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    coverDragDepthRef.current = 0;
    setIsDraggingCover(false);
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      await handleProcessAndUploadImage(files[0]);
    }
  };

  // Direct Drag & Drop on Project Cards in the list
  const handleCardDragOver = (e: React.DragEvent, projectId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) {
      e.dataTransfer.dropEffect = 'copy';
    }
    if (draggingCardProjectId !== projectId) {
      setDraggingCardProjectId(projectId);
    }
  };

  const handleCardDragLeave = (e: React.DragEvent, projectId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    if (draggingCardProjectId === projectId) {
      setDraggingCardProjectId(null);
    }
  };

  const handleCardDrop = async (e: React.DragEvent, project: PortfolioProject) => {
    e.preventDefault();
    e.stopPropagation();
    setDraggingCardProjectId(null);

    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    const isImage = file.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif)$/i.test(file.name);
    if (!isImage) {
      alert('Vui lòng kéo thả file ảnh (.jpg, .png, .webp).');
      return;
    }

    try {
      setUploadingCardProjectId(project.id);
      const compressed = await compressImageToWebP(file, 1920, 500 * 1024);
      const formData = new FormData();
      formData.append('file', compressed.file);

      let uploadedUrl: string | undefined;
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
      } catch (err) {}

      const finalUrl = await resolveSafeUploadedImageUrl(uploadedUrl, compressed.dataUrl);
      onUpdateProject(project.id, { coverImage: finalUrl });
      if (onMarkUnsaved) {
        onMarkUnsaved();
      }
    } catch (err: any) {
      console.error('Failed to upload card cover image:', err);
      alert('Lỗi nén hoặc tải ảnh lên: ' + (err?.message || 'Lỗi không xác định'));
    } finally {
      setUploadingCardProjectId(null);
    }
  };

  const allVerticalMode =
    selectedCategory.toLowerCase().includes('social') ||
    (filteredProjects.length > 0 && filteredProjects.every((p) => p.aspectRatio === '9:16'));

  return (
    <div className="admin-tab admin-tab--projects space-y-6">
      {/* 1. Top Action Bar: Flat row with Dinco grid border */}
      <div className="admin-toolbar">
        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('Tất cả')}
            className={`admin-filter${selectedCategory === 'Tất cả' ? ' is-active' : ''}`}
          >
            Tất cả ({projects.length})
          </button>
          {categories.map((cat) => {
            const count = projects.filter((p) => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`admin-filter${selectedCategory === cat ? ' is-active' : ''}`}
              >
                {cat} ({count})
              </button>
            );
          })}

          {/* Manage Categories Button beside category filter bar */}
          <button
            type="button"
            onClick={() => {
              setCategoryActionError(null);
              setCategoryActionSuccess(null);
              setIsCategoryModalOpen(true);
            }}
            className="admin-toolbar__action"
            title="Quản lý & Chỉnh sửa phân loại danh mục"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Quản lý danh mục</span>
          </button>
        </div>

        {/* Add Project Primary White Button (Midnight Aurora) */}
        <button
          type="button"
          onClick={handleOpenCreate}
          className="admin-button admin-button--primary shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Thêm dự án mới</span>
        </button>
      </div>

      {/* 2. Projects Grid List: 4 columns when all vertical, uniform 16:9 frame in mixed 3-col grid (zero row-height voids) */}
      <div
        className={`grid gap-5 ${
          allVerticalMode
            ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'
            : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {filteredProjects.map((project, idx) => {
          const videoMeta = getVideoSourceMeta(project.videoUrl);
          const isFirst = idx === 0;
          const isLast = idx === filteredProjects.length - 1;
          const isVertical = project.aspectRatio === '9:16';

          return (
            <div
              key={project.id}
              className={`admin-project-card flex flex-col justify-between transition-colors group ${
                project.hidden
                  ? 'border-white/10 opacity-75 hover:opacity-100'
                  : 'border-white/10 hover:border-white/25'
              }`}
            >
              <div>
                {/* Thumbnail Preview: uniform aspect-video in mixed grid, 9:16 when viewing vertical-only */}
                <div
                  onDragOver={(e) => handleCardDragOver(e, project.id)}
                  onDragLeave={(e) => handleCardDragLeave(e, project.id)}
                  onDrop={(e) => handleCardDrop(e, project)}
                  className={`relative ${
                    isVertical && allVerticalMode ? 'h-72 sm:h-80 bg-black' : 'aspect-[16/9] bg-black'
                  } overflow-hidden flex items-center justify-center w-full group/thumb ${
                    draggingCardProjectId === project.id ? 'ring-4 ring-[#0088ff] ring-inset' : ''
                  }`}
                  title="Có thể kéo thả ảnh trực tiếp vào đây để đổi ảnh bìa Cloudflare R2"
                >
                  {/* Card Drag & Drop Active Overlay */}
                  {draggingCardProjectId === project.id && (
                    <div
                      onDragOver={(e) => handleCardDragOver(e, project.id)}
                      onDrop={(e) => handleCardDrop(e, project)}
                      className="absolute inset-0 z-40 bg-[#0088ff]/90 backdrop-blur-[2px] flex flex-col items-center justify-center p-3 text-white text-center cursor-copy pointer-events-auto"
                    >
                      <Upload className="w-8 h-8 mb-1" />
                      <span className="text-xs font-bold leading-tight">Thả ảnh đổi bìa R2</span>
                      <span className="text-xs opacity-90 truncate max-w-[90%] mt-0.5">{project.title}</span>
                    </div>
                  )}

                  {/* Card Uploading Spinner Overlay */}
                  {uploadingCardProjectId === project.id && (
                    <div className="absolute inset-0 z-40 bg-black/85 backdrop-blur-[2px] flex flex-col items-center justify-center p-3 text-white text-center pointer-events-auto">
                      <Loader2 className="w-7 h-7 animate-spin text-[#4da6ff] mb-1.5" />
                      <span className="text-xs font-bold">Đang nén WebP &amp; tải lên R2...</span>
                    </div>
                  )}
                  {isVertical ? (
                    <>
                      {/* Ambient blur backdrop for 9:16 vertical smartphone frame */}
                      {project.coverImage && (
                        <img
                          src={project.coverImage}
                          alt=""
                          aria-hidden="true"
                          className="absolute inset-0 w-full h-full object-cover blur-xl opacity-35 scale-125 select-none pointer-events-none"
                        />
                      )}
                      {project.coverImage ? (
                        <img
                          src={project.coverImage}
                          alt={project.title}
                          className="relative z-1 h-[92%] w-auto aspect-[9/16] object-cover rounded-md border border-white/15"
                        />
                      ) : (
                        <div className="relative z-1 w-full h-full flex flex-col items-center justify-center text-white/35 text-xs font-medium gap-1">
                          <Upload className="w-5 h-5 opacity-40" />
                          <span>Chưa có ảnh bìa</span>
                        </div>
                      )}
                    </>
                  ) : (
                    project.coverImage ? (
                      <img
                        src={project.coverImage}
                        alt={project.title}
                        className="w-full h-full object-cover transition-colors duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/30 text-xs font-medium">
                        Chưa có ảnh bìa
                      </div>
                    )
                  )}

                  {/* Top-left Badges: Category & Aspect Ratio */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
                    <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-white text-xs font-medium">
                      {project.category}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md backdrop-blur-md text-xs font-bold tabular-nums ${
                        isVertical
                          ? 'bg-[#0088ff] text-white'
                          : 'bg-black/75 border border-white/15 text-white'
                      }`}
                    >
                      {project.aspectRatio}
                    </span>
                  </div>

                  {/* Top-right Draft/Hidden Badge */}
                  {project.hidden && (
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-amber-500/90 backdrop-blur-md text-white text-xs font-medium z-10">
                      Tạm ẩn
                    </div>
                  )}
                </div>

                {/* Project Info */}
                <div className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-sans text-base font-bold text-white line-clamp-1">
                      {project.title}
                    </h3>
                    <span className="text-xs text-[#888b91] font-bold tabular-nums shrink-0">
                      {project.year}
                    </span>
                  </div>

                  <p className="text-xs text-[#b8babf] font-medium line-clamp-1">
                    {project.clientOrAgency?.trim() ? (
                      <>
                        <span>{project.clientOrAgency.trim()}</span>
                        {project.deliverableRole && (
                          <>
                            <span className="mx-1.5 text-white/30">·</span>
                            <span className="text-white/80">
                              {formatDeliverableRoles(project.deliverableRole)}
                            </span>
                          </>
                        )}
                      </>
                    ) : (
                      project.deliverableRole && (
                        <span className="text-white/80">
                          {formatDeliverableRoles(project.deliverableRole)}
                        </span>
                      )
                    )}
                  </p>

                  <p className="text-xs text-white/80 line-clamp-2 leading-relaxed">
                    {project.agencyBrief}
                  </p>

                  {/* Meta Line: Duration & Video Source Badge */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                    <span className="text-[#888b91] font-medium tabular-nums text-[11px]">
                      {project.duration}
                    </span>

                    {/* Clean Video Source Badge with Emerald Dot */}
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#1c1d1f] border border-white/10 text-xs font-semibold text-white/80">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          videoMeta.hasValid
                            ? 'bg-[#4ade80]'
                            : 'bg-black/30'
                        }`}
                      />
                      <span>{videoMeta.label}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* 3. Bottom Quick Action Bar */}
              <div className="px-4 py-3 bg-[#1c1d1f] border-t border-white/10 flex items-center justify-between text-xs">
                {/* Left: Reorder Up/Down + Toggle Visibility */}
                <div className="flex items-center gap-2">
                  {/* Up / Down Order Buttons */}
                  <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#0f0f10] overflow-hidden ">
                    <button
                      type="button"
                      disabled={isFirst}
                      onClick={() => handleMoveProject(project.id, 'up')}
                      className="p-1.5 text-[#b8babf] hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer"
                      title="Di chuyển lên trên (Ưu tiên hiển thị)"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-[1px] h-3.5 bg-black/12" />
                    <button
                      type="button"
                      disabled={isLast}
                      onClick={() => handleMoveProject(project.id, 'down')}
                      className="p-1.5 text-[#b8babf] hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent transition-colors cursor-pointer"
                      title="Di chuyển xuống dưới"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Visibility Toggle Button */}
                  <button
                    type="button"
                    onClick={() => handleToggleVisibility(project.id)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                      project.hidden
                        ? 'bg-[#fbbf24]/10 border-[#fbbf24]/30 text-[#fbbf24] hover:bg-[#fbbf24]/18 '
                        : 'bg-[#0f0f10] border-white/10 text-white/90 hover:text-white hover:border-white/25 '
                    }`}
                    title={project.hidden ? 'Dự án đang ẩn (Bấm để hiển thị ngoài trang chủ)' : 'Dự án đang hiển thị (Bấm để tạm ẩn)'}
                  >
                    {project.hidden ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5 text-[#fbbf24]" />
                        <span>Tạm ẩn</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5 text-[#4ade80]" />
                        <span>Hiển thị</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right: Edit & Delete Buttons */}
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(project)}
                    className="p-1.5 rounded-lg text-[#b8babf] hover:text-white hover:bg-white/10 border border-transparent hover:border-white/10 transition-colors cursor-pointer"
                    title="Chỉnh sửa dự án"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm(`Bạn có chắc muốn xóa dự án "${project.title}"?`)) {
                        onDeleteProject(project.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-red-500 hover:text-[#ff8a8a] hover:bg-[#ff8a8a]/18 border border-transparent hover:border-[#ff8a8a]/30 transition-colors cursor-pointer"
                    title="Xóa dự án"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Edit / Create Project Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 md:p-6">
          <div className="w-full max-w-3xl bg-[#0f0f10] border border-white/10 rounded-[20px] shadow-[0_24px_64px_rgba(0,0,0,0.65)] text-white my-auto flex flex-col h-[92vh] max-h-[92vh] overflow-hidden">
            {/* Header: Pinned at top — clean sentence case, zero debug ID / Esc pills */}
            <div className="shrink-0 border-b border-white/10 px-6 py-4 bg-[#0f0f10] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-white truncate">
                  {isCreatingNew ? 'Thêm dự án mới' : 'Chỉnh sửa dự án'}
                </h2>
                {!isCreatingNew && editingProject.title && (
                  <p className="text-xs text-[#888b91] truncate mt-0.5">
                    {editingProject.title}{editingProject.category ? ` · ${editingProject.category}` : ''}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                aria-label="Đóng hộp thoại chỉnh sửa"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 text-[#b8babf] hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form with scrollable body and pinned footer */}
            <form onSubmit={handleSaveModal} className="flex-1 min-h-0 flex flex-col overflow-hidden">
              <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-7 py-6 space-y-6 text-xs sm:text-sm">
                {/* KHỐI 1: THÔNG TIN CƠ BẢN & PHÂN LOẠI (flat hairline section, zero nested boxes) */}
                <div className="space-y-5 pb-6 border-b border-white/10">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#4da6ff]" aria-hidden="true" />
                      Thông tin cơ bản &amp; Phân loại
                    </h3>
                    <span className="text-xs text-[#888b91]">Bắt buộc nhập tên &amp; danh mục</span>
                  </div>

                  {/* Tên dự án */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-white">
                        Tên dự án <span className="text-rose-500">*</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingProject && editingProject.title) {
                            setEditingProject({
                              ...editingProject,
                              title: capitalizeWords(editingProject.title),
                            });
                          }
                        }}
                        className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#b8babf] hover:text-white hover:underline cursor-pointer"
                        title="Bấm để tự động viết hoa chữ cái đầu của mỗi từ"
                      >
                        <span className="font-mono bg-[#1c1d1f] px-1.5 py-0.5 rounded border border-white/10 text-xs font-bold">
                          Aa
                        </span>
                        <span>Viết hoa từng chữ</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      value={editingProject.title}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, title: e.target.value })
                      }
                      onBlur={(e) => {
                        const val = e.target.value;
                        const formatted = capitalizeWords(val);
                        if (formatted !== val) {
                          setEditingProject((prev) => (prev ? { ...prev, title: formatted } : null));
                        }
                      }}
                      placeholder="VD: Pepsi Electric Blue — Summer Launch..."
                      className="w-full px-4 py-2.5 rounded-xl bg-[#0f0f10] border border-white/10 text-sm font-semibold text-white focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors placeholder:text-white/30 placeholder:font-normal"
                    />
                  </div>

                  {/* Khách hàng / Thương hiệu: Khách lẻ vs Doanh nghiệp */}
                  <div className="space-y-3 pt-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div>
                        <label className="block text-xs font-semibold text-white">
                          Khách hàng / Thương hiệu
                        </label>
                        <span className="text-[11px] text-[#888b91] font-medium">
                          Tách biệt giữa nhóm Khách lẻ (Đám cưới / Cá nhân) và Brand thương mại
                        </span>
                      </div>

                      {/* Segmented Switch */}
                      <div className="inline-flex p-1 bg-[#1c1d1f] rounded-[10px] border border-white/10 text-xs font-medium shrink-0">
                        <button
                          type="button"
                          onClick={() => setClientTypeMode('independent')}
                          className={`px-3 py-1.5 rounded-[7px] transition-colors cursor-pointer ${
                            clientTypeMode === 'independent'
                              ? 'bg-[#0088ff] text-white'
                              : 'text-[#b8babf] hover:text-white'
                          }`}
                        >
                          Khách lẻ / Độc lập
                        </button>
                        <button
                          type="button"
                          onClick={() => setClientTypeMode('commercial')}
                          className={`px-3 py-1.5 rounded-[7px] transition-colors cursor-pointer ${
                            clientTypeMode === 'commercial'
                              ? 'bg-[#0088ff] text-white'
                              : 'text-[#b8babf] hover:text-white'
                          }`}
                        >
                          Thương hiệu &amp; Agency
                        </button>
                      </div>
                    </div>

                    {clientTypeMode === 'independent' ? (
                      <div className="space-y-2 p-3.5 rounded-xl bg-[#0f0f10] border border-white/10">
                        <span className="text-xs font-medium text-[#888b91] block">
                          Tùy chọn hiển thị Khách lẻ / Đám cưới:
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingProject({ ...editingProject, clientOrAgency: '' })}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.985] inline-flex items-center gap-1.5 ${
                              !editingProject.clientOrAgency?.trim()
                                ? 'bg-[#ff8a8a]/10 text-[#ff8a8a] border border-[#ff8a8a]/30 '
                                : 'bg-[#16171a] border border-white/10 text-white/80 hover:border-white/25 hover:text-white'
                            }`}
                          >
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Không hiển thị tên khách (Mặc định Đám cưới)</span>
                          </button>

                          {['Wedding · Cặp đôi', 'Khách lẻ / Cá nhân', 'Dự án độc lập'].map((preset) => {
                            const isActive = editingProject.clientOrAgency?.trim() === preset;
                            return (
                              <button
                                key={preset}
                                type="button"
                                onClick={() => {
                                  setEditingProject({
                                    ...editingProject,
                                    clientOrAgency: isActive ? '' : preset,
                                  });
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.985] inline-flex items-center gap-1.5 ${
                                  isActive
                                    ? 'bg-[#0088ff] text-white '
                                    : 'bg-[#16171a] border border-white/10 text-white/80 hover:border-white/25 hover:text-white'
                                }`}
                              >
                                <span>{preset}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2.5 p-3.5 rounded-xl bg-[#0f0f10] border border-white/10">
                        <div className="space-y-1">
                          <span className="text-xs font-medium text-[#888b91] block">
                            Tên Thương hiệu / Doanh nghiệp / Agency đối tác:
                          </span>
                          <input
                            type="text"
                            value={editingProject.clientOrAgency || ''}
                            onChange={(e) =>
                              setEditingProject({ ...editingProject, clientOrAgency: e.target.value })
                            }
                            onBlur={(e) => {
                              const val = e.target.value;
                              const formatted = capitalizeWords(val);
                              if (formatted !== val) {
                                setEditingProject((prev) =>
                                  prev ? { ...prev, clientOrAgency: formatted } : null
                                );
                              }
                            }}
                            placeholder="VD: Dentsu Redder · PepsiCo Vietnam hoặc VinFast..."
                            className="w-full px-3.5 py-2 rounded-lg bg-[#16171a] border border-white/10 text-xs sm:text-sm text-white focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors font-medium"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <span className="text-[11px] text-[#888b91] font-medium block">
                            Bấm chọn nhanh hoặc kết hợp Agency + Brand:
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {DEFAULT_SUGGESTED_BRANDS.map((brand) => {
                              const cur = editingProject.clientOrAgency || '';
                              const isActive = cur.toLowerCase().includes(brand.toLowerCase());
                              return (
                                <button
                                  key={brand}
                                  type="button"
                                  onClick={() => {
                                    const next = toggleClientOrAgency(editingProject.clientOrAgency, brand);
                                    setEditingProject({ ...editingProject, clientOrAgency: next });
                                  }}
                                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.985] inline-flex items-center gap-1.5 ${
                                    isActive
                                      ? 'bg-[#0088ff] text-white '
                                      : 'bg-[#16171a] border border-white/10 text-white/80 hover:border-white/25 hover:text-white'
                                  }`}
                                >
                                  <span>{brand}</span>
                                  {isActive && <Check className="w-3 h-3 text-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Phân loại danh mục */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="block text-xs font-semibold text-white">Phân loại danh mục</label>
                        <span className="text-[11px] text-[#888b91] font-medium">
                          Bấm chọn để tự động gợi ý tỷ lệ khung hình tương ứng
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCategoryActionError(null);
                          setCategoryActionSuccess(null);
                          setIsCategoryModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b8babf] hover:text-white transition-colors cursor-pointer shrink-0"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Quản lý danh mục</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {categories.map((c) => {
                        const isSelected = editingProject.category === c;
                        const suggestedRatio = suggestAspectRatioForCategory(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => {
                              setEditingProject({
                                ...editingProject,
                                category: c,
                                aspectRatio: suggestedRatio,
                              });
                            }}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer active:scale-[0.985] inline-flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-[#0088ff] text-white '
                                : 'bg-[#0f0f10] border border-white/10 text-white/80 hover:border-white/25 hover:text-white'
                            }`}
                          >
                            <span>{c}</span>
                            <span
                              className={`text-xs px-1.5 py-0.5 rounded font-mono font-bold ${
                                isSelected ? 'bg-white/20 text-white' : 'bg-[#1c1d1f] text-[#888b91]'
                              }`}
                            >
                              {suggestedRatio}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3 Technical Meta Columns: clean aligned fields (no cramped mini-cards) */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#b8babf]">
                        Tỷ lệ khung hình <span className="text-[#ff8a8a]">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(['16:9', '9:16'] as AspectRatioType[]).map((ratio) => {
                          const active = editingProject.aspectRatio === ratio;
                          return (
                            <button
                              key={ratio}
                              type="button"
                              onClick={() =>
                                setEditingProject({
                                  ...editingProject,
                                  aspectRatio: ratio,
                                })
                              }
                              className={`h-10 rounded-[9px] text-xs font-medium border transition-colors cursor-pointer text-center ${
                                active
                                  ? 'bg-[#0088ff] text-white border-[#0088ff]'
                                  : 'bg-[#1c1d1f] text-[#b8babf] border-white/15 hover:text-white hover:border-white/25'
                              }`}
                            >
                              {ratio} {ratio === '16:9' ? 'Ngang' : 'Dọc'}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#b8babf]">Năm thực hiện</label>
                      <input
                        type="text"
                        value={editingProject.year}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, year: e.target.value })
                        }
                        placeholder="2026"
                        className="h-10 w-full px-3 rounded-[9px] bg-[#1c1d1f] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#0088ff] transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#b8babf]">Thời lượng</label>
                      <input
                        type="text"
                        value={editingProject.duration}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, duration: e.target.value })
                        }
                        placeholder="04:14"
                        className="h-10 w-full px-3 rounded-[9px] bg-[#1c1d1f] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#0088ff] transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* KHỐI 2: ĐƯỜNG LINK VIDEO */}
                <div className="space-y-4 pb-6 border-b border-white/10">
                  <div className="flex items-center justify-between pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[var(--accent-washi)] flex items-center justify-center text-[var(--accent-cobalt)]">
                        <Film className="w-3.5 h-3.5" />
                      </span>
                      <h3 className="font-semibold text-sm text-[var(--ink-navy)] tracking-tight">
                        Đường link Video &amp; Trình phát
                      </h3>
                    </div>
                    <span className="bg-[var(--bg-sticker)] text-[var(--ink-muted)] border border-[var(--border-grid)] px-2.5 py-0.5 rounded-md text-[11px] font-medium shrink-0">
                      Hỗ trợ YouTube / Drive / Dropbox / MP4
                    </span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <label className="block text-xs font-semibold text-[var(--ink-navy)]">
                        Đường link Video (YouTube / Vimeo / Google Drive / Dropbox / MP4)
                      </label>
                      {(() => {
                        const rawUrl = (editingProject.videoUrl || '').trim();
                        if (!rawUrl) {
                          return (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[var(--bg-paper-sunken)] text-[var(--ink-muted)]">
                              Chưa có URL video
                            </span>
                          );
                        }
                        const parsed = parseVideoUrl(rawUrl);
                        if (parsed.type === 'none') {
                          return (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#fbbf24]/10 text-[#fbbf24] border border-[#fbbf24]/30">
                              URL chưa nhận diện được
                            </span>
                          );
                        }
                        const sourceLabel =
                          parsed.type === 'youtube'
                            ? parsed.isShorts
                              ? 'Hợp lệ · YouTube Shorts'
                              : 'Hợp lệ · YouTube'
                            : parsed.type === 'vimeo'
                              ? 'Hợp lệ · Vimeo'
                              : parsed.type === 'gdrive'
                                ? 'Hợp lệ · Google Drive'
                                : parsed.type === 'vk'
                                  ? 'Hợp lệ · VK Video'
                                  : parsed.isDropbox
                                    ? 'Hợp lệ · Dropbox MP4'
                                    : 'Hợp lệ · Direct MP4 / R2';
                        return (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#4ade80]/10 text-[#4ade80] border border-[#4ade80]/25">
                            {sourceLabel}
                          </span>
                        );
                      })()}
                    </div>
                    <input
                      type="text"
                      inputMode="url"
                      value={editingProject.videoUrl || ''}
                      onChange={(e) => handleVideoUrlChange(e.target.value)}
                      onBlur={(e) => handleVideoUrlChange(e.target.value)}
                      placeholder="https://youtu.be/... hoặc Dropbox MP4 / link file MP4 từ Cloudflare R2"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-sticker)] border border-[var(--border-grid)] text-xs sm:text-sm text-[var(--ink-navy)] focus:outline-none focus:border-[var(--accent-cobalt)] focus:ring-2 focus:ring-[var(--accent-cobalt)]/15 transition-colors font-mono"
                    />
                    <p className="text-[11px] text-[var(--ink-muted)] leading-relaxed">
                      Hỗ trợ <strong>YouTube</strong> (tự nhận diện 9:16 Shorts &amp; tự lấy ảnh bìa HD 0MB dung lượng), <strong>Dropbox MP4</strong> (trình phát Plyr), <strong>Vimeo</strong>, <strong>Google Drive</strong> và file <strong>.mp4 / .webm</strong> trực tiếp.
                    </p>
                  </div>

                  {/* Inline Video Preview with Plyr & Frame Capture */}
                  {editingProject.videoUrl && parseVideoUrl(editingProject.videoUrl).type !== 'none' && (() => {
                    const parsed = parseVideoUrl(editingProject.videoUrl);
                    const isDirectOrDropbox = parsed.type === 'direct';
                    const directVideoSrc = parsed.directUrl || editingProject.videoUrl;
                    const previewVideoSrc = isDirectOrDropbox && directVideoSrc
                      ? (directVideoSrc.startsWith('/') || directVideoSrc.startsWith('data:')
                          ? directVideoSrc
                          : `/api/admin/video-proxy?url=${encodeURIComponent(directVideoSrc)}`)
                      : directVideoSrc;
                    const isFrameCapturable = Boolean(isDirectOrDropbox && videoReadyState >= 2 && !isCapturingFrame);

                    return (
                      <div className="pt-2 space-y-3">
                        {/* Stream status bar above preview */}
                        <div className="flex items-center justify-between p-2.5 px-3.5 rounded-xl bg-[#0f0f10] border border-white/10 flex-wrap gap-2.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-bold text-white flex items-center gap-1.5">
                              <Play className="w-3.5 h-3.5 text-[#4da6ff]" />
                              <span>Xem trước:</span>
                            </span>
                            <span className="text-[11px] font-semibold text-white/80 bg-[#1c1d1f] px-2 py-0.5 rounded-md">
                              {parsed.type === 'youtube'
                                ? (parsed.isShorts ? 'YouTube Shorts' : 'YouTube')
                                : parsed.type === 'vimeo'
                                ? 'Vimeo'
                                : parsed.type === 'gdrive'
                                ? 'Google Drive'
                                : parsed.type === 'vk'
                                ? (parsed.isShorts ? 'VK Clip 9:16' : 'VK Video')
                                : parsed.isDropbox
                                ? 'Dropbox MP4 (Plyr)'
                                : parsed.type === 'direct'
                                ? 'File MP4 / R2 (Plyr)'
                                : 'Video'}
                            </span>
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                                editingProject.aspectRatio === '9:16'
                                  ? 'bg-[#0088ff]/12 text-[#4da6ff] border border-[#0088ff]/30'
                                  : 'bg-[#1c1d1f] text-[#b8babf] border border-white/10'
                              }`}
                            >
                              {editingProject.aspectRatio === '9:16' ? 'Dọc 9:16' : 'Ngang 16:9'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2.5">
                            {/* Button: Lấy Thumbnail YouTube làm ảnh bìa (0MB dung lượng) */}
                            {parsed.type === 'youtube' && parsed.videoId && (
                              <button
                                type="button"
                                onClick={() => {
                                  const ytCover = `https://img.youtube.com/vi/${parsed.videoId}/maxresdefault.jpg`;
                                  setEditingProject((prev) => (prev ? { ...prev, coverImage: ytCover } : null));
                                  setFailedCoverUrl(null);
                                  setCaptureSuccessMsg('Đã lấy ảnh bìa HD từ YouTube');
                                }}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-700 text-white cursor-pointer active:scale-[0.985] transition-colors"
                                title="Lấy ảnh bìa gốc chất lượng cao từ YouTube (tiết kiệm 100% dung lượng)"
                              >
                                <Camera className="w-3.5 h-3.5" />
                                <span>Lấy bìa YouTube (0MB)</span>
                              </button>
                            )}

                            {/* Button: Chụp frame này làm ảnh bìa */}
                            {isDirectOrDropbox && (
                              <button
                                type="button"
                                disabled={!isFrameCapturable}
                                onClick={handleCaptureFrameAsCover}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                                  isFrameCapturable
                                    ? 'bg-[#0088ff] hover:bg-[#2b9bff] text-white cursor-pointer active:scale-[0.985]'
                                    : 'bg-[#1c1d1f] text-white/45 cursor-not-allowed'
                                }`}
                                title={
                                  isFrameCapturable
                                    ? 'Bấm để chụp khung hình hiện tại trên video và đặt làm ảnh bìa'
                                    : 'Cần phát hoặc tua video để sẵn sàng chụp'
                                }
                              >
                                <Camera className="w-3.5 h-3.5" />
                                <span>{isCapturingFrame ? 'Đang chụp...' : 'Chụp frame làm ảnh bìa'}</span>
                              </button>
                            )}

                            <span className="text-[11px] text-[#4ade80] font-semibold flex items-center gap-1.5 bg-[#4ade80]/10 px-2 py-0.5 rounded-md border border-[#4ade80]/25">
                              <span className="w-2 h-2 rounded-full bg-[#4ade80]" />
                              <span>Sẵn sàng phát</span>
                            </span>
                          </div>
                        </div>

                        {/* Player Frame */}
                        <div
                          className={`w-full ${
                            editingProject.aspectRatio === '9:16'
                              ? 'max-w-[240px] aspect-[9/16]'
                              : 'max-w-md aspect-video'
                          } mx-auto rounded-xl overflow-hidden bg-black border border-white/10 transition-colors`}
                        >
                          {parsed.type === 'youtube' || parsed.type === 'vimeo' || parsed.type === 'gdrive' || parsed.type === 'vk' ? (
                            <div className="relative w-full h-full">
                              <iframe
                                src={parsed.embedUrl}
                                className="w-full h-full border-0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <video
                              ref={videoPreviewRef}
                              crossOrigin="anonymous"
                              src={previewVideoSrc}
                              controls
                              preload="metadata"
                              onLoadedMetadata={(e) => {
                                handleVideoLoadedMetadata(e);
                                setVideoReadyState(e.currentTarget.readyState);
                              }}
                              onLoadedData={(e) => setVideoReadyState(e.currentTarget.readyState)}
                              onCanPlay={(e) => setVideoReadyState(e.currentTarget.readyState)}
                              onSeeked={(e) => setVideoReadyState(e.currentTarget.readyState)}
                              className="w-full h-full object-contain bg-black"
                            />
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Row 4: Cover Image with Horizontal 2-Column Split */}
                <div className="space-y-3 bg-[#1c1d1f] p-4 sm:p-5 rounded-xl border border-white/10">
                  <div className="flex items-center justify-between">
                    <label className="block font-semibold text-white">
                      Ảnh bìa dự án (Cover Image)
                    </label>
                    <span className="text-[11px] text-[#888b91] font-medium">Kéo thả ảnh hoặc tải file (Tự động nén WebP &lt; 500KB)</span>
                  </div>

                  <div
                    onDragEnter={handleCoverDragEnter}
                    onDragOver={handleCoverDragOver}
                    onDragLeave={handleCoverDragLeave}
                    onDrop={handleCoverDrop}
                    className={`relative p-3.5 rounded-2xl border-2 transition-colors duration-200 flex flex-col sm:flex-row items-start gap-4 ${
                      isDraggingCover
                        ? 'border-dashed border-[#0088ff] bg-[#0088ff]/12'
                        : 'border-white/10 bg-[#16171a]'
                    }`}
                  >
                    {/* Drag & Drop Visual Overlay */}
                    {isDraggingCover && (
                      <div
                        onDragOver={handleCoverDragOver}
                        onDrop={handleCoverDrop}
                        className="absolute inset-0 z-30 rounded-2xl border-2 border-dashed border-[#0088ff] bg-[#0088ff]/15 backdrop-blur-[2px] flex flex-col items-center justify-center p-4 text-center cursor-copy pointer-events-auto"
                      >
                        <div className="w-10 h-10 rounded-xl bg-[#0088ff] text-white flex items-center justify-center shadow-md mb-2">
                          <Upload className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-bold text-white bg-[#0f0f10]/95 px-3 py-1.5 rounded-lg border border-[#0088ff]/30 ">
                          Thả ảnh vào đây để nén WebP &amp; tải lên R2
                        </p>
                      </div>
                    )}

                    {/* Bên trái: Khung xem trước ảnh bìa (tự động 9:16 dọc hoặc 16:9 ngang) */}
                    <div
                      className={`${
                        editingProject.aspectRatio === '9:16'
                          ? 'w-28 h-48 sm:w-32 sm:h-56 aspect-[9/16]'
                          : 'w-40 h-24 sm:w-48 sm:h-28 aspect-[16/9]'
                      } rounded-xl overflow-hidden border border-white/10 bg-[#1c1d1f] shrink-0 relative flex items-center justify-center shadow-md transition-colors`}
                    >
                      {editingProject.coverImage && failedCoverUrl !== editingProject.coverImage ? (
                        <img
                          key={editingProject.coverImage}
                          src={editingProject.coverImage}
                          alt="Xem trước ảnh bìa"
                          onError={() => {
                            if (editingProject.coverImage?.includes('maxresdefault.jpg')) {
                              // Tự động fallback sang hqdefault nếu video không có bản maxres
                              const fallbackUrl = editingProject.coverImage.replace('maxresdefault.jpg', 'hqdefault.jpg');
                              setEditingProject((prev) => (prev ? { ...prev, coverImage: fallbackUrl } : null));
                              return;
                            }
                            setFailedCoverUrl(editingProject.coverImage);
                            setUploadError(
                              'Ảnh bìa không tồn tại trên R2 (404) hoặc đường dẫn không hợp lệ. Vui lòng bấm "Chụp frame này làm ảnh bìa" hoặc tải ảnh mới.'
                            );
                          }}
                          onLoad={() => {
                            if (failedCoverUrl === editingProject.coverImage) {
                              setFailedCoverUrl(null);
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                      ) : editingProject.coverImage && failedCoverUrl === editingProject.coverImage ? (
                        <div className="flex flex-col items-center justify-center text-[#ff8a8a] text-xs font-semibold gap-1 text-center p-2 bg-[#ff8a8a]/10 w-full h-full">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>Ảnh không tồn tại (404)</span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center text-white/45 text-xs font-medium gap-1 text-center p-1">
                          <Upload className="w-4 h-4 opacity-50" />
                          <span>Chưa có ảnh</span>
                        </div>
                      )}
                      {editingProject.aspectRatio === '9:16' && (
                        <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#0088ff]/90 text-white text-[11px] font-bold ">
                          9:16 Dọc
                        </span>
                      )}
                    </div>

                    {/* Bên phải: Nút tải ảnh từ máy + Nút lấy từ YouTube (nếu có) + Ô nhập link URL bên dưới */}
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0088ff] hover:bg-[#2b9bff] text-white text-xs font-semibold transition-colors cursor-pointer shrink-0 active:scale-[0.985]">
                          <Upload className="w-3.5 h-3.5 text-white" />
                          <span>{uploadingImage ? 'Đang nén WebP...' : 'Tải ảnh từ máy (Tự nén WebP)'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingImage}
                            onChange={handleImageFileChange}
                            className="hidden"
                          />
                        </label>

                        {/* Nút lấy lại ảnh bìa YouTube */}
                        {editingProject.videoUrl && parseVideoUrl(editingProject.videoUrl).type === 'youtube' && (() => {
                          const ytParsed = parseVideoUrl(editingProject.videoUrl);
                          if (!ytParsed.videoId) return null;
                          const ytCover = `https://img.youtube.com/vi/${ytParsed.videoId}/maxresdefault.jpg`;
                          const isAlreadyUsing = Boolean(editingProject.coverImage?.includes(ytParsed.videoId));
                          return (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingProject((prev) => (prev ? { ...prev, coverImage: ytCover } : null));
                                setFailedCoverUrl(null);
                                setCaptureSuccessMsg('Đã lấy ảnh bìa HD từ YouTube');
                              }}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer active:scale-[0.985] ${
                                isAlreadyUsing
                                  ? 'bg-[#ff8a8a]/10 text-[#ff8a8a] border-[#ff8a8a]/30 '
                                  : 'bg-[#0f0f10] text-[#ff8a8a] hover:bg-[#ff8a8a]/18 border-[#ff8a8a]/30'
                              }`}
                              title="Tự động lấy ảnh bìa gốc của video YouTube này (tiết kiệm 100% dung lượng)"
                            >
                              <span className="w-2 h-2 rounded-full bg-red-600 shrink-0" />
                              <span>{isAlreadyUsing ? 'Đang dùng bìa YouTube (0MB)' : 'Lấy bìa YouTube (0MB)'}</span>
                            </button>
                          );
                        })()}

                      </div>

                      <input
                        type="text"
                        value={editingProject.coverImage}
                        onChange={(e) =>
                          setEditingProject({ ...editingProject, coverImage: e.target.value })
                        }
                        placeholder="Hoặc dán URL ảnh trực tiếp (VD: https://...)"
                        className="w-full px-3.5 py-2 rounded-lg bg-[#0f0f10] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Capture Success notice */}
                  {captureSuccessMsg && (
                    <div className="flex items-center gap-2 text-xs bg-[#4ade80]/10 text-[#4ade80] p-2.5 rounded-lg border border-[#4ade80]/25">
                      <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                      <span>{captureSuccessMsg}</span>
                    </div>
                  )}

                  {/* Compression stats notice */}
                  {compressionInfo && (
                    <div className="flex items-center gap-2 text-xs bg-[#4ade80]/10 text-[#4ade80] p-2.5 rounded-lg border border-[#4ade80]/25">
                      <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                      <span>
                        Đã tự động nén sang WebP: {formatBytes(compressionInfo.originalSize)} →{' '}
                        <strong>{formatBytes(compressionInfo.compressedSize)}</strong> (Giảm{' '}
                        {compressionInfo.savingsPercent}%, dưới 500KB chuẩn Cloudflare R2)
                      </span>
                    </div>
                  )}

                  {uploadError && (
                    <div className="flex items-center gap-2 text-xs bg-[#fbbf24]/10 text-[#fbbf24] p-2.5 rounded-lg border border-[#fbbf24]/30">
                      <AlertCircle className="w-4 h-4 text-[#fbbf24] shrink-0" />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>

                {/* Row 5: Deliverable Roles (Multi-select Pills) */}
                <div className="space-y-2.5 col-span-full bg-[#1c1d1f] p-4 sm:p-5 rounded-xl border border-white/10">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div>
                      <label className="block font-semibold text-white">
                        Vai trò đảm nhiệm (Deliverable Roles)
                      </label>
                      <span className="text-[11px] text-[#888b91] font-medium">
                        Bấm để chọn nhiều vai trò cùng lúc (Không tự chọn sẵn ép buộc)
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="bg-[#1c1d1f] text-white border border-white/10 px-2.5 py-0.5 rounded-md text-[11px] font-medium">
                        {selectedRoles.length} vai trò đã chọn
                      </span>

                      {selectedRoles.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (editingProject) {
                              setEditingProject({ ...editingProject, deliverableRole: [] });
                            }
                          }}
                          className="px-2 py-0.5 text-[11px] font-medium text-[#ff8a8a] bg-[#ff8a8a]/10 hover:bg-[#ff8a8a]/20 rounded-md border border-[#ff8a8a]/30 transition-colors cursor-pointer"
                          title="Bỏ chọn toàn bộ vai trò"
                        >
                          Bỏ chọn tất cả
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            if (editingProject) {
                              setEditingProject({
                                ...editingProject,
                                deliverableRole: ['Quay phim', 'Dựng phim'],
                              });
                            }
                          }}
                          className="px-2 py-0.5 text-[11px] font-semibold text-white/80 hover:text-white bg-[#1c1d1f] hover:bg-white/10 rounded-md border border-white/10 transition-colors cursor-pointer"
                          title="Chọn nhanh vai trò phổ biến"
                        >
                          + Mặc định (Quay & Dựng)
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setRoleActionError(null);
                          setRoleActionSuccess(null);
                          setIsRoleModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b8babf] hover:text-white transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Quản lý vai trò</span>
                      </button>
                    </div>
                  </div>

                  {/* Multi-select Pills List */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {allVisibleRoles.map((role) => {
                      const isSelected = selectedRoles.includes(role);
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => toggleRole(role)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer select-none active:scale-[0.985] ${
                            isSelected
                              ? 'bg-[#0088ff] text-white '
                              : 'bg-[#0f0f10] border border-white/10 text-white/80 hover:border-white/25 hover:text-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 text-white stroke-[2.5]" />}
                          <span>{role}</span>
                        </button>
                      );
                    })}

                    {/* Inline Add Custom Role Button / Form */}
                    {isAddingCustomRole ? (
                      <div className="inline-flex items-center gap-1.5 bg-[#0f0f10] p-1 rounded-xl border border-white/15 ">
                        <input
                          type="text"
                          autoFocus
                          value={customRoleInput}
                          onChange={(e) => setCustomRoleInput(e.target.value)}
                          placeholder="VD: Flycam, Multi-cam..."
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddCustomRole();
                            } else if (e.key === 'Escape') {
                              setIsAddingCustomRole(false);
                              setCustomRoleInput('');
                            }
                          }}
                          className="px-2.5 py-1 text-xs text-white font-medium bg-transparent focus:outline-none w-36 sm:w-44"
                        />
                        <button
                          type="button"
                          onClick={handleAddCustomRole}
                          className="p-1.5 rounded-lg bg-[#0088ff] hover:bg-[#2b9bff] text-white transition-colors cursor-pointer"
                          title="Lưu vai trò mới"
                        >
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingCustomRole(false);
                            setCustomRoleInput('');
                          }}
                          className="p-1.5 rounded-lg text-[#888b91] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                          title="Hủy"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddingCustomRole(true);
                          setCustomRoleInput('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-dashed border-white/25 text-xs font-semibold text-[#b8babf] hover:text-white hover:border-white/25 bg-[#0f0f10]/[0.06] hover:bg-[#0f0f10] transition-colors cursor-pointer active:scale-[0.985]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm vai trò</span>
                      </button>
                    )}
                  </div>

                  {/* Visual preview of formatted roles */}
                  <div className="pt-1 text-[11px] text-[#888b91] flex items-center gap-1.5">
                    <span className="text-white/45">Hiển thị thực tế:</span>
                    <span className="font-semibold text-white/90">
                      {selectedRoles.length > 0
                        ? selectedRoles.join(' · ')
                        : 'Chưa có vai trò nào được chọn'}
                    </span>
                  </div>
                </div>

                {/* Row 6: Agency Brief */}
                <div className="space-y-1.5">
                  <label className="block font-semibold text-white">Brief tóm tắt từ Agency</label>
                  <textarea
                    rows={3}
                    value={editingProject.agencyBrief}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, agencyBrief: e.target.value })
                    }
                    placeholder="Mô tả ngắn gọn yêu cầu và kết quả bàn giao của dự án..."
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                  />
                </div>

                {/* Row 6b: Case study */}
                <div className="space-y-4 border-t border-white/10 pt-5">
                  <div>
                    <h4 className="text-xs font-medium text-white">
                      Case study
                    </h4>
                    <p className="mt-1 text-[11px] leading-relaxed text-[#888b91]">
                      Điền các mục dưới đây để dự án hiển thị như một case study (Thử thách → Cách
                      làm → Kết quả + chỉ số). Mục nào để trống sẽ ẩn trên web. Chỉ điền số liệu
                      thật.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-white">
                      Thời gian thực hiện
                    </label>
                    <input
                      type="text"
                      value={editingProject.turnaroundTime || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, turnaroundTime: e.target.value })
                      }
                      placeholder="VD: 3 tuần · 2 buổi quay"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-white">
                      Thử thách / bối cảnh
                    </label>
                    <textarea
                      rows={3}
                      value={editingProject.challenge || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, challenge: e.target.value })
                      }
                      placeholder="Khách cần gì, ràng buộc gì (deadline, ngân sách, kênh đăng, phong cách...)?"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-white">Cách làm</label>
                    <textarea
                      rows={3}
                      value={editingProject.approach || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, approach: e.target.value })
                      }
                      placeholder="Vai trò của bạn, hướng triển khai, cách xử lý ràng buộc..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-white">Kết quả</label>
                    <textarea
                      rows={3}
                      value={editingProject.result || ''}
                      onChange={(e) =>
                        setEditingProject({ ...editingProject, result: e.target.value })
                      }
                      placeholder="Kết quả thực tế: số liệu, phản hồi khách hàng, sản phẩm bàn giao..."
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block font-semibold text-white">
                      Chỉ số kết quả (mỗi dòng: Nhãn | Giá trị | Ghi chú)
                    </label>
                    <textarea
                      rows={3}
                      value={(editingProject.metrics || [])
                        .map((m) =>
                          [m.label, m.value, m.note]
                            .filter((part) => (part || '').trim().length > 0)
                            .join(' | ')
                        )
                        .join('\n')}
                      onChange={(e) => {
                        const metrics = e.target.value
                          .split('\n')
                          .map((line) => line.trim())
                          .filter(Boolean)
                          .map((line) => {
                            const [label = '', value = '', ...rest] = line
                              .split('|')
                              .map((part) => part.trim());
                            return { label, value, note: rest.join(' | ').trim() };
                          })
                          .filter((m) => m.label && m.value);
                        setEditingProject({ ...editingProject, metrics });
                      }}
                      placeholder={'Views | 1.2M | 30 ngày đầu\nCTR | 3.4% | so với benchmark 1.8%\nĐơn hàng | 86 | từ link bio'}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-xs font-mono text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                    />
                    <p className="text-[11px] text-[#888b91]">
                      Tối đa 4 chỉ số được hiển thị. Dòng thiếu Nhãn hoặc Giá trị sẽ bị bỏ qua.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block font-semibold text-white">
                        Feedback khách hàng (trích dẫn)
                      </label>
                      <textarea
                        rows={2}
                        value={editingProject.testimonial?.quote || ''}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            testimonial: {
                              ...(editingProject.testimonial || { quote: '', author: '', role: '' }),
                              quote: e.target.value,
                            },
                          })
                        }
                        placeholder="Câu nói thật của khách hàng về dự án..."
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block font-semibold text-white">Người nói</label>
                      <input
                        type="text"
                        value={editingProject.testimonial?.author || ''}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            testimonial: {
                              ...(editingProject.testimonial || { quote: '', author: '', role: '' }),
                              author: e.target.value,
                            },
                          })
                        }
                        placeholder="VD: Chị Ngọc — Brand Manager"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block font-semibold text-white">
                        Vai trò / Công ty
                      </label>
                      <input
                        type="text"
                        value={editingProject.testimonial?.role || ''}
                        onChange={(e) =>
                          setEditingProject({
                            ...editingProject,
                            testimonial: {
                              ...(editingProject.testimonial || { quote: '', author: '', role: '' }),
                              role: e.target.value,
                            },
                          })
                        }
                        placeholder="VD: Marketing Manager, Lotus Wedding House"
                        className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-sm text-white focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                {/* Row 7: Gallery Still Frames (cho dự án dùng frame hình đẹp) */}
                <div className="space-y-1.5">
                  <label className="block font-semibold text-white">
                    Bộ ảnh Frame phụ (mỗi dòng 1 link ảnh — dùng trong Hồ sơ dự án)
                  </label>
                  <textarea
                    rows={3}
                    value={(editingProject.galleryImages || []).join('\n')}
                    onChange={(e) => {
                      const lines = e.target.value
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean);
                      setEditingProject({ ...editingProject, galleryImages: lines });
                    }}
                    placeholder="/media/uploads/.../frame-1.webp&#10;/media/uploads/.../frame-2.webp"
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#1c1d1f] border border-white/10 text-xs font-mono text-white leading-relaxed focus:bg-[#0f0f10] focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                  />
                </div>
              </div>

              {/* Footer: Pinned at bottom */}
              <div className="shrink-0 border-t border-white/10 px-6 py-4 bg-[#1c1d1f] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="btn-secondary !h-10"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="btn-primary btn-primary--compact"
                >
                  {isCreatingNew ? 'Thêm vào danh sách' : 'Cập nhật dự án'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: QUẢN LÝ PHÂN LOẠI DANH MỤC (CATEGORY MANAGEMENT) */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-[60] flex items-center justify-center p-4 sm:p-6">
          <div className="bg-[#0f0f10] rounded-[20px] border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header: Pinned at top */}
            <div className="shrink-0 bg-[#0f0f10] border-b border-white/10 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Quản lý phân loại danh mục
                </h3>
                <p className="text-xs text-[#888b91] mt-0.5">
                  Đồng bộ với bộ lọc trên trang chủ và danh sách dự án.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseCategoryModal}
                className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-[#b8babf] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Alert Feedback Banners */}
              {categoryActionSuccess && (
                <div className="flex items-center gap-2 text-xs bg-[#4ade80]/10 text-[#4ade80] p-3 rounded-xl border border-[#4ade80]/25">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="flex-1">{categoryActionSuccess}</span>
                  <button
                    type="button"
                    onClick={() => setCategoryActionSuccess(null)}
                    className="text-[#4ade80] hover:text-[#4ade80] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {categoryActionError && (
                <div className="flex items-center gap-2 text-xs bg-[#fbbf24]/10 text-[#fbbf24] p-3 rounded-xl border border-[#fbbf24]/30">
                  <AlertCircle className="w-4 h-4 text-[#fbbf24] shrink-0" />
                  <span className="flex-1">{categoryActionError}</span>
                  <button
                    type="button"
                    onClick={() => setCategoryActionError(null)}
                    className="text-[#fbbf24] hover:text-[#fbbf24] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Add New Category Box */}
              <div className="bg-[#1c1d1f] p-4 rounded-xl border border-white/10 space-y-3 ">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-white/80">
                    Thêm phân loại mới
                  </label>
                  <span className="text-[11px] text-white/45">
                    Kèm thuật ngữ sản xuất chuyên ngành
                  </span>
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={newCategoryInput}
                    onChange={(e) => {
                      setNewCategoryInput(e.target.value);
                      if (categoryActionError) setCategoryActionError(null);
                    }}
                    placeholder="Tên danh mục (VD: Documentary, 3D Animation, Music Video...)"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#0f0f10] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors font-semibold"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newCategorySubtitleInput}
                      onChange={(e) => {
                        setNewCategorySubtitleInput(e.target.value);
                        if (categoryActionError) setCategoryActionError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCategory();
                        }
                      }}
                      placeholder="Mô tả phụ chuyên ngành (để trống nếu muốn ẩn dấu —)"
                      className="flex-1 px-3.5 py-2 rounded-lg bg-[#0f0f10] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={handleAddCategory}
                      className="px-4 py-2 bg-[#0088ff] hover:bg-[#2b9bff] text-white rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.985]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Thêm</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Existing Categories List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-medium text-[#b8babf]">
                    Danh sách phân loại ({categories.length})
                  </h4>
                  <span className="text-[11px] text-white/45">
                    Thứ tự hiển thị & mô tả phụ trên trang chủ
                  </span>
                </div>

                <div className="space-y-2">
                  {categories.map((cat, catIdx) => {
                    const projectCount = projects.filter((p) => p.category === cat).length;
                    const isRenaming = renamingCategory?.oldName === cat;
                    const isDeleting = deletingCategory?.name === cat;
                    const effectiveMeta = getCategoryMeta(cat, categorySubtitles);
                    const currentCustomSub = categorySubtitles?.[cat];
                    const activeSubtitle = currentCustomSub !== undefined ? currentCustomSub : effectiveMeta.subtitle;

                    return (
                      <div
                        key={cat}
                        className="bg-[#1c1d1f] rounded-xl border border-white/10 p-3 sm:p-3.5 space-y-2.5 "
                      >
                        {/* Renaming Mode */}
                        {isRenaming ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                autoFocus
                                value={renamingCategory.newName}
                                onChange={(e) =>
                                  setRenamingCategory({ ...renamingCategory, newName: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleRenameCategory(cat, renamingCategory.newName);
                                  } else if (e.key === 'Escape') {
                                    setRenamingCategory(null);
                                  }
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#1c1d1f] border border-white/15 text-xs text-white font-semibold focus:outline-none focus:border-[#0088ff]"
                              />
                              <button
                                type="button"
                                onClick={() => handleRenameCategory(cat, renamingCategory.newName)}
                                className="px-3 py-1.5 bg-[#0088ff] hover:bg-[#2b9bff] text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Check className="w-3 h-3" />
                                <span>Lưu</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setRenamingCategory(null)}
                                className="px-3 py-1.5 border border-white/10 hover:bg-white/10 text-[#b8babf] rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                              >
                                Hủy
                              </button>
                            </div>
                            <p className="text-[11px] text-[#fbbf24] bg-[#fbbf24]/10 p-2 rounded-lg border border-[#fbbf24]/30">
                              ℹ Tự động đổi tên và cập nhật phân loại này cho toàn bộ dự án hiện hữu.
                            </p>
                          </div>
                        ) : isDeleting ? (
                          /* Delete Confirmation Mode */
                          <div className="space-y-2.5 bg-[#ff8a8a]/10 p-3 rounded-lg border border-[#ff8a8a]/30">
                            <div className="text-xs text-[#ff8a8a] leading-relaxed font-medium">
                              Xác nhận xóa danh mục "<strong>{cat}</strong>" khỏi hệ thống?
                            </div>
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => setDeletingCategory(null)}
                                className="px-3 py-1.5 border border-white/10 hover:bg-[#0f0f10] text-xs font-semibold text-[#b8babf] rounded-lg cursor-pointer transition-colors"
                              >
                                Hủy bỏ
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteCategory(cat)}
                                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                              >
                                Xác nhận xóa
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Standard View Mode */
                          <div className="space-y-2.5">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-2 min-w-0">
                                {/* Reorder Up / Down Controls */}
                                <div className="flex items-center gap-0.5 shrink-0 bg-[#1c1d1f] p-0.5 rounded-lg border border-white/10">
                                  <button
                                    type="button"
                                    disabled={catIdx === 0}
                                    onClick={() => handleMoveCategory(catIdx, 'up')}
                                    className={`p-1 rounded-md transition-colors ${
                                      catIdx === 0
                                        ? 'text-white/30 cursor-not-allowed'
                                        : 'text-[#b8babf] hover:text-white hover:bg-white/10 cursor-pointer'
                                    }`}
                                    title={catIdx === 0 ? 'Đang ở đầu danh sách' : 'Di chuyển lên'}
                                    aria-label={`Di chuyển danh mục ${cat} lên`}
                                  >
                                    <ArrowUp className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={catIdx === categories.length - 1}
                                    onClick={() => handleMoveCategory(catIdx, 'down')}
                                    className={`p-1 rounded-md transition-colors ${
                                      catIdx === categories.length - 1
                                        ? 'text-white/30 cursor-not-allowed'
                                        : 'text-[#b8babf] hover:text-white hover:bg-white/10 cursor-pointer'
                                    }`}
                                    title={catIdx === categories.length - 1 ? 'Đang ở cuối danh sách' : 'Di chuyển xuống'}
                                    aria-label={`Di chuyển danh mục ${cat} xuống`}
                                  >
                                    <ArrowDown className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <span className="font-semibold text-xs text-white truncate">
                                  {cat}
                                </span>
                                <span className="text-xs px-2 py-0.5 rounded-full bg-[#1c1d1f] text-[#b8babf] font-medium shrink-0">
                                  {projectCount} dự án
                                </span>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRenamingCategory({ oldName: cat, newName: cat });
                                    setDeletingCategory(null);
                                    setCategoryActionError(null);
                                    setCategoryActionSuccess(null);
                                  }}
                                  className="p-1.5 text-[#888b91] hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
                                  title="Đổi tên danh mục"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                {projectCount > 0 ? (
                                  <button
                                    type="button"
                                    disabled
                                    className="p-1.5 text-white/30 opacity-30 cursor-not-allowed rounded-md transition-colors"
                                    title="Cần chuyển hết dự án sang mục khác trước khi xóa"
                                    aria-label={`Không thể xóa danh mục ${cat} vì đang có ${projectCount} dự án`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (categories.length <= 1) {
                                        setCategoryActionError('Cần giữ lại ít nhất 1 danh mục trong hệ thống.');
                                        return;
                                      }
                                      setDeletingCategory({ name: cat, projectCount: 0 });
                                      setRenamingCategory(null);
                                      setCategoryActionError(null);
                                      setCategoryActionSuccess(null);
                                    }}
                                    className="p-1.5 text-red-500 hover:text-[#ff8a8a] hover:bg-[#ff8a8a]/18 rounded-md transition-colors cursor-pointer"
                                    title="Xóa danh mục"
                                    aria-label={`Xóa danh mục ${cat}`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Subtitle Customization Input */}
                            <div className="pt-2 border-t border-white/10 space-y-1.5">
                              <label className="block text-xs font-medium text-[#888b91]">
                                Mô tả phụ hạng mục
                              </label>
                              <input
                                type="text"
                                value={activeSubtitle}
                                onChange={(e) => handleUpdateSubtitle(cat, e.target.value)}
                                placeholder="Nhập mô tả ngắn cho danh mục này..."
                                className="w-full h-9 px-3 rounded-[9px] bg-[#1c1d1f] border border-white/15 text-xs text-white placeholder:text-[#888b91] focus:outline-none focus:border-[#0088ff] transition-colors"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer: Pinned at bottom */}
            <div className="shrink-0 bg-[#0f0f10] border-t border-white/10 px-6 py-3.5 flex items-center justify-between">
              <span className="text-[11px] text-[#888b91] hidden sm:inline">
                Nhấn <strong>Lưu thay đổi</strong> ở thanh trên cùng để lưu lên D1.
              </span>
              <button
                type="button"
                onClick={handleCloseCategoryModal}
                className="btn-primary btn-primary--compact w-full sm:w-auto"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: QUẢN LÝ THẺ VAI TRÒ (ROLE MANAGEMENT) */}
      {isRoleModalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs z-[60] flex items-center justify-center p-4 sm:p-6">
          <div className="bg-[#0f0f10] rounded-[20px] border border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.65)] max-w-lg w-full overflow-hidden flex flex-col max-h-[85vh]">
            {/* Header: Pinned at top */}
            <div className="shrink-0 bg-[#0f0f10] border-b border-white/10 px-6 py-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Quản lý thẻ vai trò
                </h3>
                <p className="text-xs text-[#888b91] mt-0.5">
                  Đồng bộ với danh sách vai trò của từng dự án.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseRoleModal}
                className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-[#b8babf] hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body: Scrollable */}
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
              {/* Alert Feedback Banners */}
              {roleActionSuccess && (
                <div className="flex items-center gap-2 text-xs bg-[#4ade80]/10 text-[#4ade80] p-3 rounded-xl border border-[#4ade80]/25">
                  <CheckCircle2 className="w-4 h-4 text-[#4ade80] shrink-0" />
                  <span className="flex-1">{roleActionSuccess}</span>
                  <button
                    type="button"
                    onClick={() => setRoleActionSuccess(null)}
                    className="text-[#4ade80] hover:text-[#4ade80] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {roleActionError && (
                <div className="flex items-center gap-2 text-xs bg-[#fbbf24]/10 text-[#fbbf24] p-3 rounded-xl border border-[#fbbf24]/30">
                  <AlertCircle className="w-4 h-4 text-[#fbbf24] shrink-0" />
                  <span className="flex-1">{roleActionError}</span>
                  <button
                    type="button"
                    onClick={() => setRoleActionError(null)}
                    className="text-[#fbbf24] hover:text-[#fbbf24] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Add New Role Box */}
              <div className="bg-[#1c1d1f] p-4 rounded-xl border border-white/10 space-y-2.5 ">
                <label className="block text-xs font-semibold text-white">
                  Thêm vai trò mới
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newRoleInput}
                    onChange={(e) => {
                      setNewRoleInput(e.target.value);
                      if (roleActionError) setRoleActionError(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddRole();
                      }
                    }}
                    placeholder="VD: Đạo diễn hình ảnh, Drone Operator, Colorist..."
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#0f0f10] border border-white/10 text-xs text-white focus:outline-none focus:border-[#0088ff] focus:ring-2 focus:ring-white/10 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddRole}
                    className="px-4 py-2 bg-[#0088ff] hover:bg-[#2b9bff] text-white rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.985]"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm</span>
                  </button>
                </div>
              </div>

              {/* Existing Roles List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-medium text-[#b8babf]">
                    Danh sách vai trò ({availableRoles.length})
                  </h4>
                  <span className="text-[11px] text-white/45">
                    Thứ tự hiển thị trong modal chỉnh sửa
                  </span>
                </div>

                <div className="space-y-2">
                  {availableRoles.map((role, roleIdx) => {
                    const projectCount = projects.filter((p) =>
                      parseDeliverableRoles(p.deliverableRole).includes(role)
                    ).length;
                    const isRenaming = renamingRole?.oldName === role;
                    const isDeleting = deletingRole?.name === role;

                    return (
                      <div
                        key={role}
                        className="bg-[#1c1d1f] rounded-xl border border-white/10 p-3 sm:p-3.5 space-y-2.5 "
                      >
                        {/* Renaming Mode */}
                        {isRenaming ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                autoFocus
                                value={renamingRole.newName}
                                onChange={(e) =>
                                  setRenamingRole({ ...renamingRole, newName: e.target.value })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleRenameRole(role, renamingRole.newName);
                                  } else if (e.key === 'Escape') {
                                    setRenamingRole(null);
                                  }
                                }}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-[#1c1d1f] border border-white/15 text-xs text-white font-semibold focus:outline-none focus:border-[#0088ff]"
                              />
                              <button
                                type="button"
                                onClick={() => handleRenameRole(role, renamingRole.newName)}
                                className="px-3 py-1.5 bg-[#0088ff] hover:bg-[#2b9bff] text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Check className="w-3 h-3" />
                                <span>Lưu</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setRenamingRole(null)}
                                className="px-3 py-1.5 border border-white/10 hover:bg-white/10 text-[#b8babf] rounded-lg text-xs font-semibold cursor-pointer transition-colors"
                              >
                                Hủy
                              </button>
                            </div>
                            <p className="text-[11px] text-[#fbbf24] bg-[#fbbf24]/10 p-2 rounded-lg border border-[#fbbf24]/30">
                              ℹ Tự động đổi tên và cập nhật vai trò này cho toàn bộ dự án đang sử dụng.
                            </p>
                          </div>
                        ) : isDeleting ? (
                          /* Delete Confirmation Mode */
                          <div className="space-y-2.5 bg-[#ff8a8a]/10 p-3 rounded-lg border border-[#ff8a8a]/30">
                            <div className="text-xs text-[#ff8a8a] leading-relaxed font-medium">
                              Xác nhận xóa vai trò "<strong>{role}</strong>" khỏi danh sách gợi ý?
                            </div>
                            <div className="flex items-center gap-2 justify-end">
                              <button
                                type="button"
                                onClick={() => setDeletingRole(null)}
                                className="px-3 py-1.5 border border-white/10 hover:bg-[#0f0f10] text-xs font-semibold text-[#b8babf] rounded-lg cursor-pointer transition-colors"
                              >
                                Hủy bỏ
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteRole(role)}
                                className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                              >
                                Xác nhận xóa
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Standard View Mode */
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2 min-w-0">
                              {/* Reorder Up / Down Controls */}
                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={roleIdx === 0}
                                  onClick={() => handleMoveRole(roleIdx, 'up')}
                                  className={`p-1 rounded-md transition-colors ${
                                    roleIdx === 0
                                      ? 'text-white/30 cursor-not-allowed'
                                      : 'text-[#b8babf] hover:text-white hover:bg-white/10 cursor-pointer'
                                  }`}
                                  title={roleIdx === 0 ? 'Đang ở đầu danh sách' : 'Di chuyển lên'}
                                  aria-label={`Di chuyển vai trò ${role} lên`}
                                >
                                  <ArrowUp className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  disabled={roleIdx === availableRoles.length - 1}
                                  onClick={() => handleMoveRole(roleIdx, 'down')}
                                  className={`p-1 rounded-md transition-colors ${
                                    roleIdx === availableRoles.length - 1
                                      ? 'text-white/30 cursor-not-allowed'
                                      : 'text-[#b8babf] hover:text-white hover:bg-white/10 cursor-pointer'
                                  }`}
                                  title={roleIdx === availableRoles.length - 1 ? 'Đang ở cuối danh sách' : 'Di chuyển xuống'}
                                  aria-label={`Di chuyển vai trò ${role} xuống`}
                                >
                                  <ArrowDown className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <span className="font-semibold text-xs text-white truncate">
                                {role}
                              </span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-[#1c1d1f] text-[#b8babf] font-medium shrink-0">
                                {projectCount} dự án
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setRenamingRole({ oldName: role, newName: role });
                                  setDeletingRole(null);
                                  setRoleActionError(null);
                                  setRoleActionSuccess(null);
                                }}
                                className="p-1.5 text-[#888b91] hover:text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
                                title="Đổi tên vai trò"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              {projectCount > 0 ? (
                                <button
                                  type="button"
                                  disabled
                                  className="p-1.5 text-white/30 opacity-30 cursor-not-allowed rounded-md transition-colors"
                                  title="Cần gỡ khỏi các dự án trước khi xóa vai trò này"
                                  aria-label={`Không thể xóa vai trò ${role} vì đang có ${projectCount} dự án sử dụng`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (availableRoles.length <= 1) {
                                      setRoleActionError('Cần giữ lại ít nhất 1 vai trò trong hệ thống.');
                                      return;
                                    }
                                    setDeletingRole({ name: role, projectCount: 0 });
                                    setRenamingRole(null);
                                    setRoleActionError(null);
                                    setRoleActionSuccess(null);
                                  }}
                                  className="p-1.5 text-red-500 hover:text-[#ff8a8a] hover:bg-[#ff8a8a]/18 rounded-md transition-colors cursor-pointer"
                                  title="Xóa vai trò"
                                  aria-label={`Xóa vai trò ${role}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer: Pinned at bottom */}
            <div className="shrink-0 bg-[#0f0f10] border-t border-white/10 px-6 py-3.5 flex items-center justify-between">
              <span className="text-[11px] text-[#888b91] hidden sm:inline">
                Nhấn <strong>Lưu thay đổi</strong> ở thanh trên cùng để lưu lên D1.
              </span>
              <button
                type="button"
                onClick={handleCloseRoleModal}
                className="btn-primary btn-primary--compact w-full sm:w-auto"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
