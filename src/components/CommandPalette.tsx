import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, Compass, Globe, Layers, Search, Sliders, X } from 'lucide-react';
import { SiteContent } from '../data/content';
import { PageId } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  content: SiteContent;
  onNavigate: (page: PageId) => void;
  onOpenArticle: (articleId: string) => void;
  onToggleLanguage: () => void;
}

interface CommandItem {
  id: string;
  group: 'pages' | 'services' | 'journal' | 'actions';
  label: string;
  meta?: string;
  keywords: string;
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  content,
  onNavigate,
  onOpenArticle,
  onToggleLanguage,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      {
        id: 'page-home',
        group: 'pages',
        label: content.nav.home,
        meta: '01',
        keywords: 'home ana sayfa plunz labs',
        icon: <Compass className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('home'),
      },
      {
        id: 'page-services',
        group: 'pages',
        label: content.nav.services,
        meta: '02',
        keywords: 'services hizmetler özel yazılım saas bespoke',
        icon: <Layers className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('services'),
      },
      {
        id: 'page-process',
        group: 'pages',
        label: content.nav.process,
        meta: '03',
        keywords: 'process süreç aşamalar analiz teslim',
        icon: <Compass className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('process'),
      },
      {
        id: 'page-labs',
        group: 'pages',
        label: content.nav.home === 'Ana Sayfa' ? 'Laboratuvar' : 'Labs',
        meta: '04',
        keywords: 'labs laboratuvar 3d mimari sandbox arge r&d simülatör',
        icon: <Sliders className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('labs'),
      },
      {
        id: 'page-scope',
        group: 'pages',
        label: content.nav.startProject,
        meta: '04',
        keywords: 'scope builder proje başlat kapsam sihirbazı teklif',
        icon: <Sliders className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('scope'),
      },
      {
        id: 'page-philosophy',
        group: 'pages',
        label: content.nav.philosophy,
        meta: '05',
        keywords: 'philosophy felsefe hakkımızda about why plunz',
        icon: <Compass className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('philosophy'),
      },
      {
        id: 'page-journal',
        group: 'pages',
        label: content.nav.journal,
        meta: '06',
        keywords: 'journal günlük yazılar makaleler blog',
        icon: <BookOpen className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('journal'),
      },
      {
        id: 'page-contact',
        group: 'pages',
        label: content.nav.contact,
        meta: '07',
        keywords: 'contact iletişim mesaj e-posta',
        icon: <ArrowRight className="w-4 h-4 stroke-[1.6]" />,
        action: () => onNavigate('contact'),
      },
    ];

    const services: CommandItem[] = content.services.map((s) => ({
      id: `service-${s.id}`,
      group: 'services',
      label: s.title,
      meta: s.index,
      keywords: `${s.title} ${s.lead} ${s.stackTags.join(' ')}`,
      icon: <Layers className="w-4 h-4 stroke-[1.6]" />,
      action: () => onNavigate('services'),
    }));

    const articles: CommandItem[] = content.articles.map((a) => ({
      id: `article-${a.id}`,
      group: 'journal',
      label: a.title,
      meta: a.readTime,
      keywords: `${a.title} ${a.category} ${a.excerpt}`,
      icon: <BookOpen className="w-4 h-4 stroke-[1.6]" />,
      action: () => onOpenArticle(a.id),
    }));

    const actions: CommandItem[] = [
      {
        id: 'action-lang',
        group: 'actions',
        label: content.commandPalette.switchLanguage,
        meta: 'TR / EN',
        keywords: 'language dil english türkçe tr en',
        icon: <Globe className="w-4 h-4 stroke-[1.6]" />,
        action: () => onToggleLanguage(),
      },
    ];

    return [...pages, ...services, ...articles, ...actions];
  }, [content, onNavigate, onOpenArticle, onToggleLanguage]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 20);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        filtered[selectedIndex].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, filtered, selectedIndex, onClose]);

  const groupLabels: Record<CommandItem['group'], string> = {
    pages: content.commandPalette.pagesGroup,
    services: content.commandPalette.servicesGroup,
    journal: content.commandPalette.journalGroup,
    actions: content.commandPalette.actionsGroup,
  };

  const groupsOrder: CommandItem['group'][] = ['pages', 'services', 'journal', 'actions'];

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4"
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#534D5B]/25 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[600px] bg-white rounded-2xl shadow-studio-hover hairline-all overflow-hidden"
          >
            {/* Search input */}
            <div className="flex items-center gap-3 px-5 py-4 hairline-b">
              <Search className="w-4 h-4 text-[#534D5B]/50 shrink-0 stroke-[1.75]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={content.commandPalette.placeholder}
                className="w-full bg-transparent text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-lg text-[#534D5B]/50 hover:text-[#534D5B] hover:bg-[#F4F3EF] transition-colors cursor-pointer"
                aria-label={content.commandPalette.hintClose}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results */}
            <div className="max-h-[54vh] overflow-y-auto p-3">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-[14px] text-[#534D5B]/55">
                  {content.commandPalette.noResults}
                </p>
              ) : (
                groupsOrder.map((group) => {
                  const groupItems = filtered.filter((i) => i.group === group);
                  if (groupItems.length === 0) return null;
                  return (
                    <div key={group} className="mb-3 last:mb-0">
                      <div className="px-3 py-1.5 font-tech text-[11px] font-semibold tracking-[0.12em] text-[#534D5B]/45">
                        {groupLabels[group]}
                      </div>
                      <div className="space-y-0.5">
                        {groupItems.map((item) => {
                          const flatIndex = filtered.findIndex((f) => f.id === item.id);
                          const isSelected = flatIndex === selectedIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onMouseEnter={() => setSelectedIndex(flatIndex)}
                              onClick={() => {
                                item.action();
                                onClose();
                              }}
                              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-100 cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FFEA8A]/55 text-[#534D5B]'
                                  : 'text-[#534D5B]/80 hover:bg-[#F4F3EF]'
                              }`}
                            >
                              <span className="flex items-center gap-3 min-w-0">
                                <span className="text-[#534D5B]/60 shrink-0">{item.icon}</span>
                                <span className="text-[14px] font-medium truncate">
                                  {item.label}
                                </span>
                              </span>
                              {item.meta && (
                                <span className="font-tech text-[12px] font-semibold text-[#534D5B]/50 whitespace-nowrap shrink-0">
                                  {item.meta}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quiet keyboard hints */}
            <div className="px-5 py-3 bg-[#F4F3EF]/70 hairline-t flex items-center justify-between text-[12px] text-[#534D5B]/55">
              <div className="flex items-center gap-4">
                <span>↑↓ {content.commandPalette.hintNavigate}</span>
                <span>↵ {content.commandPalette.hintSelect}</span>
                <span>ESC {content.commandPalette.hintClose}</span>
              </div>
              <span className="font-tech font-semibold tracking-[0.06em]">plunz labs</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
