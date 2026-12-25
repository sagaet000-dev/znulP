import React, { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SiteContent } from '../data/content';
import { Language, PageId } from '../types';
import { PlunzMark } from './PlunzLogo';

interface FooterProps {
  content: SiteContent;
  language: Language;
  onToggleLanguage: () => void;
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  content,
  language,
  onToggleLanguage,
  onNavigate,
}) => {
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat(language === 'tr' ? 'tr-TR' : 'en-GB', {
          timeZone: 'Europe/Istanbul',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(now);
        setTimeStr(formatted);
      } catch {
        setTimeStr('--:--:--');
      }
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [language]);

  const sitemapLinks: { id: PageId; label: string }[] = [
    { id: 'home', label: content.nav.home },
    { id: 'services', label: content.nav.services },
    { id: 'process', label: content.nav.process },
    { id: 'labs', label: language === 'tr' ? 'Laboratuvar' : 'Labs' },
    { id: 'philosophy', label: content.nav.philosophy },
    { id: 'journal', label: content.nav.journal },
    { id: 'contact', label: content.nav.contact },
  ];

  return (
    <footer className="bg-[#F4F3EF] hairline-t pt-16 sm:pt-20 pb-8 overflow-hidden">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
        {/* Top Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 hairline-b">
          {/* Brand Summary */}
          <div className="md:col-span-5 flex flex-col justify-between gap-8">
            <div>
              <p className="text-[16px] sm:text-[17px] leading-relaxed text-[#534D5B]/85 max-w-sm">
                {content.footer.tagline}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('scope')}
                className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
              >
                <span>{content.footer.openScope}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            {/* Live Studio Time */}
            <div className="flex items-baseline gap-4 pt-2">
              <span className="font-tech text-[12px] font-semibold tracking-[0.12em] text-[#534D5B]/55">
                {content.footer.istanbulLabel}
              </span>
              <span className="font-tech text-[18px] font-semibold tracking-[0.06em] text-[#534D5B] tabular-nums">
                {timeStr}
              </span>
            </div>
          </div>

          {/* Sitemap */}
          <div className="md:col-span-2">
            <h2 className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/55 mb-5">
              {content.footer.sitemapTitle}
            </h2>
            <ul className="space-y-2.5 text-[14px]">
              {sitemapLinks.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.id)}
                    className="text-[#534D5B]/80 hover:text-[#534D5B] transition-colors cursor-pointer"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Capabilities */}
          <div className="md:col-span-3">
            <h2 className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/55 mb-5">
              {content.footer.capabilitiesTitle}
            </h2>
            <ul className="space-y-2.5 text-[14px]">
              {content.services.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('services')}
                    className="text-left text-[#534D5B]/80 hover:text-[#534D5B] transition-colors cursor-pointer"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Language */}
          <div className="md:col-span-2 flex flex-col justify-between gap-6">
            <div>
              <h2 className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/55 mb-5">
                {content.footer.studioTitle}
              </h2>
              <div className="space-y-2.5 text-[14px] text-[#534D5B]/80">
                <a
                  href="mailto:hello@plunzlabs.com"
                  className="block hover:text-[#534D5B] transition-colors"
                >
                  hello@plunzlabs.com
                </a>
                <p className="text-[#534D5B]/60">İstanbul, TR</p>
              </div>
            </div>

            <div>
              <button
                type="button"
                onClick={onToggleLanguage}
                className="font-tech text-[13px] font-semibold tracking-[0.1em] px-3 py-2 rounded-lg bg-white hairline-all text-[#534D5B] hover:bg-[#FFEA8A]/45 transition-colors cursor-pointer"
              >
                <span className={language === 'tr' ? 'text-[#534D5B]' : 'text-[#534D5B]/45'}>
                  TR
                </span>
                <span className="mx-1.5 text-[#534D5B]/30">/</span>
                <span className={language === 'en' ? 'text-[#534D5B]' : 'text-[#534D5B]/45'}>
                  EN
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Monumental Editorial Wordmark */}
        <div className="pt-10 sm:pt-14 pb-6">
          <div className="flex items-end justify-between gap-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="group inline-flex items-baseline gap-3 sm:gap-5 text-left cursor-pointer focus-visible:rounded-2xl"
              aria-label="plunz labs"
            >
              <PlunzMark className="w-10 h-11 sm:w-16 sm:h-18 md:w-20 md:h-22 shrink-0 self-center transition-transform duration-300 group-hover:-rotate-3" />
              <span className="font-display font-semibold tracking-[-0.045em] leading-[0.88] text-[#534D5B] text-[clamp(3.2rem,12.5vw,10.5rem)] select-none">
                plunz labs
              </span>
            </button>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 hairline-t flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[13px] text-[#534D5B]/60">
          <p>{content.footer.copyright}</p>
          <p className="font-tech tracking-[0.06em] text-[12px]">
            {language === 'tr'
              ? 'ÖZEL YAZILIM · SAAS MÜHENDİSLİĞİ · SİSTEM TASARIMI'
              : 'BESPOKE SOFTWARE · SAAS ENGINEERING · SYSTEM DESIGN'}
          </p>
        </div>
      </div>
    </footer>
  );
};
