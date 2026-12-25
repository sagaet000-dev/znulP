import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { Language } from '../types';
import { PlunzLogo } from './PlunzLogo';
import { IntroShowcaseCanvas } from './IntroShowcaseCanvas';

interface StudioIntroExperienceProps {
  open: boolean;
  language: Language;
  onToggleLanguage: () => void;
  onComplete: () => void;
  onStartProject: () => void;
}

interface IntroSlide {
  stepNumber: string;
  tabLabel: string;
  kicker: string;
  headline: string;
  lead: string;
  highlights: { label: string; detail: string }[];
  sceneCaption: string;
  nextLabel: string;
}

const SLIDES: Record<Language, IntroSlide[]> = {
  tr: [
    {
      stepNumber: '01',
      tabLabel: 'Biz Kimiz?',
      kicker: '01 / HOŞ GELDİNİZ · PLUNZ LABS NEDİR?',
      headline: 'Şirketler için sıfırdan özel yazılım ve SaaS geliştiren mühendislik stüdyosu.',
      lead: 'Hazır paket yazılımlar satmıyoruz. İş süreçlerinize uymayan kalıplara zorlanmak yerine, şirketinizin çalışma düzenine birebir oturan sade ve sağlam yazılımlar inşa ediyoruz.',
      highlights: [
        {
          label: 'Terzi işi yaklaşım',
          detail: 'Her proje şirketinizin gerçek ihtiyacına göre sıfırdan tasarlanır ve kodlanır.',
        },
        {
          label: 'Hazır ürün satmıyoruz',
          detail: 'Paket lisans veya şablon yerine, tamamen size ait kalıcı sistemler üretiyoruz.',
        },
      ],
      sceneCaption: '3B stüdyo amblemini sürükleyerek çevirin veya dokunun',
      nextLabel: 'Anladım, İlerle',
    },
    {
      stepNumber: '02',
      tabLabel: 'Ne İnşa Ediyoruz?',
      kicker: '02 / NELER YAPIYORUZ?',
      headline: 'Üç ana alanda uçtan uca yazılım mühendisliği sunuyoruz.',
      lead: 'Operasyonlarınızı tek merkezde toplayan kurum içi sistemlerden, abonelik tabanlı bulut (SaaS) ürünlerine kadar tüm teknik süreci üstleniyoruz.',
      highlights: [
        {
          label: 'Özel Kurumsal Yazılım',
          detail: 'Özel ERP, CRM, operasyon panelleri, B2B sipariş portalları, web ve mobil uygulamalar.',
        },
        {
          label: 'SaaS Ürün Geliştirme',
          detail: 'Çok kiracılı bulut altyapıları ve geliştirme aşamasındaki kendi SaaS girişimlerimiz.',
        },
        {
          label: 'Sade Sistem & Arayüz',
          detail: 'Karmaşık iş akışlarını ekibinizin ilk günden rahatça kullanabileceği net arayüzlere dönüştürüyoruz.',
        },
      ],
      sceneCaption: 'Özel yazılım çekirdeği, canlı arayüz tableti ve SaaS bulut katmanı',
      nextLabel: 'Anladım, İlerle',
    },
    {
      stepNumber: '03',
      tabLabel: 'Nasıl Çalışıyoruz?',
      kicker: '03 / ŞEFFAF SÜREÇ & TAM SAHİPLİK',
      headline: 'İlk fikirden canlı teslimata kadar her adım elinizin altında.',
      lead: 'Kapalı kutu ajans süreçleri yerine haftalık canlı demolarla ilerleriz. İş bittiğinde yazılan tüm kodlar, veri tabanı ve dokümantasyon eksiksiz olarak sizin olur.',
      highlights: [
        {
          label: '4 net aşama',
          detail: 'Dinleme & Analiz → Mimari & Prototip → Zanaatkar Geliştirme → Teslim & Destek.',
        },
        {
          label: '%100 kod sahipliği',
          detail: 'Hiçbir kilitleme veya gizli lisans olmadan tüm teknik varlıklar şirketinize devredilir.',
        },
        {
          label: 'Sitede neler var?',
          detail: 'Hizmetlerimizi inceleyebilir veya Kapsam Sihirbazı ile 2 dakikada proje özeti çıkarabilirsiniz.',
        },
      ],
      sceneCaption: 'Tüm katmanlar tek bir eksiksiz sistemde birleşir',
      nextLabel: 'Anladım, Siteye Gir',
    },
  ],
  en: [
    {
      stepNumber: '01',
      tabLabel: 'Who We Are',
      kicker: '01 / WELCOME · WHAT IS PLUNZ LABS?',
      headline: 'A software engineering studio building bespoke systems and SaaS products from scratch.',
      lead: 'We do not sell off-the-shelf software packages. Instead of forcing your team into rigid templates, we craft calm, dependable software tailored directly to how your business operates.',
      highlights: [
        {
          label: 'Built to fit your workflow',
          detail: 'Every application is architected and coded from the ground up around your real operations.',
        },
        {
          label: 'Zero repackaged templates',
          detail: 'No generic licenses or bloated plugins—only clean software engineered to last.',
        },
      ],
      sceneCaption: 'Drag or tap the 3D studio emblem to rotate',
      nextLabel: 'Got it, Continue',
    },
    {
      stepNumber: '02',
      tabLabel: 'What We Build',
      kicker: '02 / CORE CAPABILITIES',
      headline: 'End-to-end engineering across three focused disciplines.',
      lead: 'From internal operational platforms that replace messy spreadsheets to scalable subscription-based cloud (SaaS) products, we handle architecture, interface, and delivery.',
      highlights: [
        {
          label: 'Bespoke Enterprise Software',
          detail: 'Custom ERP & CRM modules, operations dashboards, B2B dealer portals, web & mobile apps.',
        },
        {
          label: 'SaaS Product Engineering',
          detail: 'Multi-tenant cloud foundations for partners alongside our own in-development SaaS ventures.',
        },
        {
          label: 'Calm Systems & Interfaces',
          detail: 'Clear, readable interfaces that turn complex workflows into effortless daily tools.',
        },
      ],
      sceneCaption: 'Bespoke compute core, live interface slate, and multi-tenant SaaS cluster',
      nextLabel: 'Got it, Continue',
    },
    {
      stepNumber: '03',
      tabLabel: 'How We Work',
      kicker: '03 / TRANSPARENT PROCESS & OWNERSHIP',
      headline: 'Predictable milestones from first conversation to live handover.',
      lead: 'We work in calm weekly iterations with real working demos—never black-box surprises. Upon delivery, every line of code and documentation belongs 100% to your company.',
      highlights: [
        {
          label: '4 transparent stages',
          detail: 'Discovery & Analysis → Architecture & Prototype → Craft Engineering → Handover & Support.',
        },
        {
          label: '100% code ownership',
          detail: 'Zero vendor lock-in: full repository, infrastructure definitions, and docs are yours.',
        },
        {
          label: 'Inside this site',
          detail: 'Explore our services, inspect our process, or build a clear project brief in 2 minutes.',
        },
      ],
      sceneCaption: 'All engineering layers lock into one complete system',
      nextLabel: 'Got it, Enter Site',
    },
  ],
};

