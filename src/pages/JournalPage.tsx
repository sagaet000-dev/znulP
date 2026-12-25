import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { SiteContent } from '../data/content';
import { JournalArticle } from '../types';

interface JournalPageProps {
  content: SiteContent;
  activeArticleId: string | null;
  onSelectArticle: (articleId: string | null) => void;
}

export const JournalPage: React.FC<JournalPageProps> = ({
  content,
  activeArticleId,
  onSelectArticle,
}) => {
  const { journalPage, articles } = content;
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [fontScale, setFontScale] = useState<'normal' | 'large'>('normal');
  const [readProgress, setReadProgress] = useState(0);
  const readerScrollRef = useRef<HTMLDivElement | null>(null);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(articles.map((a) => a.category)));
    return unique;
  }, [articles]);

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'ALL') return articles;
    return articles.filter((a) => a.category === selectedCategory);
  }, [articles, selectedCategory]);

  // Reset category filter if language switches
  useEffect(() => {
    setSelectedCategory('ALL');
  }, [journalPage.allCategories]);

  const activeArticle: JournalArticle | null = useMemo(
    () => articles.find((a) => a.id === activeArticleId) ?? null,
    [articles, activeArticleId]
  );

  const activeIndex = activeArticle ? articles.findIndex((a) => a.id === activeArticle.id) : -1;
  const prevArticle = activeIndex > 0 ? articles[activeIndex - 1] : null;
  const nextArticle =
    activeIndex >= 0 && activeIndex < articles.length - 1 ? articles[activeIndex + 1] : null;

  // Escape closes reader mode; lock background body scroll while open
  useEffect(() => {
    if (!activeArticle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeArticle, onSelectArticle]);

  // Reset scroll position when switching articles inside reader
  useEffect(() => {
    if (readerScrollRef.current) {
      readerScrollRef.current.scrollTop = 0;
      setReadProgress(0);
    }
  }, [activeArticleId]);

  const handleReaderScroll = () => {
    const el = readerScrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    if (max <= 0) {
      setReadProgress(100);
      return;
    }
    setReadProgress(Math.min(100, Math.round((el.scrollTop / max) * 100)));
  };

  return (
    <div className="bg-white min-h-[80vh]">
      {/* Page Header */}
      <section className="pt-14 sm:pt-20 pb-14 bg-[#F4F3EF]/70 hairline-b">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/55">
              {journalPage.kicker}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.1rem,4vw,3.4rem)] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.03em]">
              {journalPage.title}
            </h1>
            <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.65] text-[#534D5B]/75 max-w-2xl">
              {journalPage.subtitle}
            </p>
          </motion.div>

          {/* Interactive Category Filter Tabs */}
          <div className="mt-10 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`px-4 py-2 rounded-xl text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === 'ALL'
                  ? 'bg-[#534D5B] text-white'
                  : 'bg-white text-[#534D5B]/75 hover:text-[#534D5B] hairline-all'
              }`}
            >
              {journalPage.allCategories}
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#534D5B] text-white'
                    : 'bg-white text-[#534D5B]/75 hover:text-[#534D5B] hairline-all'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Article List */}
      <section className="py-16 sm:py-22">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
            {filteredArticles.map((article, idx) => (
              <article
                key={article.id}
                className="py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start group"
              >
                <div className="lg:col-span-3 space-y-1.5">
                  <div className="font-tech text-[13px] font-semibold tracking-[0.12em] text-[#534D5B]/50 tabular-nums">
                    0{idx + 1}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-[13px] text-[#534D5B]/60">
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.date}</span>
                  </div>
                  <div className="text-[13px] text-[#534D5B]/50">{article.readTime}</div>
                </div>

                <div className="lg:col-span-7">
                  <h2 className="font-display text-[23px] sm:text-[28px] font-semibold text-[#534D5B] leading-[1.2] tracking-[-0.025em] group-hover:text-[#534D5B]/80 transition-colors">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(article.id)}
                      className="text-left cursor-pointer"
                    >
                      {article.title}
                    </button>
                  </h2>
                  <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.68] text-[#534D5B]/75 max-w-2xl">
                    {article.excerpt}
                  </p>
                </div>

                <div className="lg:col-span-2 flex lg:justify-end lg:pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.id)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F4F3EF] text-[#534D5B] text-[14px] font-medium group-hover:bg-[#FFEA8A] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{journalPage.readArticle}</span>
                    <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Distraction-Free Full-Screen Reader Mode */}
      <AnimatePresence>
        {activeArticle && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={activeArticle.title}
            className="fixed inset-0 z-50 bg-white flex flex-col"
          >
            {/* Top Reader Bar */}
            <div className="relative bg-white/95 backdrop-blur-md hairline-b shrink-0">
              <div className="max-w-[960px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => onSelectArticle(null)}
                  className="inline-flex items-center gap-2 text-[14px] font-medium text-[#534D5B]/80 hover:text-[#534D5B] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
                  <span>{journalPage.backToJournal}</span>
                </button>

                <div className="flex items-center gap-3">
                  {/* Typography size toggle */}
                  <div className="flex items-center gap-1 bg-[#F4F3EF] p-1 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setFontScale('normal')}
                      className={`px-2.5 py-1 text-[12px] font-medium rounded-md transition-colors cursor-pointer ${
                        fontScale === 'normal'
                          ? 'bg-white text-[#534D5B]'
                          : 'text-[#534D5B]/60 hover:text-[#534D5B]'
                      }`}
                      aria-label="Standard text size"
                    >
                      A
                    </button>
                    <button
                      type="button"
                      onClick={() => setFontScale('large')}
                      className={`px-2.5 py-1 text-[14px] font-medium rounded-md transition-colors cursor-pointer ${
                        fontScale === 'large'
                          ? 'bg-white text-[#534D5B]'
                          : 'text-[#534D5B]/60 hover:text-[#534D5B]'
                      }`}
                      aria-label="Large text size"
                    >
                      A+
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectArticle(null)}
                    className="w-9 h-9 rounded-xl bg-[#F4F3EF] hover:bg-[#FFEA8A] text-[#534D5B] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label={journalPage.closeReader}
                  >
                    <X className="w-4 h-4 stroke-[1.8]" />
                  </button>
                </div>
              </div>

              {/* Subtle Reading Progress Bar */}
              <div className="h-[2px] w-full bg-[#534D5B]/8">
                <div
                  className="h-full bg-[#534D5B] transition-all duration-100"
                  style={{ width: `${readProgress}%` }}
                />
              </div>
            </div>

            {/* Scrollable Article Canvas */}
            <div
              ref={readerScrollRef}
              onScroll={handleReaderScroll}
              className="flex-1 overflow-y-auto"
            >
              <motion.article
                key={activeArticle.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-[740px] mx-auto px-5 sm:px-8 pt-12 sm:pt-18 pb-24"
              >
                <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#534D5B]/60">
                  <span>{activeArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </div>

                <h1 className="mt-5 font-display text-[clamp(2rem,4vw,2.9rem)] font-semibold text-[#534D5B] leading-[1.14] tracking-[-0.03em]">
                  {activeArticle.title}
                </h1>

                <p className="mt-5 text-[18px] sm:text-[20px] leading-[1.6] text-[#534D5B]/75">
                  {activeArticle.subtitle}
                </p>

                <div className="my-10 hairline-t" />

                <div
                  className={`space-y-9 ${
                    fontScale === 'large' ? 'text-[18px] sm:text-[19px]' : 'text-[16px] sm:text-[17px]'
                  } leading-[1.82] text-[#534D5B]/85`}
                >
                  {activeArticle.sections.map((sec, idx) => (
                    <section key={idx} className="space-y-5">
                      {sec.heading && (
                        <h2 className="font-display text-[22px] sm:text-[25px] font-semibold text-[#534D5B] pt-2 leading-snug">
                          {sec.heading}
                        </h2>
                      )}
                      {sec.paragraphs.map((p, pIdx) => (
                        <p key={pIdx}>{p}</p>
                      ))}
                      {sec.pullQuote && (
                        <blockquote className="my-8 bg-[#F4F3EF] rounded-2xl p-6 sm:p-8 font-display text-[19px] sm:text-[21px] font-medium leading-[1.5] text-[#534D5B]">
                          “{sec.pullQuote}”
                        </blockquote>
                      )}
                    </section>
                  ))}
                </div>

                {/* Next / Prev Article Navigation */}
                <div className="mt-16 pt-8 hairline-t grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    {prevArticle && (
                      <button
                        type="button"
                        onClick={() => onSelectArticle(prevArticle.id)}
                        className="w-full text-left p-5 rounded-2xl bg-[#F4F3EF] hover:bg-[#FFEA8A]/50 transition-colors cursor-pointer"
                      >
                        <div className="font-tech text-[11px] font-semibold tracking-[0.12em] text-[#534D5B]/55">
                          ← {journalPage.previousArticle.toUpperCase()}
                        </div>
                        <div className="mt-1.5 font-display text-[15px] font-semibold text-[#534D5B] line-clamp-2">
                          {prevArticle.title}
                        </div>
                      </button>
                    )}
                  </div>
                  <div>
                    {nextArticle && (
                      <button
                        type="button"
                        onClick={() => onSelectArticle(nextArticle.id)}
                        className="w-full text-left sm:text-right p-5 rounded-2xl bg-[#F4F3EF] hover:bg-[#FFEA8A]/50 transition-colors cursor-pointer"
                      >
                        <div className="font-tech text-[11px] font-semibold tracking-[0.12em] text-[#534D5B]/55">
                          {journalPage.nextArticle.toUpperCase()} →
                        </div>
                        <div className="mt-1.5 font-display text-[15px] font-semibold text-[#534D5B] line-clamp-2">
                          {nextArticle.title}
                        </div>
                      </button>
                    )}
                  </div>
                </div>
              </motion.article>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
