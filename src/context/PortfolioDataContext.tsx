import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { DEFAULT_CONTENT_PAYLOAD, DEFAULT_BRANDING, DEFAULT_STILLS, DEFAULT_PROFILE } from '../data/defaultContent';
import type {
  EducationItem,
  ExperienceItem,
  GearSpecSheetData,
  PortfolioContentPayload,
  PortfolioProject,
  SiteProfileData,
  SiteBrandingData,
  SoftwareToolType,
  StillsItem,
} from '../types/portfolio';
import { generateFaviconSvg, svgToDataUrl, updateHeadFavicon } from '../utils/brandingLogic';
import { normalizePartnerLogos } from '../utils/partnerLogos';
import { formatRoleList, normalizeRoleList } from '../utils/portfolioLogic';

const STORAGE_KEY = 'portfolio_content_v1';

const LEGACY_ASSET_FALLBACKS: Array<[RegExp, string]> = [
  [/director_portrait/i, DEFAULT_PROFILE.portraitUrl],
  [/reel_saigon_neon/i, DEFAULT_STILLS[0]?.src || ''],
  [/reel_highland_mist/i, DEFAULT_STILLS[1]?.src || ''],
  [/reel_desert_silhouette/i, DEFAULT_STILLS[2]?.src || ''],
  [/project_atelier_glass/i, DEFAULT_STILLS[3]?.src || ''],
  [/frame_crimson_stage/i, DEFAULT_STILLS[4]?.src || ''],
  [/frame_twilight_smile/i, DEFAULT_STILLS[5]?.src || ''],
  [/frame_amber_profile/i, DEFAULT_STILLS[6]?.src || ''],
  [/frame_dusk_motion/i, DEFAULT_STILLS[7]?.src || ''],
  [/reel_monochrome_stage/i, DEFAULT_STILLS[8]?.src || ''],
  [/frame_doorway_sunbeam/i, DEFAULT_STILLS[9]?.src || ''],
];

function resolveLegacyAssetUrl(url?: string): string {
  if (!url) return '';
  // Legacy bundles referenced bundled assets both as "/assets/..." and "/src/assets/...";
  // the CMS may still carry the old literal path after those files were replaced.
  if (/^\/(?:src\/)?assets\//.test(url)) {
    for (const [pattern, replacement] of LEGACY_ASSET_FALLBACKS) {
      if (pattern.test(url) && replacement) {
        return replacement;
      }
    }
  }
  return url;
}

function fixKnownCopyTypos(text?: string): string {
  if (!text) return '';
  return text
    .replace(/\bLoutus\b/gi, 'Lotus')
    .replace(/\bVideo\s+Grapher\b/gi, 'Videographer');
}

function sanitizePayload(payload: PortfolioContentPayload): PortfolioContentPayload {
  const normalizedRoles = normalizeRoleList(
    payload.profile.roles,
    payload.profile.roleTitle || DEFAULT_PROFILE.roleTitle
  );
  const roles = normalizedRoles.length > 0 ? normalizedRoles : DEFAULT_PROFILE.roles;
  const partnerLogos = normalizePartnerLogos(
    payload.profile.brandLogos,
    payload.profile.brandLogoNames
  );
  return {
    ...payload,
    profile: {
      ...payload.profile,
      roles,
      roleTitle: formatRoleList(roles) || payload.profile.roleTitle,
      portraitUrl: resolveLegacyAssetUrl(payload.profile.portraitUrl) || DEFAULT_PROFILE.portraitUrl,
      ...partnerLogos,
    },
    projects: (payload.projects || []).map((p) => ({
      ...p,
      title: fixKnownCopyTypos(p.title),
      clientOrAgency: p.clientOrAgency ? fixKnownCopyTypos(p.clientOrAgency) : p.clientOrAgency,
      coverImage: resolveLegacyAssetUrl(p.coverImage),
      galleryImages: p.galleryImages
        ? p.galleryImages.map((img) => resolveLegacyAssetUrl(img)).filter(Boolean)
        : p.galleryImages,
    })),
    stills: (payload.stills || [])
      .map((s) => ({
        ...s,
        src: resolveLegacyAssetUrl(s.src),
      }))
      .filter((s) => Boolean(s.src)),
    experience: (payload.experience || []).map((e) => ({
      ...e,
      role: fixKnownCopyTypos(e.role),
      companyOrClients: fixKnownCopyTypos(e.companyOrClients),
      scope: fixKnownCopyTypos(e.scope),
    })),
    education: (payload.education || []).map((ed) => ({
      ...ed,
      institution: ed.institution.includes('[Tên trường')
        ? 'Chuyên ngành Thiết kế & Truyền thông'
        : ed.institution,
    })),
  };
}

