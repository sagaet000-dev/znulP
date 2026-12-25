import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SiteContent } from '../data/content';
import { PageId } from '../types';
import { ScrollReveal } from '../components/ScrollReveal';

interface PhilosophyPageProps {
  content: SiteContent;
  onNavigate: (page: PageId) => void;
}

export const PhilosophyPage: React.FC<PhilosophyPageProps> = ({ content, onNavigate }) => {
  const { philosophyPage } = content;
  const [selectedPillar, setSelectedPillar] = useState<string>(philosophyPage.pillars[0]?.index ?? '01');
  const [focusedRow, setFocusedRow] = useState<string | null>(null);

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="pt-16 sm:pt-24 pb-16 sm:pb-20 bg-white hairline-b">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {philosophyPage.kicker}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] font-semibold text-[#534D5B] leading-[1.08] tracking-[-0.035em]">
              {philosophyPage.title}
            </h1>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.68] text-[#534D5B]/70 max-w-2xl">
              {philosophyPage.subtitle}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Manifesto */}
      <section className="py-20 sm:py-28">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <ScrollReveal className="lg:col-span-4">
            <h2 className="font-display text-[26px] sm:text-[34px] font-semibold text-[#534D5B] leading-[1.16] lg:sticky lg:top-28">
              {philosophyPage.manifestoTitle}
            </h2>
          </ScrollReveal>
          <div className="lg:col-span-8 space-y-7 max-w-2xl">
            {philosophyPage.manifestoParagraphs.map((paragraph, idx) => (
              <ScrollReveal key={idx} delay={idx * 0.07}>
                <p
                  className={`leading-[1.8] ${
                    idx === 0
                      ? 'text-[19px] sm:text-[22px] text-[#534D5B] font-display font-medium leading-[1.5]'
                      : 'text-[16px] text-[#534D5B]/75'
                  }`}
                >
                  {paragraph}
                </p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Interactive Hairline Pillars */}
      <section className="py-20 sm:py-28 bg-[#F4F3EF]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50 mb-12">
            {philosophyPage.pillarsLabel}
          </ScrollReveal>
          <div className="grid grid-cols-1 md:grid-cols-2 hairline-t hairline-b divide-y divide-[#534D5B]/10">
            {philosophyPage.pillars.map((pillar, idx) => {
              const active = selectedPillar === pillar.index;
              return (
                <ScrollReveal key={pillar.index} delay={(idx % 2) * 0.08}>
                  <button
                    type="button"
                    onClick={() => setSelectedPillar(pillar.index)}
                    className={`w-full h-full text-left py-9 sm:py-12 px-5 transition-colors duration-200 cursor-pointer ${
                      active ? 'bg-[#FFEA8A]/45' : 'hover:bg-white/60'
                    } ${idx % 2 === 0 ? 'md:pr-12' : 'md:pl-12 md:border-l md:border-[#534D5B]/10'}`}
                  >
                    <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/55 tabular-nums">
                      {pillar.index}
                    </div>
                    <h3 className="mt-3 font-display text-[22px] font-semibold text-[#534D5B]">
                      {pillar.title}
                    </h3>
                    <p className="mt-3 text-[15px] leading-[1.72] text-[#534D5B]/75 max-w-md">
                      {pillar.body}
                    </p>
                  </button>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Full-Bleed #FFEA8A Band — Inside the Studio SaaS Ventures */}
      <section className="bg-[#FFEA8A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <ScrollReveal className="lg:col-span-6">
            <div className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/65">
              {philosophyPage.saasVenturesLabel}
            </div>
            <h2 className="mt-3.5 font-display text-[28px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.03em]">
              {philosophyPage.saasVenturesTitle}
            </h2>
            <p className="mt-5 text-[16px] leading-[1.72] text-[#534D5B]/85 max-w-xl">
              {philosophyPage.saasVenturesBody}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.1} className="lg:col-span-6 flex flex-col justify-center">
            <ul className="divide-y divide-[#534D5B]/15 hairline-t hairline-b">
              {philosophyPage.saasVenturesPoints.map((pt, idx) => (
                <li
                  key={pt}
                  className="py-5 flex items-baseline gap-5 text-[15px] leading-[1.68] text-[#534D5B]"
                >
                  <span className="font-tech text-[13px] font-bold text-[#534D5B]/55 tabular-nums shrink-0">
                    0{idx + 1}
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      {/* Interactive Hairline Comparison Ledger */}
      <section className="py-22 sm:py-28 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-14">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {philosophyPage.comparisonLabel}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14]">
              {philosophyPage.comparisonTitle}
            </h2>
          </ScrollReveal>

          <div className="hairline-t hairline-b">
            <div className="hidden md:grid md:grid-cols-12 gap-8 py-5 hairline-b font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              <div className="md:col-span-3">
                {philosophyPage.comparisonHeaders.dimension.toUpperCase()}
              </div>
              <div className="md:col-span-4">
                {philosophyPage.comparisonHeaders.generic.toUpperCase()}
              </div>
              <div className="md:col-span-5 text-[#534D5B]">
                {philosophyPage.comparisonHeaders.bespoke.toUpperCase()}
              </div>
            </div>

            <div className="divide-y divide-[#534D5B]/10">
              {philosophyPage.comparisonRows.map((row) => {
                const isFocused = focusedRow === row.dimension;
                return (
                  <button
                    key={row.dimension}
                    type="button"
                    onClick={() => setFocusedRow(isFocused ? null : row.dimension)}
                    className={`w-full text-left py-7 px-3 -mx-3 rounded-xl grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-baseline transition-colors cursor-pointer ${
                      isFocused ? 'bg-[#FFEA8A]/35' : 'hover:bg-[#F4F3EF]/60'
                    }`}
                  >
                    <div className="md:col-span-3 font-display font-semibold text-[16px] text-[#534D5B]">
                      {row.dimension}
                    </div>
                    <div className="md:col-span-4 text-[15px] leading-[1.68] text-[#534D5B]/55">
                      <span className="md:hidden block font-tech text-[11px] font-semibold tracking-[0.12em] text-[#534D5B]/45 mb-1">
                        {philosophyPage.comparisonHeaders.generic.toUpperCase()}
                      </span>
                      {row.generic}
                    </div>
                    <div className="md:col-span-5 text-[15px] leading-[1.68] text-[#534D5B] font-medium">
                      <span className="md:hidden block font-tech text-[11px] font-semibold tracking-[0.12em] text-[#534D5B]/60 mb-1">
                        {philosophyPage.comparisonHeaders.bespoke.toUpperCase()}
                      </span>
                      {row.bespoke}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <ScrollReveal className="mt-14 flex justify-end">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('scope')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
            >
              <span>{content.homeSections.closingCta}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8]" />
            </motion.button>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
