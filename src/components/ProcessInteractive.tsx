import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { ProcessStage } from '../types';
import { ProcessSculptureCanvas } from './ProcessSculptureCanvas';

interface ProcessInteractiveProps {
  stages: ProcessStage[];
  labels: {
    deliverables: string;
    communication: string;
    ownership: string;
    rhythm: string;
  };
  scrollProgressRef?: React.RefObject<number>;
}

export const ProcessInteractive: React.FC<ProcessInteractiveProps> = ({
  stages,
  labels,
  scrollProgressRef,
}) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const activeStage = stages[activeIndex] ?? stages[0];

  const toggleDeliverable = (key: string) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-12">
      {/* Minimalist Horizontal Hairline Step Rail — Tactile Click Transitions */}
      <div
        role="tablist"
        aria-label="Engineering process stages"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 hairline-t hairline-b divide-y sm:divide-y-0 sm:divide-x divide-[#534D5B]/10"
      >
        {stages.map((stage, idx) => {
          const isActive = idx === activeIndex;
          return (
            <motion.button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              whileTap={{ scale: 0.985 }}
              onClick={() => setActiveIndex(idx)}
              className={`relative text-left px-5 sm:px-6 py-6 transition-colors duration-200 cursor-pointer ${
                isActive ? 'bg-[#FFEA8A]/65' : 'hover:bg-white/75'
              }`}
            >
              <div className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/55 tabular-nums">
                {stage.number}
              </div>
              <div className="mt-2 font-display text-[17px] font-semibold text-[#534D5B] leading-snug">
                {stage.title}
              </div>
              {isActive && (
                <motion.div
                  layoutId="process-active-bar"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#534D5B]"
                />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Asymmetric Open Editorial Stage View + Scroll-Driven 3D Architectural Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Interactive Morphing Architectural Canvas */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 order-2 lg:order-1"
        >
          <div className="aspect-[4/3.4] w-full bg-white/85 rounded-3xl hairline-all overflow-hidden">
            <ProcessSculptureCanvas
              stageIndex={activeIndex}
              scrollProgressRef={scrollProgressRef}
            />
          </div>
          <div className="mt-3 flex items-center justify-between px-1 text-[12px] text-[#534D5B]/50">
            <span className="font-tech font-semibold tracking-[0.1em]">
              0{activeIndex + 1} / 0{stages.length} · 3D STAGE
            </span>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % stages.length)}
              className="hover:text-[#534D5B] transition-colors cursor-pointer"
            >
              → {stages[(activeIndex + 1) % stages.length]?.title}
            </button>
          </div>
        </motion.div>

        {/* Clean Unboxed Stage Details with Clickable Deliverable Checklist */}
        <div className="lg:col-span-7 order-1 lg:order-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStage.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              role="tabpanel"
              className="space-y-8"
            >
              <div>
                <div className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/55">
                  {activeStage.techLabel}
                </div>
                <h3 className="mt-3 font-display text-[28px] sm:text-[36px] font-semibold text-[#534D5B] leading-[1.12] tracking-[-0.03em]">
                  {activeStage.number}. {activeStage.title}
                </h3>
                <p className="mt-4 text-[16px] leading-[1.72] text-[#534D5B]/80 max-w-xl">
                  {activeStage.description}
                </p>
              </div>

              {/* Click-Interactive Hairline Deliverables Ledger */}
              <div className="pt-6 hairline-t">
                <h4 className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/50 mb-4">
                  {labels.deliverables.toUpperCase()}
                </h4>
                <ul className="divide-y divide-[#534D5B]/8">
                  {activeStage.deliverables.map((item, idx) => {
                    const key = `${activeStage.id}-${idx}`;
                    const checked = Boolean(checkedItems[key]);
                    return (
                      <li key={item}>
                        <button
                          type="button"
                          onClick={() => toggleDeliverable(key)}
                          className="w-full py-3.5 px-2 -mx-2 rounded-xl flex items-center justify-between gap-4 text-left text-[15px] text-[#534D5B]/85 hover:bg-white/75 transition-colors cursor-pointer"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="font-tech text-[12px] font-semibold text-[#534D5B]/40 tabular-nums shrink-0">
                              0{idx + 1}
                            </span>
                            <span className={checked ? 'text-[#534D5B] font-medium' : ''}>
                              {item}
                            </span>
                          </span>
                          <span
                            className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                              checked
                                ? 'bg-[#FFEA8A] text-[#534D5B]'
                                : 'bg-white/70 hairline-all text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[2.2]" />
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Quiet Meta Pair */}
              <div className="pt-6 hairline-t grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                    {labels.communication.toUpperCase()}
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#534D5B]/80">
                    {activeStage.communication}
                  </p>
                </div>
                <div>
                  <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                    {labels.ownership.toUpperCase()}
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#534D5B]/80">
                    {activeStage.ownership}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