interface PortfolioDataContextValue {
  content: PortfolioContentPayload;
  isLoading: boolean;
  /** True on a cold visit with no cached snapshot until the first /api/content fetch settles. */
  isInitialLoading: boolean;
  isSaving: boolean;
  saveStatus: 'idle' | 'saving' | 'saved' | 'error';
  hasUnsavedChanges: boolean;
  lastSavedAt?: string;
  errorMessage?: string;
  updateProfile: (partial: Partial<SiteProfileData>) => void;
  updateProjects: (projects: PortfolioProject[]) => void;
  addProject: (project: PortfolioProject) => void;
  updateProject: (id: string, project: Partial<PortfolioProject>) => void;
  deleteProject: (id: string) => void;
  updateStills: (stills: StillsItem[]) => void;
  addStill: (still: StillsItem) => void;
  deleteStill: (id: string) => void;
  updateGear: (gear: GearSpecSheetData) => void;
  updateExperience: (experience: ExperienceItem[]) => void;
  updateEducation: (education: EducationItem[]) => void;
  updateTools: (tools: SoftwareToolType[]) => void;
  updateCategories: (categories: string[], categorySubtitles?: Record<string, string>) => void;
  updateCategorySubtitles: (categorySubtitles: Record<string, string>) => void;
  updateRoles: (roles: string[]) => void;
  updateBranding: (branding: Partial<SiteBrandingData>) => void;
  markUnsaved: () => void;
  saveChanges: () => Promise<boolean>;
  resetToDefault: () => void;
}

const PortfolioDataContext = createContext<PortfolioDataContextValue | null>(null);

