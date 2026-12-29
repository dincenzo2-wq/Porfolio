import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/Navbar';
import { HeroDossier } from './components/creative-files/HeroDossier';
import { PersonalDossierSection } from './components/creative-files/PersonalDossierSection';
import { ProjectArchiveSection } from './components/creative-files/ProjectArchiveSection';
import { ManifestoAuroraBand, PartnerLogosBand } from './components/BrandMarquee';
import { ProcessDeskSection } from './components/creative-files/ProcessDeskSection';
import { ServicesTabsSection } from './components/creative-files/ServicesTabsSection';
import { ContactMailboxSection } from './components/creative-files/ContactMailboxSection';
import { Footer } from './components/Footer';
import { ContactModal } from './components/ContactModal';
import { MobileBriefBar } from './components/MobileBriefBar';
import { PortfolioDataProvider, usePortfolioData } from './context/PortfolioDataContext';
import type { ContactPrefill } from './types/portfolio';
import { BrandLogo } from './components/BrandLogo';
import { COMPACT_LAYOUT_QUERY, useMediaQuery } from './hooks/useMediaQuery';

// The admin CMS is a separate, heavy surface: keep it out of the public bundle.
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({ default: m.AdminDashboard }))
);

function PortfolioApp() {
  const { content, isInitialLoading } = usePortfolioData();
  const [contactOpen, setContactOpen] = useState(false);
  const [contactPrefill, setContactPrefill] = useState<ContactPrefill | null>(null);
  const [currentPath, setCurrentPath] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const isCompactLayout = useMediaQuery(COMPACT_LAYOUT_QUERY);

  const openContact = useCallback((prefill?: ContactPrefill) => {
    setContactPrefill(prefill ?? null);
    setContactOpen(true);
  }, []);

  const closeContact = useCallback(() => {
    setContactOpen(false);
    setContactPrefill(null);
  }, []);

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

  if (currentPath.startsWith('/admin')) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense fallback={<div className="studio-ui min-h-screen bg-[var(--app-bg)]" />}>
          <AdminDashboard onNavigateHome={() => navigate('/')} />
        </Suspense>
      </MotionConfig>
    );
  }

  if (isInitialLoading) {
    return (
      <MotionConfig reducedMotion="user">
        <div className="studio-ui min-h-screen bg-[var(--app-bg)] font-sans text-[var(--app-text)]">
          <section
            id="top"
            aria-busy="true"
            aria-label="Đang tải portfolio"
            className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 text-center"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[42vh] bg-[linear-gradient(180deg,transparent,#030719)]"
            />
            <BrandLogo branding={content.branding} height={44} className="relative" />
            <h1 className="type-title relative mt-5 text-white">
              {content.branding?.brandName?.trim() || content.profile.shortMark?.trim() || 'Portfolio'}
            </h1>
            <p className="type-small relative mt-2.5 font-medium text-[var(--app-text-2)]">
              Đang tải dự án &amp; hồ sơ…
            </p>
            <div
              className="relative mt-7 grid w-full max-w-[780px] grid-cols-3 gap-3 sm:gap-4"
              aria-hidden="true"
            >
              <div className="aspect-video animate-pulse rounded-[14px] border border-white/10 bg-[#0f0f10]" />
              <div className="aspect-video animate-pulse rounded-[14px] border border-white/10 bg-[#0f0f10]" />
              <div className="aspect-video animate-pulse rounded-[14px] border border-white/10 bg-[#0f0f10]" />
            </div>
          </section>
        </div>
      </MotionConfig>
    );
  }

  // Desktop: partner film-strip sits right below the hero as an opening credential.
  // Phones/tablets: let the person and the actual films introduce the work first,
  // then show the partner strip between Projects and the manifesto.
  const partnerLogosBand = (
    <PartnerLogosBand
      showBrandMarquee={content.profile.showBrandMarquee}
      brandLogos={content.profile.brandLogos}
      brandLogoNames={content.profile.brandLogoNames}
      showNames={content.profile.showPartnerNames === true}
    />
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="studio-ui min-h-screen bg-[var(--app-bg)] font-sans text-[var(--app-text)]">
        <a
          href="#main-content"
          className="type-small sr-only font-medium focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2.5 focus:text-black"
        >
          Chuyển đến nội dung chính
        </a>

        <Navbar
          profile={content.profile}
          branding={content.branding}
          onOpenContact={() => openContact()}
        />

        <div className="min-w-0">
          <main id="main-content" className="min-h-screen w-full overflow-x-clip">
            <HeroDossier profile={content.profile} stills={content.stills} />

            {!isCompactLayout && partnerLogosBand}

            <PersonalDossierSection
              profile={content.profile}
              experience={content.experience}
              education={content.education}
              gear={content.gear}
              tools={content.tools}
              onOpenContact={() => openContact()}
            />

            <ProjectArchiveSection
              projects={content.projects}
              categories={content.categories}
              onOpenContact={openContact}
            />

            {isCompactLayout && partnerLogosBand}

            <ManifestoAuroraBand
              manifestoQuote={content.profile.manifestoQuote}
              authorName={content.profile.fullName}
            />

            <ServicesTabsSection
              services={content.services}
              subtitle={content.profile.agencySubtitle}
              onOpenContact={(prefill) => openContact(prefill)}
            />

            <ProcessDeskSection />

            <ContactMailboxSection
              profile={content.profile}
              onOpenContactModal={() => openContact()}
            />
          </main>

          <Footer
            profile={content.profile}
            branding={content.branding}
            onOpenContact={() => openContact()}
            onNavigateAdmin={() => navigate('/admin')}
          />
        </div>

        <MobileBriefBar
          enabled={isCompactLayout && !contactOpen}
          availability={content.profile.availabilityText}
          onOpenContact={() => openContact()}
        />

        <ContactModal
          isOpen={contactOpen}
          onClose={closeContact}
          profile={content.profile}
          prefill={contactPrefill}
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
