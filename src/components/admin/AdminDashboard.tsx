import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowUpRight,
  Save,
  CheckCircle2,
  RefreshCw,
  Sliders,
  FolderKanban,
  Images,
  Palette,
  Menu,
  X,
  LogOut,
  Database,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from '../BrandLogo';
import { usePortfolioData } from '../../context/PortfolioDataContext';
import { GeneralInfoTab } from './GeneralInfoTab';
import { ProjectsTab } from './ProjectsTab';
import { StillsAndGearTab } from './StillsAndGearTab';
import { BrandingTab } from './BrandingTab';

interface AdminDashboardProps {
  onNavigateHome: () => void;
  onLogout?: () => void;
}

type TabType = 'general' | 'projects' | 'stills-gear' | 'branding';

const APP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AdminDashboard({ onNavigateHome, onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<TabType>('general');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);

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

  const handleSave = useCallback(async () => {
    if (isSaving) return;
    setSaveError(false);
    const success = await saveChanges();
    if (success) {
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3600);
    } else {
      setSaveError(true);
      setTimeout(() => setSaveError(false), 4500);
    }
  }, [isSaving, saveChanges]);

  // Ctrl/Cmd + S lưu trực tiếp; Escape đóng drawer mobile và trả focus.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleSave();
      } else if (e.key === 'Escape' && drawerOpen) {
        e.preventDefault();
        setDrawerOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave, drawerOpen]);

  // Tự đóng drawer khi màn hình lên desktop.
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setDrawerOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Chặn trình duyệt mở file khi người dùng thả file ra ngoài vùng upload.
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

  const brandName = content.branding?.brandName?.trim() || 'Portfolio';
  const partnerCount = (content.profile.brandLogos || []).filter((u) => Boolean(u?.trim())).length;

  const navTabs: Array<{
    id: TabType;
    label: string;
    description: string;
    icon: typeof Sliders;
    count?: number;
  }> = [
    {
      id: 'general',
      label: 'Thông tin chung',
      description: 'Định danh, bio, kênh liên hệ & logo đối tác',
      icon: Sliders,
    },
    {
      id: 'projects',
      label: 'Dự án',
      description: `${content.projects.length} video trong kho lưu trữ`,
      icon: FolderKanban,
      count: content.projects.length,
    },
    {
      id: 'stills-gear',
      label: 'Stills & Thiết bị',
      description: `${content.stills.length} ảnh stills, phần mềm, kinh nghiệm & thiết bị`,
      icon: Images,
      count: content.stills.length,
    },
    {
      id: 'branding',
      label: 'Thương hiệu',
      description: 'Logo, favicon và kiểm tra tương phản',
      icon: Palette,
    },
  ];

  const currentTab = navTabs.find((t) => t.id === activeTab) || navTabs[0];

  const handleSelectTab = (tab: TabType) => {
    setActiveTab(tab);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const savedTimeText = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const renderSidebarContent = (isMobile = false) => (
    <div className="admin-sidebar__inner">
      <div className="admin-brand">
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label={`${brandName} — về trang chủ`}
          className="admin-brand__link"
        >
          <span className="admin-brand__mark">
            <BrandLogo branding={content.branding} height={24} tone="light" />
          </span>
          <span className="admin-brand__copy">
            <span className="admin-brand__name">{brandName}</span>
            <span className="admin-brand__sub">Quản trị nội dung</span>
          </span>
          <span className="admin-brand__tag">CMS</span>
        </button>

        {isMobile && (
          <button
            type="button"
            onClick={() => {
              setDrawerOpen(false);
              menuBtnRef.current?.focus();
            }}
            aria-label="Đóng menu quản trị"
            className="admin-icon-button"
          >
            <X className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="admin-sidebar__scroll">
        <nav aria-label="Điều hướng quản trị" className="admin-nav">
          <p className="admin-nav__label">Nội dung</p>
          <ul className="admin-nav__list">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <li key={tab.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    title={tab.description}
                    className={`admin-nav__item${isActive ? ' is-active' : ''}`}
                  >
                    {isActive && !isMobile && (
                      <motion.span
                        layoutId="admin-sidebar-indicator"
                        aria-hidden="true"
                        transition={{ duration: 0.22, ease: APP_EASE }}
                        className="admin-nav__indicator"
                      />
                    )}
                    <Icon className="admin-nav__icon" aria-hidden="true" />
                    <span className="admin-nav__title">{tab.label}</span>
                    {typeof tab.count === 'number' && (
                      <span className="admin-nav__count tabular-nums">{tab.count}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <section className="admin-summary" aria-label="Tổng quan kho nội dung">
          <p className="admin-nav__label">Tổng quan kho</p>
          <dl className="admin-ledger">
            <div>
              <dt>Dự án công khai</dt>
              <dd className="tabular-nums">{content.projects.filter((p) => !p.hidden).length}</dd>
            </div>
            <div>
              <dt>Thương hiệu</dt>
              <dd className="tabular-nums">{partnerCount}</dd>
            </div>
            <div>
              <dt>Gói dịch vụ</dt>
              <dd className="tabular-nums">{content.services.length}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="admin-sidebar__footer">
        <div className="admin-storage">
          <span className="admin-storage__icon">
            <Database className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="admin-storage__title">Cloudflare D1 &amp; R2</div>
            <div className="admin-storage__meta tabular-nums">
              {hasUnsavedChanges
                ? 'Có thay đổi chưa lưu'
                : savedTimeText
                  ? `Lưu gần nhất ${savedTimeText}`
                  : 'Sẵn sàng lưu'}
            </div>
          </div>
        </div>

        {onLogout && (
          <button type="button" onClick={onLogout} className="admin-home-link">
            <span className="inline-flex items-center gap-2">
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Đăng xuất</span>
            </span>
          </button>
        )}

        <button type="button" onClick={onNavigateHome} className="admin-home-link">
          <span className="inline-flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Về trang chủ</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-[var(--app-text-3)]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="dinco-admin admin-shell">
      <aside className="admin-sidebar" aria-label="Thanh điều hướng quản trị">
        {renderSidebarContent(false)}
      </aside>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              key="admin-drawer-backdrop"
              aria-hidden="true"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: APP_EASE }}
              onClick={() => setDrawerOpen(false)}
              className="admin-drawer-backdrop"
            />
            <motion.aside
              key="admin-drawer-panel"
              initial={{ x: -288 }}
              animate={{ x: 0 }}
              exit={{ x: -288 }}
              transition={{ duration: 0.24, ease: APP_EASE }}
              aria-label="Menu quản trị di động"
              className="admin-drawer"
            >
              {renderSidebarContent(true)}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="admin-workspace">
        <header className="admin-topbar">
          <div className="admin-topbar__inner">
            <div className="flex min-w-0 items-center gap-3">
              <button
                ref={menuBtnRef}
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label="Mở menu quản trị"
                aria-expanded={drawerOpen}
                className="admin-icon-button admin-menu-button"
              >
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              </button>

              <nav aria-label="Breadcrumb" className="admin-breadcrumb">
                <span className="admin-breadcrumb__root">Quản trị</span>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--app-text-3)]" aria-hidden="true" />
                <span className="admin-breadcrumb__current">{currentTab.label}</span>
              </nav>
            </div>

            <div className="admin-actions">
              {hasUnsavedChanges ? (
                <span
                  title="Nhấn Ctrl+S hoặc nút Lưu thay đổi để cập nhật lên Cloudflare D1"
                  className="admin-status admin-status--pending"
                >
                  <span className="admin-status__dot" aria-hidden="true" />
                  Chưa lưu
                </span>
              ) : (
                savedTimeText && (
                  <span className="admin-status admin-status--ok">
                    <span className="admin-status__dot" aria-hidden="true" />
                    <span className="tabular-nums">Đã lưu {savedTimeText}</span>
                  </span>
                )
              )}

              <button
                type="button"
                onClick={resetToDefault}
                title="Khôi phục nội dung về mặc định ban đầu"
                aria-label="Khôi phục mặc định"
                className="admin-button admin-button--secondary"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Mặc định</span>
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => void handleSave()}
                className="admin-button admin-button--primary"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Đang lưu…</span>
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" aria-hidden="true" />
                    <span className="hidden sm:inline">Lưu thay đổi</span>
                    <span className="sm:hidden">Lưu</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="admin-main">
          <div className="admin-container">
            <header className="admin-pagehead">
              <p className="admin-pagehead__context">Không gian quản trị</p>
              <h1 className="admin-pagehead__title">{currentTab.label}</h1>
              <p className="admin-pagehead__description">{currentTab.description}</p>
            </header>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16, ease: APP_EASE }}
                className="admin-tab-stage"
              >
                {activeTab === 'general' && (
                  <GeneralInfoTab profile={content.profile} onChange={updateProfile} />
                )}

                {activeTab === 'projects' && (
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
                )}

                {activeTab === 'stills-gear' && (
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
                )}

                {activeTab === 'branding' && (
                  <BrandingTab
                    branding={content.branding}
                    onChange={updateBranding}
                    onMarkUnsaved={markUnsaved}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <AnimatePresence>
        {showToast && (
          <motion.div
            key="admin-save-toast"
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: APP_EASE }}
            role="status"
            className="admin-toast admin-toast--success"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4ade80]" aria-hidden="true" />
            <div>
              <p className="admin-toast__title">Đã lưu thay đổi</p>
              <p className="admin-toast__desc">Đã đồng bộ lên Cloudflare D1</p>
            </div>
          </motion.div>
        )}

        {saveError && (
          <motion.div
            key="admin-error-toast"
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.2, ease: APP_EASE }}
            role="alert"
            className="admin-toast admin-toast--error"
          >
            <span>Lưu thất bại — bản nháp vẫn được giữ nguyên, hãy thử lại.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
