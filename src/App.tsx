import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroDossier } from './components/creative-files/HeroDossier';
import { PersonalDossierSection } from './components/creative-files/PersonalDossierSection';
import { ProjectArchiveSection } from './components/creative-files/ProjectArchiveSection';
import { BrandMarquee } from './components/BrandMarquee';
import { ProcessDeskSection } from './components/creative-files/ProcessDeskSection';
import { FramesBoardSection } from './components/creative-files/FramesBoardSection';
import { ServicesTabsSection } from './components/creative-files/ServicesTabsSection';
import { ContactMailboxSection } from './components/creative-files/ContactMailboxSection';
import { Footer } from './components/Footer';
import { ProjectLightbox } from './components/ProjectLightbox';
import { ContactModal } from './components/ContactModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { PortfolioDataProvider, usePortfolioData } from './context/PortfolioDataContext';
import type { PortfolioProject } from './types/portfolio';
import { getAdjacentProject } from './utils/portfolioLogic';

function PortfolioApp() {
  const { content } = usePortfolioData();
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  // Client-side simple routing for Cloudflare Pages (/admin)
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo(0, 0);
    }
  }, []);

  const handleNavigateProject = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedProject) return;
      const visibleProjects = content.projects.filter((p) => !p.hidden);
      const next = getAdjacentProject(visibleProjects, selectedProject.id, direction);
      if (next) setSelectedProject(next);
    },
    [selectedProject, content.projects]
  );

  if (currentPath.startsWith('/admin')) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboard onNavigateHome={() => navigate('/')} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen paper-surface text-[var(--ink-navy)] selection:bg-[var(--accent-cobalt)] selection:text-[var(--bg-sticker)] font-sans relative">
        {/* Subtle tactile paper grain overlay */}
        <div aria-hidden="true" className="fixed inset-0 z-0 paper-grain-overlay" />

        <div className="relative z-10">
          <Navbar
            profile={content.profile}
            branding={content.branding}
            onOpenContact={() => setContactOpen(true)}
          />

          <main className="w-full [overflow-x:clip]">
            {/* 00: Editorial Scrapbook Hero + Ambient Crossfade Showreel */}
            <HeroDossier
              profile={content.profile}
              stills={content.stills}
              onOpenContact={() => setContactOpen(true)}
            />

            {/* 01: Kho Video 16:9 & Dải Reels 9:16 (ưu tiên trải nghiệm video ngay dưới Hero) */}
            <ProjectArchiveSection
              projects={content.projects}
              categories={content.categories}
              subtitle={content.profile.projectsSubtitle}
              onSelectProject={setSelectedProject}
            />

            {/* 02: Bảng Ảnh Tĩnh / Khung Hình Tiêu Biểu */}
            <FramesBoardSection stills={content.stills} />

            {/* Dải Logo Thương Hiệu & Đối Tác */}
            <BrandMarquee
              showBrandMarquee={content.profile.showBrandMarquee}
              collaboratorsText={content.profile.collaboratorsText}
              brandLogos={content.profile.brandLogos}
            />

            {/* FILE 004: Bìa Hồ Sơ Cá Nhân (3 Tab: Tiểu sử · Kinh nghiệm · Thiết bị & Phần mềm) */}
            <PersonalDossierSection
              profile={content.profile}
              experience={content.experience}
              education={content.education}
              gear={content.gear}
              tools={content.tools}
            />

            {/* FILE 005: Bàn Quy Trình Quay Dựng (4 Thẻ Thực Chiến) */}
            <ProcessDeskSection />

            {/* FILE 006: Tab Dịch Vụ Quay & Dựng (3 Gói Rõ Ràng) */}
            <ServicesTabsSection
              services={content.services}
              stills={content.stills}
              subtitle={content.profile.agencySubtitle}
              onOpenContact={() => setContactOpen(true)}
            />

            {/* FILE 007: Tuyên Ngôn & Hộp Thư Liên Hệ Tương Tác */}
            <ContactMailboxSection
              profile={content.profile}
              onOpenContactModal={() => setContactOpen(true)}
            />
          </main>

          <Footer
            profile={content.profile}
            onOpenContact={() => setContactOpen(true)}
            onNavigateAdmin={() => navigate('/admin')}
          />
        </div>

        {/* Case File Modal & Contact Brief Modal */}
        <ProjectLightbox
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onNavigate={handleNavigateProject}
          onOpenContact={() => setContactOpen(true)}
        />

        <ContactModal
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <PortfolioDataProvider>
      <PortfolioApp />
    </PortfolioDataProvider>
  );
}
