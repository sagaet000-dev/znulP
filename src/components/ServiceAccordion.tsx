import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { ScopePreset, ServiceItem } from '../types';

interface ServiceAccordionProps {
  services: ServiceItem[];
  expandHint: string;
  collapseHint: string;
  startWithServiceLabel: string;
  onStartWithPreset: (preset: ScopePreset) => void;
  defaultOpenId?: string | null;
  onActiveServiceChange?: (serviceId: string) => void;
  onPulseArchitecture?: () => void;
  compact?: boolean;
}

export const ServiceAccordion: React.FC<ServiceAccordionProps> = ({
  services,
  expandHint,
  collapseHint,
  startWithServiceLabel,
  onStartWithPreset,
  defaultOpenId = null,
  onActiveServiceChange,
  onPulseArchitecture,
  compact = false,
}) => {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);
  const [selectedScenario, setSelectedScenario] = useState<string | null>(null);

  const toggle = (id: string) => {
    setOpenId((prev) => {
      const next = prev === id ? null : id;
      if (next) {
        onActiveServiceChange?.(next);
      }
      return next;
    });
  };

  return (
    <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
      {services.map((service, serviceIdx) => {
        const isOpen = openId === service.id;

        return (
          <motion.div
            key={service.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: serviceIdx * 0.06, ease: [0.16, 1, 0.3, 1] }}
            className={`transition-colors duration-200 ${isOpen ? 'bg-[#F4F3EF]/35' : ''}`}
          >
            <button
              type="button"
              onClick={() => toggle(service.id)}
              onMouseEnter={() => onActiveServiceChange?.(service.id)}
              aria-expanded={isOpen}
              className={`w-full ${
                compact ? 'py-7 sm:py-8 px-3 sm:px-5' : 'py-9 sm:py-12 px-2 sm:px-4'
              } text-left grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start group cursor-pointer`}
            >
              {/* Index & Tech label */}
              <div className="lg:col-span-3 flex items-center justify-between lg:block pt-1">
                <span className="font-tech text-[13px] font-semibold tracking-[0.12em] text-[#534D5B]/55 group-hover:text-[#534D5B] transition-colors">
                  {service.techLabel}
                </span>
                <span className="lg:hidden inline-flex items-center justify-center w-9 h-9 text-[#534D5B]">
                  {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                </span>
              </div>

              {/* Title & Lead */}
              <div className="lg:col-span-7">
                <h3
                  className={`font-display ${
                    compact ? 'text-[22px] sm:text-[26px]' : 'text-[26px] sm:text-[34px]'
                  } font-semibold text-[#534D5B] leading-[1.14] tracking-[-0.03em] group-hover:translate-x-1 transition-transform duration-200`}
                >
                  {service.title}
                </h3>
                <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.65] text-[#534D5B]/70 max-w-2xl">
                  {service.lead}
                </p>
                <span className="mt-3.5 inline-block text-[13px] text-[#534D5B]/45 group-hover:text-[#534D5B] transition-colors">
                  {isOpen ? collapseHint : expandHint}
                </span>
              </div>

              {/* Minimalist expand indicator */}
              <div className="hidden lg:flex lg:col-span-2 justify-end pt-1">
                <motion.span
                  animate={{ rotate: isOpen ? 180 : 0 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full transition-colors duration-200 ${
                    isOpen
                      ? 'bg-[#FFEA8A] text-[#534D5B]'
                      : 'text-[#534D5B]/60 group-hover:bg-[#F4F3EF] group-hover:text-[#534D5B]'
                  }`}
                >
                  {isOpen ? (
                    <Minus className="w-4 h-4 stroke-[1.75]" />
                  ) : (
                    <Plus className="w-4 h-4 stroke-[1.75]" />
                  )}
                </motion.span>
              </div>
            </button>

            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                  className="overflow-hidden"
                >
                  <div className={`${compact ? 'px-3 sm:px-5 pb-9' : 'px-2 sm:px-4 pb-12 sm:pb-16'}`}>
                    <div className={compact ? 'space-y-8 pt-1' : 'lg:grid lg:grid-cols-12 lg:gap-8'}>
                      {!compact && <div className="hidden lg:block lg:col-span-3" />}
                      <div className={`${compact ? '' : 'lg:col-span-9'} space-y-8 pt-2`}>
                        <p className="text-[15.5px] leading-[1.75] text-[#534D5B]/80 max-w-2xl">
                          {service.description}
                        </p>

                        {/* Click-Interactive Hairline-Divided Scenarios */}
                        <div className="pt-7 hairline-t">
                          <h4 className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/50 mb-5">
                            {service.scenariosTitle.toUpperCase()}
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-0 md:divide-x divide-[#534D5B]/10">
                            {service.scenarios.map((scenario, idx) => {
                              const isPicked = selectedScenario === scenario.name;
                              return (
                                <button
                                  key={scenario.name}
                                  type="button"
                                  onClick={() => {
                                    setSelectedScenario(isPicked ? null : scenario.name);
                                    onActiveServiceChange?.(service.id);
                                    onPulseArchitecture?.();
                                  }}
                                  className={`text-left rounded-xl p-3.5 transition-all duration-200 cursor-pointer ${
                                    isPicked
                                      ? 'bg-[#FFEA8A]/55'
                                      : 'hover:bg-white/80'
                                  } ${
                                    idx === 0
                                      ? 'md:pr-5'
                                      : idx === service.scenarios.length - 1
                                      ? 'md:pl-5'
                                      : 'md:px-5'
                                  }`}
                                >
                                  <span className="font-tech text-[12px] font-semibold text-[#534D5B]/45 tabular-nums">
                                    0{idx + 1}
                                  </span>
                                  <h5 className="mt-1.5 font-display text-[15.5px] font-semibold text-[#534D5B] leading-snug">
                                    {scenario.name}
                                  </h5>
                                  <p className="mt-2 text-[13.5px] leading-[1.62] text-[#534D5B]/70">
                                    {scenario.detail}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Architecture Note & Tactile Action */}
                        <div className="pt-7 hairline-t flex flex-col md:flex-row md:items-end justify-between gap-6">
                          <div className="max-w-xl">
                            <h4 className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/50 mb-2">
                              {service.architectureTitle.toUpperCase()}
                            </h4>
                            <p className="text-[14px] leading-[1.68] text-[#534D5B]/75">
                              {service.architectureNote}
                            </p>
                            <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                              {service.stackTags.map((tag) => (
                                <button
                                  key={tag}
                                  type="button"
                                  onClick={() => {
                                    onActiveServiceChange?.(service.id);
                                    onPulseArchitecture?.();
                                  }}
                                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-[#FFEA8A] hairline-all text-[12px] font-tech font-semibold tracking-[0.06em] text-[#534D5B]/75 hover:text-[#534D5B] transition-colors cursor-pointer"
                                >
                                  {tag}
                                </button>
                              ))}
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() =>
                              onStartWithPreset({ projectType: service.presetProjectType })
                            }
                            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap shrink-0 self-start md:self-end cursor-pointer"
                          >
                            <span>{startWithServiceLabel}</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};
