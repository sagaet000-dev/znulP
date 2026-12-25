import React, { useEffect, useRef } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SiteContent } from '../data/content';
import { PageId } from '../types';
import { ProcessInteractive } from '../components/ProcessInteractive';
import { ScrollReveal } from '../components/ScrollReveal';

interface ProcessPageProps {
  content: SiteContent;
  onNavigate: (page: PageId) => void;
}

export const ProcessPage: React.FC<ProcessPageProps> = ({ content, onNavigate }) => {
  const explorerRef = useRef<HTMLElement | null>(null);
  const scrollValRef = useRef<number>(0.5);

  const { scrollYProgress } = useScroll({
    target: explorerRef,
    offset: ['start end', 'end start'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      scrollValRef.current = v;
    });
  }, [scrollYProgress]);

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
              {content.processPage.kicker}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] font-semibold text-[#534D5B] leading-[1.08] tracking-[-0.035em]">
              {content.processPage.title}
            </h1>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.68] text-[#534D5B]/70 max-w-2xl">
              {content.processPage.subtitle}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Interactive 4-Stage Scroll-Choreographed 3D Explorer */}
      <section ref={explorerRef} className="py-18 sm:py-28 bg-[#F4F3EF]/60">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ProcessInteractive
            stages={content.processStages}
            scrollProgressRef={scrollValRef}
            labels={{
              deliverables: content.processPage.deliverablesLabel,
              communication: content.processPage.communicationLabel,
              ownership: content.processPage.ownershipLabel,
              rhythm: content.processPage.rhythmLabel,
            }}
          />
        </div>
      </section>

      {/* Frameless Working Guarantees */}
      <section className="py-22 sm:py-28 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-14">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {content.processPage.guaranteesLabel}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14]">
              {content.processPage.guaranteesTitle}
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-0 md:divide-x divide-[#534D5B]/10 hairline-t pt-10">
            {content.processPage.guarantees.map((item, idx) => (
              <ScrollReveal
                key={item.index}
                delay={idx * 0.08}
                className={idx === 0 ? 'md:pr-10' : idx === 2 ? 'md:pl-10' : 'md:px-10'}
              >
                <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/45 tabular-nums">
                  {item.index}
                </div>
                <h3 className="mt-3 font-display text-[20px] font-semibold text-[#534D5B]">
                  {item.title}
                </h3>
                <p className="mt-3 text-[15px] leading-[1.7] text-[#534D5B]/70">{item.body}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Full-Bleed #FFEA8A Closing Band */}
      <section className="bg-[#FFEA8A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18 sm:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <ScrollReveal className="max-w-xl">
            <h2 className="font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.12]">
              {content.processPage.ctaTitle}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.68] text-[#534D5B]/80">
              {content.processPage.ctaBody}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.08}>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('scope')}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#534D5B] text-white text-[15px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{content.processPage.ctaButton}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8]" />
            </motion.button>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