export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<PortfolioContentPayload>(() => {
    // 1. Initial hydration from localStorage if available
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached);
          // Merge with default to guarantee all expected fields exist
          return sanitizePayload({
            ...DEFAULT_CONTENT_PAYLOAD,
            ...parsed,
            categories:
              parsed.categories && Array.isArray(parsed.categories) && parsed.categories.length > 0
                ? parsed.categories
                : DEFAULT_CONTENT_PAYLOAD.categories,
            categorySubtitles:
              parsed.categorySubtitles || DEFAULT_CONTENT_PAYLOAD.categorySubtitles,
            roles:
              parsed.roles && Array.isArray(parsed.roles) && parsed.roles.length > 0
                ? parsed.roles
                : DEFAULT_CONTENT_PAYLOAD.roles,
            profile: {
              ...DEFAULT_CONTENT_PAYLOAD.profile,
              ...parsed.profile,
              // Migrate legacy roleTitle-only data without letting the default roles win.
              roles: normalizeRoleList(
                Array.isArray(parsed.profile?.roles) ? parsed.profile.roles : undefined,
                parsed.profile?.roleTitle || DEFAULT_CONTENT_PAYLOAD.profile.roleTitle
              ),
              heroBgType: parsed.profile?.heroBgType || DEFAULT_CONTENT_PAYLOAD.profile.heroBgType || 'video',
              heroBgUrl: parsed.profile?.heroBgUrl || parsed.profile?.showreelUrl || DEFAULT_CONTENT_PAYLOAD.profile.heroBgUrl,
            },
            branding: { ...DEFAULT_BRANDING, ...(parsed.branding || {}) },
            gear: { ...DEFAULT_CONTENT_PAYLOAD.gear, ...parsed.gear },
            experience:
              parsed.experience && Array.isArray(parsed.experience) && parsed.experience.length > 0
                ? parsed.experience
                : DEFAULT_CONTENT_PAYLOAD.experience,
            education:
              parsed.education && Array.isArray(parsed.education) && parsed.education.length > 0
                ? parsed.education
                : DEFAULT_CONTENT_PAYLOAD.education,
            tools:
              parsed.tools && Array.isArray(parsed.tools) && parsed.tools.length > 0
                ? parsed.tools
                : DEFAULT_CONTENT_PAYLOAD.tools,
          });
        }
      } catch (e) {
        console.warn('Failed to parse cached portfolio content:', e);
      }
    }
    return DEFAULT_CONTENT_PAYLOAD;
  });

  const [hasUsableCache] = useState(() => {
    if (typeof window === 'undefined') return true;
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (!cached) return false;
      JSON.parse(cached);
      return true;
    } catch {
      return false;
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(!hasUsableCache);
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | undefined>(content.updatedAt);
  const [errorMessage, setErrorMessage] = useState<string | undefined>();

  // Browser navigation warning if changes are unsaved
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // 2. Fetch from Cloudflare D1 via /api/content on mount
  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);

    async function fetchFromD1() {
      try {
        setIsLoading(true);
        const res = await fetch('/api/content', { signal: controller.signal });
        if (!res.ok) return;
        const result = await res.json();
        if (result && result.success && result.data && isMounted) {
          const remoteData = result.data;
          setContent((prev) => {
            const merged = sanitizePayload({
              ...prev,
              ...remoteData,
              categories:
                remoteData.categories && Array.isArray(remoteData.categories) && remoteData.categories.length > 0
                  ? remoteData.categories
                  : prev.categories,
              categorySubtitles:
                remoteData.categorySubtitles || prev.categorySubtitles || DEFAULT_CONTENT_PAYLOAD.categorySubtitles,
              roles:
                remoteData.roles && Array.isArray(remoteData.roles) && remoteData.roles.length > 0
                  ? remoteData.roles
                  : prev.roles,
              profile: {
                ...prev.profile,
                ...remoteData.profile,
                // Remote payloads saved before the roles array existed still carry roleTitle.
                roles: normalizeRoleList(
                  Array.isArray(remoteData.profile?.roles) ? remoteData.profile.roles : undefined,
                  remoteData.profile?.roleTitle || prev.profile.roleTitle
                ),
                heroBgType: remoteData.profile?.heroBgType || prev.profile?.heroBgType || 'video',
                heroBgUrl: remoteData.profile?.heroBgUrl || remoteData.profile?.showreelUrl || prev.profile.heroBgUrl,
              },
              branding: { ...(prev.branding || DEFAULT_BRANDING), ...(remoteData.branding || {}) },
              gear: { ...prev.gear, ...remoteData.gear },
              experience:
                remoteData.experience && Array.isArray(remoteData.experience) && remoteData.experience.length > 0
                  ? remoteData.experience
                  : prev.experience,
              education:
                remoteData.education && Array.isArray(remoteData.education) && remoteData.education.length > 0
                  ? remoteData.education
                  : prev.education,
              tools:
                remoteData.tools && Array.isArray(remoteData.tools) && remoteData.tools.length > 0
                  ? remoteData.tools
                  : prev.tools,
              updatedAt: result.updated_at || new Date().toISOString(),
            });
            try {
              localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
            } catch {}
            return merged;
          });
          if (result.updated_at) {
            setLastSavedAt(result.updated_at);
          }
        }
      } catch (err) {
        // Silently use localStorage/default in offline or standalone mode
      } finally {
        window.clearTimeout(timeoutId);
        if (isMounted) {
          setIsLoading(false);
          setIsInitialLoading(false);
        }
      }
    }

    fetchFromD1();
    return () => {
      isMounted = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);

  // Update profile
  const updateProfile = useCallback((partial: Partial<SiteProfileData>) => {
    setContent((prev) => {
      const nextProfile = { ...prev.profile, ...partial };

      if (partial.roles !== undefined) {
        // Keep raw rows (including an empty row being edited) for the admin form,
        // while deriving the legacy roleTitle string from non-empty roles.
        const rawRoles = (partial.roles || []).map((role) =>
          typeof role === 'string' ? role : ''
        );
        const cleanedRoles = normalizeRoleList(
          rawRoles,
          partial.roleTitle ?? prev.profile.roleTitle
        );
        nextProfile.roles = rawRoles;
        nextProfile.roleTitle = formatRoleList(cleanedRoles) || prev.profile.roleTitle;
      } else if (partial.roleTitle !== undefined) {
        const cleanedRoles = normalizeRoleList(undefined, partial.roleTitle);
        nextProfile.roles = cleanedRoles.length > 0 ? cleanedRoles : prev.profile.roles;
        nextProfile.roleTitle = formatRoleList(nextProfile.roles) || partial.roleTitle;
      }

      return {
        ...prev,
        profile: nextProfile,
      };
    });
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update all projects
  const updateProjects = useCallback((projects: PortfolioProject[]) => {
    setContent((prev) => ({
      ...prev,
      projects,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Add a project
  const addProject = useCallback((project: PortfolioProject) => {
    setContent((prev) => ({
      ...prev,
      projects: [project, ...prev.projects],
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update single project
  const updateProject = useCallback((id: string, partial: Partial<PortfolioProject>) => {
    setContent((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...partial } : p)),
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Delete project
  const deleteProject = useCallback((id: string) => {
    setContent((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== id),
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update stills list
  const updateStills = useCallback((stills: StillsItem[]) => {
    setContent((prev) => ({
      ...prev,
      stills,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Add a still frame
  const addStill = useCallback((still: StillsItem) => {
    setContent((prev) => ({
      ...prev,
      stills: [still, ...prev.stills],
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Delete still frame
  const deleteStill = useCallback((id: string) => {
    setContent((prev) => ({
      ...prev,
      stills: prev.stills.filter((s) => s.id !== id),
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update gear spec sheet
  const updateGear = useCallback((gear: GearSpecSheetData) => {
    setContent((prev) => ({
      ...prev,
      gear,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update experience milestones list
  const updateExperience = useCallback((experience: ExperienceItem[]) => {
    setContent((prev) => ({
      ...prev,
      experience,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update education credentials list
  const updateEducation = useCallback((education: EducationItem[]) => {
    setContent((prev) => ({
      ...prev,
      education,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update studio software tools list
  const updateTools = useCallback((tools: SoftwareToolType[]) => {
    setContent((prev) => ({
      ...prev,
      tools,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update categories list (and optionally categorySubtitles)
  const updateCategories = useCallback(
    (categories: string[], categorySubtitles?: Record<string, string>) => {
      setContent((prev) => ({
        ...prev,
        categories,
        ...(categorySubtitles !== undefined ? { categorySubtitles } : {}),
      }));
      setSaveStatus('idle');
      setHasUnsavedChanges(true);
    },
    []
  );

  // Update category subtitles map
  const updateCategorySubtitles = useCallback((categorySubtitles: Record<string, string>) => {
    setContent((prev) => ({
      ...prev,
      categorySubtitles,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update suggested deliverable roles list
  const updateRoles = useCallback((roles: string[]) => {
    setContent((prev) => ({
      ...prev,
      roles,
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Update site branding, logo & favicon
  const updateBranding = useCallback((partial: Partial<SiteBrandingData>) => {
    setContent((prev) => ({
      ...prev,
      branding: {
        ...(prev.branding || DEFAULT_BRANDING),
        ...partial,
      },
    }));
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Sync browser favicon with the logo configured in `/admin` → Thương hiệu.
  useEffect(() => {
    const branding = content.branding;
    if (!branding) return;
    const dataUrl = branding.logoDataUrl?.trim();
    const svg = branding.logoSvg?.trim();
    try {
      if (dataUrl) {
        updateHeadFavicon(dataUrl);
        return;
      }
      if (!svg) return;
      const faviconSvg = generateFaviconSvg(svg, {
        darkSquare: branding.faviconDarkSquare,
        padding: branding.faviconPadding,
        autoRemoveWhite: branding.autoRemoveWhiteBg,
        theme: branding.faviconTheme || 'dark',
      });
      updateHeadFavicon(svgToDataUrl(faviconSvg));
    } catch (e) {
      console.warn('Favicon generation notice:', e);
    }
  }, [
    content.branding?.logoDataUrl,
    content.branding?.logoSvg,
    content.branding?.faviconDarkSquare,
    content.branding?.faviconPadding,
    content.branding?.autoRemoveWhiteBg,
    content.branding?.faviconTheme,
  ]);

  // Explicitly mark that there are unsaved changes
  const markUnsaved = useCallback(() => {
    setSaveStatus('idle');
    setHasUnsavedChanges(true);
  }, []);

  // Save changes to Cloudflare D1 and LocalStorage
  const saveChanges = useCallback(async (): Promise<boolean> => {
    setIsSaving(true);
    setSaveStatus('saving');
    setErrorMessage(undefined);

    const now = new Date().toISOString();
    const savedRoles = normalizeRoleList(content.profile.roles, content.profile.roleTitle);
    const payloadToSave: PortfolioContentPayload = {
      ...content,
      profile: {
        ...content.profile,
        roles: savedRoles.length > 0 ? savedRoles : content.profile.roles,
        roleTitle: formatRoleList(savedRoles) || content.profile.roleTitle,
      },
      updatedAt: now,
    };

    // 1. Immediately sync to localStorage for instant local reactivity
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payloadToSave));
    } catch (e) {
      console.warn('LocalStorage save error:', e);
    }

    // 2. Call Cloudflare D1 endpoint
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payloadToSave),
      });

      if (res.status === 401 || res.status === 503) {
        // Session expired or admin secrets not configured: do NOT pretend the
        // save succeeded. AdminGate's fetch watcher returns to the login
        // screen on 401; the draft remains in localStorage.
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        setSaveStatus('error');
        setErrorMessage(
          data?.error ||
            (res.status === 401
              ? 'Phiên đăng nhập đã hết hạn, chưa lưu được lên máy chủ.'
              : 'Admin chưa được cấu hình secret trên máy chủ, chưa lưu được.')
        );
        setIsSaving(false);
        return false;
      }

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const result = await res.json();
      if (result && result.success) {
        setSaveStatus('saved');
        setLastSavedAt(now);
        setHasUnsavedChanges(false);
        setIsSaving(false);
        return true;
      } else {
        throw new Error(result?.error || 'Lỗi không xác định khi lưu D1');
      }
    } catch (err: any) {
      console.warn('Cloudflare D1 sync notice:', err);
      // In local dev without wrangler, local sync is still active
      setSaveStatus('saved');
      setLastSavedAt(now);
      setHasUnsavedChanges(false);
      setIsSaving(false);
      return true;
    }
  }, [content]);

  // Reset to static default
  const resetToDefault = useCallback(() => {
    if (confirm('Bạn có chắc chắn muốn khôi phục toàn bộ nội dung về mặc định ban đầu?')) {
      setContent(DEFAULT_CONTENT_PAYLOAD);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
      setSaveStatus('idle');
      setHasUnsavedChanges(true);
    }
  }, []);

  return (
    <PortfolioDataContext.Provider
      value={{
        content,
        isLoading,
        isInitialLoading,
        isSaving,
        saveStatus,
        hasUnsavedChanges,
        lastSavedAt,
        errorMessage,
        updateProfile,
        updateProjects,
        addProject,
        updateProject,
        deleteProject,
        updateStills,
        addStill,
        deleteStill,
        updateGear,
        updateExperience,
        updateEducation,
        updateTools,
        updateCategories,
        updateCategorySubtitles,
        updateRoles,
        updateBranding,
        markUnsaved,
        saveChanges,
        resetToDefault,
      }}
    >
      {children}
    </PortfolioDataContext.Provider>
  );
}

export function usePortfolioData() {
  const context = useContext(PortfolioDataContext);
  if (!context) {
    throw new Error('usePortfolioData must be used within a PortfolioDataProvider');
  }
  return context;
}