export const StudioIntroExperience: React.FC<StudioIntroExperienceProps> = ({
  open,
  language,
  onToggleLanguage,
  onComplete,
  onStartProject,
}) => {
  const [step, setStep] = useState(0);
  const slides = SLIDES[language];
  const current = slides[step];
  const isLast = step === slides.length - 1;

  // Reset to step 0 every time intro opens
  useEffect(() => {
    if (open) {
      setStep(0);
    }
  }, [open]);

  // Lock body scroll while intro overlay is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Keyboard support: ArrowRight / ArrowLeft / Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onComplete();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (step < slides.length - 1) {
          setStep((s) => s + 1);
        } else {
          onComplete();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (step > 0) setStep((s) => s - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, step, slides.length, onComplete]);

  const handleNext = () => {
    if (isLast) {
      onComplete();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep((s) => s - 1);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={language === 'tr' ? 'Plunz Labs Tanıtım' : 'Plunz Labs Introduction'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-white text-[#534D5B] flex flex-col overflow-y-auto"
        >
          {/* Top Progress Accent Rail */}
          <div className="w-full h-1 bg-[#F4F3EF] shrink-0">
            <motion.div
              className="h-full bg-[#FFEA8A]"
              initial={false}
              animate={{ width: `${((step + 1) / slides.length) * 100}%` }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
            />
          </div>

          {/* Minimal Top Header */}
          <div className="w-full max-w-[1280px] mx-auto px-5 sm:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4 shrink-0 hairline-b">
            <PlunzLogo variant="horizontal" size="md" />

            {/* Desktop Chapter Step Selector */}
            <div className="hidden md:flex items-center gap-1 p-1 rounded-xl bg-[#F4F3EF]">
              {slides.map((sl, idx) => {
                const active = idx === step;
                const done = idx < step;
                return (
                  <button
                    key={sl.stepNumber}
                    type="button"
                    onClick={() => setStep(idx)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#534D5B] shadow-xs'
                        : done
                        ? 'text-[#534D5B]/80 hover:text-[#534D5B]'
                        : 'text-[#534D5B]/50 hover:text-[#534D5B]'
                    }`}
                  >
                    <span className="font-tech text-[11px] font-bold tracking-[0.08em]">
                      {done ? <Check className="w-3.5 h-3.5 inline stroke-[2.4]" /> : sl.stepNumber}
                    </span>
                    <span>{sl.tabLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={onToggleLanguage}
                className="font-tech text-[13px] font-semibold tracking-[0.08em] px-2.5 py-2 text-[#534D5B]/80 hover:text-[#534D5B] hover:bg-[#F4F3EF] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-label="Switch language between Turkish and English"
              >
                <span className={language === 'tr' ? 'text-[#534D5B]' : 'text-[#534D5B]/40'}>TR</span>
                <span className="mx-1 text-[#534D5B]/30">/</span>
                <span className={language === 'en' ? 'text-[#534D5B]' : 'text-[#534D5B]/40'}>EN</span>
              </button>

              <button
                type="button"
                onClick={onComplete}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] sm:text-[14px] font-medium text-[#534D5B]/75 hover:text-[#534D5B] hover:bg-[#F4F3EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{language === 'tr' ? 'Tanıtımı Atla' : 'Skip Intro'}</span>
                <X className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>
          </div>

          {/* Main Split Content Stage */}
          <div className="flex-1 w-full max-w-[1280px] mx-auto px-5 sm:px-8 py-6 sm:py-10 flex items-center">
            <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* 3D Interactive Stage — Top on Mobile, Right on Desktop */}
              <div className="order-1 lg:order-2 lg:col-span-6">
                <div className="relative rounded-3xl bg-[#F4F3EF] overflow-hidden">
                  {/* Subtle top-left #FFEA8A corner accent strip */}
                  <div className="absolute top-5 left-5 z-10 pointer-events-none flex items-center gap-2">
                    <span className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/65">
                      {current.stepNumber} / 03
                    </span>
                    <span aria-hidden="true" className="text-[#534D5B]/30">·</span>
                    <span className="font-tech text-[12px] font-semibold tracking-[0.08em] text-[#534D5B]/60">
                      {current.tabLabel}
                    </span>
                  </div>

                  <div className="w-full h-[270px] sm:h-[360px] lg:h-[460px]">
                    <IntroShowcaseCanvas step={step} language={language} />
                  </div>

                  <div className="px-5 py-3.5 bg-[#FFEA8A]/70 flex items-center justify-between gap-3">
                    <span className="text-[12.5px] sm:text-[13px] font-medium text-[#534D5B]">
                      {current.sceneCaption}
                    </span>
                    <span className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/70 shrink-0">
                      3D · INTERACTIVE
                    </span>
                  </div>
                </div>
              </div>

              {/* Left Editorial Narrative & Controls */}
              <div className="order-2 lg:order-1 lg:col-span-6 flex flex-col justify-between">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${language}-${step}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div className="font-tech text-[12.5px] font-bold tracking-[0.14em] text-[#534D5B]/55">
                      {current.kicker}
                    </div>

                    <h1 className="font-display font-semibold text-[#534D5B] text-[28px] sm:text-[38px] lg:text-[42px] leading-[1.09] tracking-[-0.032em] [text-wrap:balance]">
                      {current.headline}
                    </h1>

                    <p className="text-[15.5px] sm:text-[17px] leading-[1.65] text-[#534D5B]/75 max-w-[54ch]">
                      {current.lead}
                    </p>

                    {/* Clean Unboxed Highlight Rows (Zero Pill Clutter) */}
                    <div className="pt-2 divide-y divide-[#534D5B]/10 hairline-t hairline-b">
                      {current.highlights.map((item, idx) => (
                        <div
                          key={item.label}
                          className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
                        >
                          <div className="sm:col-span-4 flex items-center gap-2.5">
                            <span className="font-tech text-[11px] font-bold tracking-[0.1em] text-[#534D5B]/45 tabular-nums">
                              0{idx + 1}
                            </span>
                            <span className="font-display text-[14.5px] font-semibold text-[#534D5B]">
                              {item.label}
                            </span>
                          </div>
                          <p className="sm:col-span-8 text-[14px] leading-[1.55] text-[#534D5B]/72">
                            {item.detail}
                          </p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Action Footer Controls */}
                <div className="pt-7 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {step > 0 && (
                      <button
                        type="button"
                        onClick={handleBack}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#F4F3EF] text-[#534D5B] text-[14px] font-medium hover:bg-[#534D5B]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ArrowLeft className="w-4 h-4 stroke-[1.8]" />
                        <span>{language === 'tr' ? 'Geri' : 'Back'}</span>
                      </button>
                    )}

                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleNext}
                      className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-[15px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                        isLast
                          ? 'bg-[#FFEA8A] text-[#534D5B] hover:bg-[#f7df71]'
                          : 'bg-[#534D5B] text-white hover:bg-[#413C48]'
                      }`}
                    >
                      <span>{current.nextLabel}</span>
                      <ArrowRight className="w-4 h-4 stroke-[1.9]" />
                    </motion.button>

                    {isLast && (
                      <button
                        type="button"
                        onClick={onStartProject}
                        className="inline-flex items-center gap-2 px-4 py-3 text-[14px] font-medium text-[#534D5B]/80 hover:text-[#534D5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>
                          {language === 'tr' ? 'Doğrudan Proje Başlat' : 'Start a Project Directly'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.8]" />
                      </button>
                    )}
                  </div>

                  {/* Mobile Step Dots (Static, clean progress indicator) */}
                  <div className="flex md:hidden items-center gap-2">
                    {slides.map((sl, idx) => (
                      <button
                        key={sl.stepNumber}
                        type="button"
                        onClick={() => setStep(idx)}
                        aria-label={`${sl.stepNumber} ${sl.tabLabel}`}
                        className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                          idx === step ? 'w-7 bg-[#534D5B]' : 'w-2 bg-[#534D5B]/25'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
