import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CONTENT } from './data/content';
import { Language, PageId, ScopePreset, ToastMessage } from './types';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { CommandPalette } from './components/CommandPalette';
import { Toast } from './components/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ScrollProgressBar } from './components/ScrollReveal';
import { StudioIntroExperience } from './components/StudioIntroExperience';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import { ProcessPage } from './pages/ProcessPage';
import { LabsPage } from './pages/LabsPage';
import { ScopeBuilderPage } from './pages/ScopeBuilderPage';
import { PhilosophyPage } from './pages/PhilosophyPage';
import { JournalPage } from './pages/JournalPage';
import { ContactPage } from './pages/ContactPage';

const VALID_PAGES: PageId[] = [
  'home',
  'services',
  'process',
  'labs',
  'scope',
  'philosophy',
  'journal',
  'contact',
];

function getInitialPage(): PageId {
  const hash = window.location.hash.replace('#', '') as PageId;
  return VALID_PAGES.includes(hash) ? hash : 'home';
}

const INTRO_STORAGE_KEY = 'plunz_intro_seen_v1';

function shouldShowIntroInitially(): boolean {
  try {
    return window.localStorage.getItem(INTRO_STORAGE_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageId>(getInitialPage);
  const [language, setLanguage] = useState<Language>('tr');
  const [commandOpen, setCommandOpen] = useState(false);
  const [introOpen, setIntroOpen] = useState<boolean>(shouldShowIntroInitially);
  const [scopePreset, setScopePreset] = useState<ScopePreset | null>(null);
  const [activeArticleId, setActiveArticleId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const content = CONTENT[language];

  // Sync HTML lang attribute and document title with active language
  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === 'tr'
        ? 'plunz labs — Özel Yazılım & SaaS Mühendisliği'
        : 'plunz labs — Bespoke Software & SaaS Engineering';
  }, [language]);

  // Sync URL hash for browser Back/Forward support
  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.replace('#', '') as PageId;
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash);
      } else if (!hash) {
        setCurrentPage('home');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Global Cmd+K / Ctrl+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showToast = useCallback((title: string, description: string) => {
    const id = Date.now();
    setToast({ id, title, description });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4600);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigate = useCallback((page: PageId) => {
    setCurrentPage(page);
    if (page !== 'journal') {
      setActiveArticleId(null);
    }
    const nextHash = page === 'home' ? '' : `#${page}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash || window.location.pathname);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleLanguage = useCallback(() => {
    setLanguage((prev) => (prev === 'tr' ? 'en' : 'tr'));
  }, []);

  const handleStartWithPreset = useCallback(
    (preset: ScopePreset) => {
      setScopePreset(preset);
      navigate('scope');
    },
    [navigate]
  );

  const handleOpenArticle = useCallback(
    (articleId: string) => {
      setActiveArticleId(articleId);
      navigate('journal');
    },
    [navigate]
  );

  const clearPreset = useCallback(() => {
    setScopePreset(null);
  }, []);

  const handleCompleteIntro = useCallback(() => {
    try {
      window.localStorage.setItem(INTRO_STORAGE_KEY, '1');
    } catch {
      // Ignore storage restrictions
    }
    setIntroOpen(false);
  }, []);

  const handleIntroStartProject = useCallback(() => {
    handleCompleteIntro();
    navigate('scope');
  }, [handleCompleteIntro, navigate]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#534D5B]">
        <ScrollProgressBar />

        <Navbar
          currentPage={currentPage}
          onNavigate={navigate}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenCommand={() => setCommandOpen(true)}
          content={content.nav}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentPage}-${language}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentPage === 'home' && (
                <HomePage
                  content={content}
                  language={language}
                  onNavigate={navigate}
                  onStartWithPreset={handleStartWithPreset}
                  onOpenArticle={handleOpenArticle}
                  onOpenIntro={() => setIntroOpen(true)}
                  introOpen={introOpen}
                />
              )}
              {currentPage === 'services' && (
                <ServicesPage
                  content={content}
                  language={language}
                  onNavigate={navigate}
                  onStartWithPreset={handleStartWithPreset}
                />
              )}
              {currentPage === 'process' && (
                <ProcessPage content={content} onNavigate={navigate} />
              )}
              {currentPage === 'labs' && (
                <LabsPage
                  language={language}
                  onNavigate={navigate}
                  onStartWithPreset={handleStartWithPreset}
                />
              )}
              {currentPage === 'scope' && (
                <ScopeBuilderPage
                  content={content}
                  language={language}
                  preset={scopePreset}
                  onClearPreset={clearPreset}
                  onShowToast={showToast}
                />
              )}
              {currentPage === 'philosophy' && (
                <PhilosophyPage content={content} onNavigate={navigate} />
              )}
              {currentPage === 'journal' && (
                <JournalPage
                  content={content}
                  activeArticleId={activeArticleId}
                  onSelectArticle={setActiveArticleId}
                />
              )}
              {currentPage === 'contact' && (
                <ContactPage
                  content={content}
                  language={language}
                  onNavigate={navigate}
                  onShowToast={showToast}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer
          content={content}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onNavigate={navigate}
        />

        <CommandPalette
          open={commandOpen}
          onClose={() => setCommandOpen(false)}
          content={content}
          onNavigate={navigate}
          onOpenArticle={handleOpenArticle}
          onToggleLanguage={handleToggleLanguage}
        />

        <StudioIntroExperience
          open={introOpen}
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onComplete={handleCompleteIntro}
          onStartProject={handleIntroStartProject}
        />

        <Toast toast={toast} onDismiss={() => setToast(null)} />
      </div>
    </ErrorBoundary>
  );
}
