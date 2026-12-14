import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  ShieldCheck,
  RefreshCw,
  Sliders,
  FolderKanban,
  Images,
  Sparkles,
} from 'lucide-react';
import dincoLogo from '../../assets/images/dinco-logo.png';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { GeneralInfoTab } from './GeneralInfoTab';
import { ProjectsTab } from './ProjectsTab';
import { StillsAndGearTab } from './StillsAndGearTab';
import { BrandingTab } from './BrandingTab';

interface AdminDashboardProps {
  onNavigateHome: () => void;
}

type TabType = 'general' | 'projects' | 'stills-gear' | 'branding';

export function AdminDashboard({ onNavigateHome }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [showToast, setShowToast] = useState(false);

  const {
    content,
    isSaving,
    hasUnsavedChanges,
    lastSavedAt,
    updateProfile,
    updateProjects,
    addProject,
    updateProject,
    deleteProject,
    addStill,
    deleteStill,
    updateStills,
    updateGear,
    updateTools,
    updateExperience,
    updateEducation,
    updateCategories,
    updateCategorySubtitles,
    updateRoles,
    updateBranding,
    markUnsaved,
    saveChanges,
    resetToDefault,
  } = usePortfolioData();

  const handleSave = async () => {
    const success = await saveChanges();
    if (success) {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 4000);
    }
  };

  // Prevent browser from opening files dropped outside designated dropzones
  useEffect(() => {
    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };
    const handleDrop = (e: DragEvent) => {
      e.preventDefault();
    };
    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop);
    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', handleDrop);
    };
  }, []);

  const navTabs: Array<{
    id: TabType;
    label: string;
    shortLabel: string;
    icon: typeof Sliders;
    badge?: number;
  }> = [
    { id: 'general', label: 'Thông tin chung', shortLabel: 'Thông tin', icon: Sliders },
    {
      id: 'projects',
      label: 'Dự án',
      shortLabel: 'Dự án',
      icon: FolderKanban,
      badge: content.projects.length,
    },
    {
      id: 'stills-gear',
      label: 'Stills & Thiết bị',
      shortLabel: 'Stills',
      icon: Images,
      badge: content.stills.length,
    },
    { id: 'branding', label: 'Thương hiệu', shortLabel: 'Logo', icon: Sparkles },
  ];

  return (
    <div className="dinco-admin min-h-screen bg-[var(--bg-paper)] text-[var(--ink-navy)] font-sans antialiased selection:bg-[var(--accent-cobalt)] selection:text-[var(--bg-sticker)] pb-24">
      {/* 1. Single Unified 64px Sticky Top Header (Operate Mode × Dinco Tokens) */}
      <header className="sticky top-0 z-40 bg-[var(--bg-paper)]/95 backdrop-blur-md border-b border-[var(--border-grid)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Left: Back to Public Portfolio + Dinco Brand Mark */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 px-3 min-h-[40px] rounded-[var(--radius-tag)] bg-[var(--bg-sticker)] border border-[var(--border-grid)] text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-navy)] hover:border-[var(--border-ink)]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Trang chủ</span>
            </button>

            <div className="hidden sm:flex items-center gap-2 border-l border-[var(--border-grid)] pl-3">
              <img
                src={dincoLogo}
                alt="dinco"
                className="w-7 h-7 object-contain shrink-0"
              />
              <span className="font-display font-bold text-base text-[var(--ink-navy)] tracking-tight">
                dinco
              </span>
              <span className="dinco-meta px-2 py-0.5 rounded-[var(--radius-tag)] bg-[var(--accent-washi)] text-[var(--accent-cobalt)]">
                CMS
              </span>
            </div>
          </div>

          {/* Center: 4 Compact Tab Pills (Desktop >= 1024px) */}
          <nav
            aria-label="Điều hướng quản trị"
            className="hidden lg:inline-flex items-center gap-1 p-1 rounded-[var(--radius-pill)] bg-[var(--bg-paper-sunken)] border border-[var(--border-grid)]"
          >
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 min-h-[36px] rounded-[var(--radius-pill)] text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] shadow-xs'
                      : 'text-[var(--ink-muted)] hover:text-[var(--ink-navy)] hover:bg-[var(--bg-sticker)]/70'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.label}</span>
                  {typeof tab.badge === 'number' && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums font-bold ${
                        isActive
                          ? 'bg-white/20 text-[var(--bg-sticker)]'
                          : 'bg-[var(--bg-sticker)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right: Unsaved Indicator + Reset + Primary Save */}
          <div className="flex items-center gap-2 shrink-0">
            {hasUnsavedChanges && (
              <div
                title="Bạn có thay đổi chưa lưu lên Cloudflare D1"
                className="inline-flex items-center gap-1.5 px-2.5 min-h-[36px] rounded-[var(--radius-pill)] bg-amber-50 border border-amber-300 text-xs font-bold text-amber-900 whitespace-nowrap"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                </span>
                <span className="hidden xl:inline">Chưa lưu</span>
              </div>
            )}

            <button
              type="button"
              onClick={resetToDefault}
              title="Khôi phục nội dung về mặc định ban đầu"
              aria-label="Khôi phục mặc định"
              className="inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-[var(--radius-tag)] bg-[var(--bg-sticker)] border border-[var(--border-grid)] text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink-navy)] hover:border-[var(--border-ink)]/40 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="hidden xl:inline">Mặc định</span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={handleSave}
              className={`inline-flex items-center gap-1.5 px-4 min-h-[40px] rounded-[var(--radius-pill)] text-xs font-bold text-[var(--bg-sticker)] transition-all cursor-pointer whitespace-nowrap ${
                isSaving
                  ? 'bg-[var(--ink-muted)] cursor-wait'
                  : 'bg-[var(--accent-cobalt)] hover:bg-[var(--accent-cobalt-deep)] shadow-xs'
              }`}
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet (<1024px) Horizontal Scroll Tab Strip */}
        <div className="lg:hidden border-t border-[var(--border-grid)] bg-[var(--bg-paper-sunken)]/70 px-4 py-2">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar items-center gap-2">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 min-h-[40px] rounded-[var(--radius-pill)] text-xs font-bold transition-colors whitespace-nowrap cursor-pointer border ${
                    isActive
                      ? 'bg-[var(--accent-cobalt)] text-[var(--bg-sticker)] border-[var(--accent-cobalt)]'
                      : 'bg-[var(--bg-sticker)] text-[var(--ink-muted)] border-[var(--border-grid)] hover:text-[var(--ink-navy)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tab.shortLabel}</span>
                  {typeof tab.badge === 'number' && (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums font-bold ${
                        isActive
                          ? 'bg-white/20 text-[var(--bg-sticker)]'
                          : 'bg-[var(--bg-paper-sunken)] text-[var(--ink-muted)]'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* 2. Success Toast Alert Notification */}
      {showToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-[var(--radius-sticker)] bg-[var(--ink-navy)] text-[var(--bg-sticker)] text-xs sm:text-sm font-medium shadow-2xl border border-white/15">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <div>
            <p className="font-bold">Đã lưu thành công vào Cloudflare D1!</p>
            <p className="text-white/75 text-xs">
              Dữ liệu và hình ảnh đã được đồng bộ trực tiếp lên trang chủ.
            </p>
          </div>
        </div>
      )}

      {/* 3. Compact Workspace Status Strip (non-sticky so full viewport belongs to content) */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-grid)]">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink-navy)] tracking-tight">
            Quản trị Portfolio
          </h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[var(--radius-pill)] bg-[var(--bg-sticker)] border border-[var(--border-grid)] dinco-meta text-[var(--ink-muted)]">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Cloudflare D1 &amp; R2</span>
          </span>
        </div>

        {lastSavedAt && (
          <span className="dinco-meta text-[var(--ink-muted)]">
            Lưu gần nhất: {new Date(lastSavedAt).toLocaleTimeString('vi-VN')}
          </span>
        )}
      </div>

      {/* 4. Main Active Tab Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-5">
        {activeTab === 'general' && (
          <GeneralInfoTab
            profile={content.profile}
            onChange={updateProfile}
          />
        )}

        {activeTab === 'projects' && (
          <div className="pt-2">
            <ProjectsTab
              projects={content.projects}
              categories={content.categories}
              categorySubtitles={content.categorySubtitles}
              roles={content.roles}
              onAddProject={addProject}
              onUpdateProject={updateProject}
              onDeleteProject={deleteProject}
              onReorderProjects={updateProjects}
              onUpdateCategories={updateCategories}
              onUpdateCategorySubtitles={updateCategorySubtitles}
              onUpdateRoles={updateRoles}
              onMarkUnsaved={markUnsaved}
            />
          </div>
        )}

        {activeTab === 'stills-gear' && (
          <div className="pt-2">
            <StillsAndGearTab
              stills={content.stills}
              gear={content.gear}
              tools={content.tools}
              experience={content.experience}
              education={content.education}
              onAddStill={addStill}
              onDeleteStill={deleteStill}
              onUpdateStills={updateStills}
              onUpdateGear={updateGear}
              onUpdateTools={updateTools}
              onUpdateExperience={updateExperience}
              onUpdateEducation={updateEducation}
            />
          </div>
        )}

        {activeTab === 'branding' && (
          <div className="pt-2">
            <BrandingTab
              branding={content.branding}
              onChange={updateBranding}
              onMarkUnsaved={markUnsaved}
            />
          </div>
        )}
      </main>
    </div>
  );
}
