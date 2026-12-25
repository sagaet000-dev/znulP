import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SiteContent } from '../data/content';
import { Language, PageId, ScopePreset } from '../types';
import { ServiceAccordion } from '../components/ServiceAccordion';
import { ScrollCapabilityCanvas } from '../components/ScrollCapabilityCanvas';
import { DomainScenariosSection } from '../components/DomainScenariosSection';
import { TechStackExplorer } from '../components/TechStackExplorer';
import { ScrollReveal } from '../components/ScrollReveal';

interface ServicesPageProps {
  content: SiteContent;
  language: Language;
  onNavigate: (page: PageId) => void;
  onStartWithPreset: (preset: ScopePreset) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  content,
  language,
  onNavigate,
  onStartWithPreset,
}) => {
  const [activeServiceId, setActiveServiceId] = useState<string>('bespoke');
  const [pulseNonce, setPulseNonce] = useState<number>(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollValRef = useRef<number>(0.45);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      scrollValRef.current = v;
    });
  }, [scrollYProgress]);

  return (
    <div className="bg-white">
      {/* Minimalist Editorial Header */}
      <section className="pt-16 sm:pt-24 pb-16 sm:pb-20 bg-white hairline-b">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {content.servicesPage.kicker}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] font-semibold text-[#534D5B] leading-[1.08] tracking-[-0.035em]">
              {content.servicesPage.title}
            </h1>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.68] text-[#534D5B]/70 max-w-2xl">
              {content.servicesPage.subtitle}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Expandable 3 Core Services + Interactive Scroll-Driven 3D Model */}
      <section ref={sectionRef} className="py-16 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <div className="aspect-[4/3.8] rounded-3xl bg-[#F4F3EF]/80 hairline-all overflow-hidden">
              <ScrollCapabilityCanvas
                activeServiceId={activeServiceId}
                scrollProgressRef={scrollValRef}
                pulseNonce={pulseNonce}
              />
            </div>
          </div>

          <div className="lg:col-span-8">
            <ServiceAccordion
              services={content.services}
              expandHint={content.servicesPage.expandHint}
              collapseHint={content.servicesPage.collapseHint}
              startWithServiceLabel={content.servicesPage.startWithService}
              onStartWithPreset={onStartWithPreset}
              defaultOpenId="bespoke"
              onActiveServiceChange={setActiveServiceId}
              onPulseArchitecture={() => setPulseNonce((n) => n + 1)}
              compact
            />
          </div>
        </div>
      </section>

      {/* Full-Bleed #FFEA8A Band — Honest In-Development SaaS Ventures */}
      <section className="bg-[#FFEA8A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <ScrollReveal className="lg:col-span-8">
            <div className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/65">
              PLUNZ LABS · SAAS R&D
            </div>
            <h2 className="mt-3.5 font-display text-[26px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.12] tracking-[-0.03em]">
              {content.servicesPage.saasNoteTitle}
            </h2>
            <p className="mt-4 text-[15px] sm:text-[17px] leading-[1.72] text-[#534D5B]/80 max-w-2xl">
              {content.servicesPage.saasNoteBody}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08} className="lg:col-span-4 flex lg:justify-end">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onStartWithPreset({ projectType: 'saas-product' })}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{content.servicesPage.startWithService}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8]" />
            </motion.button>
          </ScrollReveal>
        </div>
      </section>

      {/* Frameless Hairline Technical Standards Grid */}
      <section className="py-22 sm:py-28 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-14">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {content.servicesPage.principlesLabel}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14]">
              {content.servicesPage.principlesTitle}
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 hairline-t hairline-b divide-y divide-[#534D5B]/10">
            {content.servicesPage.principles.map((item, idx) => (
              <ScrollReveal
                key={item.index}
                delay={(idx % 2) * 0.08}
                className={`py-9 sm:py-11 ${
                  idx % 2 === 0 ? 'md:pr-12' : 'md:pl-12 md:border-l md:border-[#534D5B]/10'
                }`}
              >
                <span className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/45 tabular-nums">
                  {item.index}
                </span>
                <h3 className="mt-3 font-display text-[21px] font-semibold text-[#534D5B]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-[#534D5B]/70 max-w-md">
                  {item.description}
                </p>
              </ScrollReveal>
            ))}
          </div>

          <ScrollReveal className="mt-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[16px] text-[#534D5B]/75">{content.homeSections.closingTitle}</p>
            <button
              type="button"
              onClick={() => onNavigate('scope')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors self-start whitespace-nowrap cursor-pointer"
            >
              <span>{content.homeSections.closingCta}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8]" />
            </button>
          </ScrollReveal>
        </div>
      </section>

      {/* Interactive Domain Scenarios */}
      <section className="py-22 sm:py-28 bg-[#F4F3EF]/60 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-12">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? 'SEKTÖREL SENARYOLAR' : 'DOMAIN SCENARIOS'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14]">
              {language === 'tr'
                ? 'Hangi alanlarda özel yazılım inşa ediyoruz?'
                : 'Where bespoke engineering makes the clearest impact.'}
            </h2>
          </ScrollReveal>
          <DomainScenariosSection language={language} onStartWithPreset={onStartWithPreset} />
        </div>
      </section>

      {/* Interactive Tech Stack Decision Ledger */}
      <section className="py-22 sm:py-28 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-12">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? 'TEKNOLOJİ SEÇİM DEFTERİ' : 'TECHNOLOGY DECISION LEDGER'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14]">
              {language === 'tr'
                ? 'Kullandığımız araçlar ve seçim gerekçelerimiz.'
                : 'Our engineering stack and why we choose each layer.'}
            </h2>
          </ScrollReveal>
          <TechStackExplorer language={language} />
        </div>
      </section>
    </div>
  );
};
