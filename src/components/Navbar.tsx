import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, X } from 'lucide-react';
import { SiteContent } from '../data/content';
import { Language, PageId } from '../types';
import { PlunzLogo } from './PlunzLogo';

interface NavbarProps {
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  language: Language;
  onToggleLanguage: () => void;
  onOpenCommand: () => void;
  content: SiteContent['nav'];
}

export const Navbar: React.FC<NavbarProps> = ({
  currentPage,
  onNavigate,
  language,
  onToggleLanguage,
  onOpenCommand,
  content,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: PageId; label: string }[] = [
    { id: 'home', label: content.home },
    { id: 'services', label: content.services },
    { id: 'process', label: content.process },
    { id: 'labs', label: language === 'tr' ? 'Laboratuvar' : 'Labs' },
    { id: 'philosophy', label: content.philosophy },
    { id: 'journal', label: content.journal },
    { id: 'contact', label: content.contact },
  ];

  const handleLinkClick = (page: PageId) => {
    onNavigate(page);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md hairline-b">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-6">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="inline-flex items-center focus-visible:rounded-lg py-1 shrink-0 cursor-pointer"
          aria-label="plunz labs home"
        >
          <PlunzLogo variant="horizontal" size="md" />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#534D5B]/75"
        >
          {navItems.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLinkClick(item.id)}
                className={`relative py-2 transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#534D5B]' : 'hover:text-[#534D5B]'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#534D5B] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language switch, Cmd+K, and primary CTA */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            className="font-tech text-[13px] font-semibold tracking-[0.08em] px-2.5 py-2 text-[#534D5B]/80 hover:text-[#534D5B] hover:bg-[#F4F3EF] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Switch language between Turkish and English"
          >
            <span className={language === 'tr' ? 'text-[#534D5B]' : 'text-[#534D5B]/45'}>TR</span>
            <span className="mx-1 text-[#534D5B]/30">/</span>
            <span className={language === 'en' ? 'text-[#534D5B]' : 'text-[#534D5B]/45'}>EN</span>
          </button>

          <button
            type="button"
            onClick={onOpenCommand}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-2 text-[13px] font-tech font-semibold tracking-[0.04em] text-[#534D5B]/70 hover:text-[#534D5B] hover:bg-[#F4F3EF] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Open command palette"
            title="⌘K"
          >
            <Command className="w-3.5 h-3.5 stroke-[1.75]" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={() => handleLinkClick('scope')}
            className={`px-4 py-2.5 text-[13px] sm:text-[14px] font-medium rounded-xl transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              currentPage === 'scope'
                ? 'bg-[#FFEA8A] text-[#534D5B]'
                : 'bg-[#534D5B] text-white hover:bg-[#413C48]'
            }`}
          >
            {content.startProject}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-[#534D5B] hover:bg-[#F4F3EF] transition-colors cursor-pointer"
            aria-label={content.menuLabel}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5 stroke-[1.75]" /> : <Menu className="w-5 h-5 stroke-[1.75]" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="lg:hidden bg-white hairline-t px-5 py-4 shadow-studio"
          >
            <div className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleLinkClick(item.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-xl text-[15px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#F4F3EF] text-[#534D5B]'
                        : 'text-[#534D5B]/75 hover:bg-[#F4F3EF]/60 hover:text-[#534D5B]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              <div className="pt-3 mt-2 hairline-t flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenCommand();
                  }}
                  className="inline-flex items-center gap-2 px-3.5 py-2.5 text-[14px] text-[#534D5B]/80 bg-[#F4F3EF] rounded-xl cursor-pointer"
                >
                  <Command className="w-4 h-4 stroke-[1.75]" />
                  <span>{content.searchPlaceholder}</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
