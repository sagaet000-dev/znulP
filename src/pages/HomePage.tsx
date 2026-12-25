import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { SiteContent } from '../data/content';
import { Language, PageId, ScopePreset } from '../types';
import { ProcessInteractive } from '../components/ProcessInteractive';
import { ServiceAccordion } from '../components/ServiceAccordion';
import { StudioWorkstationCanvas, WorkstationFocus } from '../components/StudioWorkstationCanvas';
import { ServerClusterCanvas } from '../components/ServerClusterCanvas';
import { StudioConsoleCanvas, TopologyMode } from '../components/StudioConsoleCanvas';
import { DomainScenariosSection } from '../components/DomainScenariosSection';
import { ArchitectureBlueprintLab } from '../components/ArchitectureBlueprintLab';
import { ProjectRhythmSimulator } from '../components/ProjectRhythmSimulator';
import { TechStackExplorer } from '../components/TechStackExplorer';
import { DesignCraftShowcase } from '../components/DesignCraftShowcase';
import { StudioFaqSection } from '../components/StudioFaqSection';
import { ScrollHairline, ScrollReveal } from '../components/ScrollReveal';

interface HomePageProps {
  content: SiteContent;
  language: Language;
  onNavigate: (page: PageId) => void;
  onStartWithPreset: (preset: ScopePreset) => void;
  onOpenArticle: (articleId: string) => void;
  onOpenIntro?: () => void;
  introOpen?: boolean;
}

const STRIP_MODES: WorkstationFocus[] = ['bespoke', 'saas', 'design'];

const TOPO_BUTTONS: { id: TopologyMode; tr: string; en: string }[] = [
  { id: 'modularity', tr: 'Modülerlik', en: 'Modularity' },
  { id: 'concurrency', tr: 'Eşzamanlı Yük', en: 'Concurrency' },
  { id: 'dataflow', tr: 'Veri Akışı', en: 'Data Flow' },
  { id: 'calm', tr: 'Sakin Denge', en: 'Calm Balance' },
];

export const HomePage: React.FC<HomePageProps> = ({
  content,
  language,
  onNavigate,
  onStartWithPreset,
  onOpenArticle,
  onOpenIntro,
  introOpen = false,
}) => {
  const [heroMode, setHeroMode] = useState<WorkstationFocus>('bespoke');
  const [activeServiceId, setActiveServiceId] = useState<string>('bespoke');
  const [capPulseNonce, setCapPulseNonce] = useState<number>(0);
  const [topologyMode, setTopologyMode] = useState<TopologyMode>('modularity');
  const [activePhilosophyIdx, setActivePhilosophyIdx] = useState<number>(0);

  // Scroll-tracked section refs -> drive all three 3D WebGL scenes smoothly at 60fps
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const servicesSectionRef = useRef<HTMLElement | null>(null);
  const processSectionRef = useRef<HTMLElement | null>(null);
  const topologySectionRef = useRef<HTMLElement | null>(null);

  const heroScrollValueRef = useRef<number>(0);
  const servicesScrollValueRef = useRef<number>(0.45);
  const processScrollValueRef = useRef<number>(0.5);
  const topologyScrollValueRef = useRef<number>(0.5);

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroSectionRef,
    offset: ['start start', 'end start'],
  });

  const { scrollYProgress: servicesScrollProgress } = useScroll({
    target: servicesSectionRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: processScrollProgress } = useScroll({
    target: processSectionRef,
    offset: ['start end', 'end start'],
  });

  const { scrollYProgress: topologyScrollProgress } = useScroll({
    target: topologySectionRef,
    offset: ['start end', 'end start'],
  });

  useEffect(() => {
    const u1 = heroScrollProgress.on('change', (v) => {
      heroScrollValueRef.current = v;
    });
    const u2 = servicesScrollProgress.on('change', (v) => {
      servicesScrollValueRef.current = v;
    });
    const u3 = processScrollProgress.on('change', (v) => {
      processScrollValueRef.current = v;
    });
    const u4 = topologyScrollProgress.on('change', (v) => {
      topologyScrollValueRef.current = v;
    });
    return () => {
      u1();
      u2();
      u3();
      u4();
    };
  }, [heroScrollProgress, servicesScrollProgress, processScrollProgress, topologyScrollProgress]);

  const heroCopyY = useTransform(heroScrollProgress, [0, 1], [0, -34]);
  const heroCopyOpacity = useTransform(heroScrollProgress, [0, 0.85], [1, 0.35]);

  const activeService =
    content.services.find((s) => s.id === activeServiceId) ?? content.services[0];

  return (
    <div>
      {/* 00. EDITORIAL HERO — Instant Above-the-Fold Studio Summary + Frameless 3D Workstation + Interactive #FFEA8A Horizon */}
      <section ref={heroSectionRef} className="relative overflow-hidden bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-10 sm:pb-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            <motion.div
              style={{ y: heroCopyY, opacity: heroCopyOpacity }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="font-tech text-[12.5px] font-bold tracking-[0.14em] text-[#534D5B]/60">
                {content.hero.kicker}
              </div>

              <h1 className="font-display font-semibold text-[#534D5B] text-[clamp(2.35rem,4.5vw,3.9rem)] leading-[1.05] tracking-[-0.036em] max-w-[15ch] [text-wrap:balance]">
                {content.hero.headline}
              </h1>

              <p className="text-[16px] sm:text-[18px] leading-[1.62] text-[#534D5B]/75 max-w-[50ch]">
                {content.hero.subtitle}
              </p>

              {/* At-a-glance 3-row plain-language studio summary so visitors understand immediately */}
              <div className="pt-1 divide-y divide-[#534D5B]/10 hairline-t hairline-b">
                {content.hero.summaryItems.map((row) => (
                  <div
                    key={row.label}
                    className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-3 items-baseline"
                  >
                    <span className="sm:col-span-4 font-display text-[13.5px] font-semibold text-[#534D5B]">
                      {row.label}
                    </span>
                    <span className="sm:col-span-8 text-[13.5px] leading-[1.55] text-[#534D5B]/72">
                      {row.text}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-3 sm:gap-4">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => onNavigate('scope')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#534D5B] text-white text-[15px] font-medium hover:bg-[#413C48] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{content.hero.primaryCta}</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.8]" />
                </motion.button>

                <button
                  type="button"
                  onClick={() => onNavigate('process')}
                  className="inline-flex items-center gap-1.5 px-4 py-3.5 text-[#534D5B]/80 hover:text-[#534D5B] text-[14.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{content.hero.secondaryCta}</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[1.6]" />
                </button>

                {onOpenIntro && (
                  <button
                    type="button"
                    onClick={onOpenIntro}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F4F3EF] hover:bg-[#FFEA8A]/70 text-[#534D5B] text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current stroke-[1.6]" />
                    <span>{content.hero.replayIntroLabel}</span>
                  </button>
                )}
              </div>
            </motion.div>

            {/* Right Frameless 3D Plunz Labs Craftsman Workstation resting seamlessly on the white page */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="w-full h-[380px] sm:h-[470px] lg:h-[530px]">
                <StudioWorkstationCanvas
                  language={language}
                  focusMode={heroMode}
                  onFocusModeChange={setHeroMode}
                  scrollProgressRef={heroScrollValueRef}
                  paused={introOpen}
                />
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bold Editorial #FFEA8A Architectural Strip — Click any pillar to switch the 3D Workstation display & hardware */}
        <div className="bg-[#FFEA8A]">
          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-9 sm:py-11">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x divide-[#534D5B]/15">
              {content.hero.yellowStripItems.map((item, idx) => {
                const linkedMode = STRIP_MODES[idx] ?? 'bespoke';
                const isSelected = heroMode === linkedMode;
                return (
                  <button
                    key={item.index}
                    type="button"
                    onClick={() => setHeroMode(linkedMode)}
                    className={`group text-left space-y-2 py-2 transition-opacity cursor-pointer ${
                      idx === 0 ? 'md:pr-10' : idx === 2 ? 'md:pl-10' : 'md:px-10'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/75">
                        {item.index} / {item.label}
                      </span>
                      <span
                        className={`font-tech text-[11px] font-bold tracking-[0.1em] transition-opacity ${
                          isSelected ? 'text-[#534D5B] opacity-100' : 'text-[#534D5B]/40 opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        {language === 'tr' ? '3B AKTİF' : '3D ACTIVE'}
                      </span>
                    </div>
                    <p className="font-display text-[15.5px] sm:text-[16.5px] font-semibold leading-[1.42] text-[#534D5B] group-hover:translate-x-0.5 transition-transform">
                      {item.value}
                    </p>
                    <p className="text-[13px] leading-[1.45] text-[#534D5B]/72">
                      {item.example}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 01 — REAL CAPABILITIES + SCROLL-ASSEMBLING 3D ARCHITECTURE */}
      <section ref={servicesSectionRef} className="py-24 sm:py-32 bg-white">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14 sm:mb-18">
            <ScrollReveal className="lg:col-span-7">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {content.homeSections.servicesIntroLabel}
              </div>
              <h2 className="mt-3.5 font-display text-[30px] sm:text-[44px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {content.homeSections.servicesIntroTitle}
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={0.08} className="lg:col-span-5 flex flex-col items-start lg:items-end justify-between gap-5">
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/70 lg:text-right max-w-md">
                {content.homeSections.servicesIntroBody}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#534D5B] hover:opacity-65 transition-opacity cursor-pointer"
              >
                <span>{content.homeSections.viewAllServices}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </ScrollReveal>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <ScrollReveal className="lg:col-span-5 lg:sticky lg:top-28">
              {/* Frameless 3D Compute Tower & Reference Display resting directly on the white page */}
              <div className="aspect-[4/3.6] w-full">
                <ServerClusterCanvas
                  activeServiceId={activeServiceId}
                  scrollProgressRef={servicesScrollValueRef}
                  pulseNonce={capPulseNonce}
                />
              </div>
              <div className="pt-4 hairline-t flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                    {activeService.techLabel}
                  </div>
                  <div className="font-display text-[15px] font-semibold text-[#534D5B] truncate">
                    {activeService.title}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {content.services.map((srv, i) => {
                    const active = srv.id === activeServiceId;
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => {
                          setActiveServiceId(srv.id);
                          setCapPulseNonce((n) => n + 1);
                        }}
                        className={`px-2.5 py-1 rounded-lg font-tech text-[11px] font-bold tracking-[0.1em] transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFEA8A] text-[#534D5B]'
                            : 'text-[#534D5B]/50 hover:bg-[#F4F3EF] hover:text-[#534D5B]'
                        }`}
                      >
                        0{i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
              <p className="mt-2.5 text-[12px] text-[#534D5B]/45">
                {language === 'tr'
                  ? 'Hizmet seçtikçe modüler sunucu kızakları ve referans ekranı harekete geçer'
                  : 'Select a capability to slide out the matching compute blade or swing the UI display'}
              </p>
            </ScrollReveal>

            <div className="lg:col-span-7">
              <ServiceAccordion
                services={content.services}
                expandHint={content.servicesPage.expandHint}
                collapseHint={content.servicesPage.collapseHint}
                startWithServiceLabel={content.servicesPage.startWithService}
                onStartWithPreset={onStartWithPreset}
                defaultOpenId="bespoke"
                onActiveServiceChange={setActiveServiceId}
                onPulseArchitecture={() => setCapPulseNonce((n) => n + 1)}
                compact
              />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 02 — INTERACTIVE 6-DOMAIN BESPOKE ENGINEERING SCENARIOS MATRIX */}
      <section className="py-24 sm:py-32 bg-[#F4F3EF]/55 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <ScrollReveal className="lg:col-span-7">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? '02 / SEKTÖREL & OPERASYONEL SENARYOLAR' : '02 / DOMAIN ENGINEERING SCENARIOS'}
              </div>
              <h2 className="mt-3.5 font-display text-[30px] sm:text-[42px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {language === 'tr'
                  ? 'Hazır paketlerin tıkandığı altı gerçek iş alanı.'
                  : 'Six operational domains where bespoke outgrows off-the-shelf.'}
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08} className="lg:col-span-5 lg:text-right">
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/70 max-w-md lg:ml-auto">
                {language === 'tr'
                  ? 'Her sektörde aynı sorun yaşanmaz. Aşağıdan bir alan seçerek tipik darboğazları ve terzi işi mimari yaklaşımımızı inceleyin.'
                  : 'Every industry carries distinct bottlenecks. Click any domain to inspect its failure modes and bespoke architecture.'}
              </p>
            </ScrollReveal>
          </div>

          <DomainScenariosSection language={language} onStartWithPreset={onStartWithPreset} />
        </div>
      </section>

      {/* SECTION 03 — INTERACTIVE SOFTWARE ARCHITECTURE BLUEPRINT SANDBOX */}
      <section className="py-24 sm:py-32 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
            <ScrollReveal className="lg:col-span-7">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? '03 / İNTERAKTİF MİMARİ TEZGÂHI' : '03 / INTERACTIVE ARCHITECTURE LAB'}
              </div>
              <h2 className="mt-3.5 font-display text-[30px] sm:text-[42px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {language === 'tr'
                  ? 'Kendi yazılım mimarinizi canlı katmanlarla kurgulayın.'
                  : 'Compose your system architecture layer by layer.'}
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08} className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/70 lg:text-right max-w-md">
                {language === 'tr'
                  ? 'Yetkilendirme, kuyruk, denetim izi veya önbellek katmanlarını açıp kapatın; gecikme, dayanıklılık ve veri akışının anlık değişimini izleyin.'
                  : 'Toggle RBAC, async queues, audit trails, and edge caches to watch latency, resilience, and data flow update live.'}
              </p>
            </ScrollReveal>
          </div>

          <ArchitectureBlueprintLab language={language} onStartWithPreset={onStartWithPreset} />
        </div>
      </section>

      {/* SECTION 04 — INTERACTIVE 4-STAGE PROCESS (SCROLL-SWEEPING 3D STAGE) */}
      <section ref={processSectionRef} className="py-24 sm:py-32 bg-[#F4F3EF] hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <ScrollReveal className="lg:col-span-7">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {content.homeSections.processIntroLabel}
              </div>
              <h2 className="mt-3.5 font-display text-[30px] sm:text-[42px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {content.homeSections.processIntroTitle}
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08} className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/70 lg:text-right max-w-md">
                {content.homeSections.processIntroBody}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('process')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#534D5B] hover:opacity-65 transition-opacity cursor-pointer"
              >
                <span>{content.homeSections.viewFullProcess}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </ScrollReveal>
          </div>

          <ProcessInteractive
            stages={content.processStages}
            scrollProgressRef={processScrollValueRef}
            labels={{
              deliverables: content.processPage.deliverablesLabel,
              communication: content.processPage.communicationLabel,
              ownership: content.processPage.ownershipLabel,
              rhythm: content.processPage.rhythmLabel,
            }}
          />
        </div>
      </section>

      {/* SECTION 05 — LIVE PROJECT RHYTHM & DELIVERY ROADMAP SIMULATOR */}
      <section className="py-24 sm:py-32 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <ScrollReveal className="lg:col-span-7">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? '05 / TESLİMAT RİTMİ SİMÜLATÖRÜ' : '05 / DELIVERY RHYTHM SIMULATOR'}
              </div>
              <h2 className="mt-3.5 font-display text-[30px] sm:text-[42px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {language === 'tr'
                  ? 'Kapsamınıza göre gerçekçi takvim ve ekip yapısı.'
                  : 'Realistic timeline and squad structure shaped by your scope.'}
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08} className="lg:col-span-5 lg:text-right">
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/70 max-w-md lg:ml-auto">
                {language === 'tr'
                  ? 'Sürgüleri hareket ettirin; keşif, mimari, geliştirme ve canlı geçiş aşamalarının nasıl dengelendiğini anında görün.'
                  : 'Adjust scope depth, integrations, and design craft to see how our four phases balance in real time.'}
              </p>
            </ScrollReveal>
          </div>

          <ProjectRhythmSimulator language={language} onStartWithPreset={onStartWithPreset} />
        </div>
      </section>

      {/* SECTION 06 — 3D KINETIC STUDIO TOPOLOGY + ENGINEERING STACK DECISION LEDGER */}
      <section ref={topologySectionRef} className="py-24 sm:py-32 bg-[#F4F3EF]/75 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 space-y-20">
          {/* Top Split: Interactive 3D Ceramic Lattice responding to scroll & cursor ripples */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <ScrollReveal className="lg:col-span-5 space-y-6">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? '06 / MÜHENDİSLİK TOPOLOJİSİ · 3B' : '06 / ENGINEERING TOPOLOGY · 3D'}
              </div>
              <h2 className="font-display text-[30px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {language === 'tr'
                  ? 'Yük altında sakin kalan, dokunsal sistem mühendisliği.'
                  : 'Systems engineered to stay calm under real-world load.'}
              </h2>
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/75">
                {language === 'tr'
                  ? 'Stüdyo kontrol konsolunun modlarını değiştirin; motorlu sürgülerin, pirinç düğmelerin ve canlı OLED telemetri ekranının anlık tepkisini 3B inceleyin.'
                  : 'Switch modes on our studio hardware deck to watch motorized faders, brass encoders, and the live OLED telemetry screen respond in 3D.'}
              </p>

              <div className="flex flex-wrap gap-2">
                {TOPO_BUTTONS.map((btn) => {
                  const active = topologyMode === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      onClick={() => setTopologyMode(btn.id)}
                      className={`px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer hairline-all ${
                        active
                          ? 'bg-[#FFEA8A] text-[#534D5B]'
                          : 'bg-white text-[#534D5B]/75 hover:bg-white hover:text-[#534D5B]'
                      }`}
                    >
                      {btn[language]}
                    </button>
                  );
                })}
              </div>
            </ScrollReveal>

            {/* Frameless 3D Studio Hardware Control Console resting seamlessly on the warm stone page */}
            <ScrollReveal delay={0.08} className="lg:col-span-7">
              <div className="aspect-[4/2.9] w-full">
                <StudioConsoleCanvas
                  mode={topologyMode}
                  scrollProgressRef={topologyScrollValueRef}
                />
              </div>
            </ScrollReveal>
          </div>

          <ScrollHairline />

          {/* Bottom: Interactive Tech Stack Decision Ledger */}
          <div>
            <ScrollReveal className="max-w-2xl mb-10">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? 'TEKNOLOJİ SEÇİM DEFTERİ' : 'TECHNOLOGY DECISION LEDGER'}
              </div>
              <h3 className="mt-3 font-display text-[26px] sm:text-[34px] font-semibold text-[#534D5B] leading-[1.14]">
                {language === 'tr'
                  ? 'Moda araçları değil, yıllarca ayakta kalan yığını seçiyoruz.'
                  : 'Proven foundations chosen for durability, not passing hype.'}
              </h3>
            </ScrollReveal>

            <TechStackExplorer language={language} />
          </div>
        </div>
      </section>

      {/* SECTION 07 — LIVE TACTILE INTERFACE & MOTION CRAFT SPECIMEN */}
      <section className="py-24 sm:py-32 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-14">
            <ScrollReveal className="lg:col-span-7">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? '07 / DOKUNSAL ARAYÜZ & HAREKET ZANAATI' : '07 / TACTILE INTERFACE & MOTION CRAFT'}
              </div>
              <h2 className="mt-3.5 font-display text-[30px] sm:text-[42px] font-semibold text-[#534D5B] leading-[1.1] tracking-[-0.032em]">
                {language === 'tr'
                  ? 'Sadece çalışması yetmez; kullanırken iyi hissettirmeli.'
                  : 'Software shouldn’t just function — it should feel effortless.'}
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08} className="lg:col-span-5 flex flex-col items-start lg:items-end gap-4">
              <p className="text-[15px] sm:text-[16px] leading-[1.7] text-[#534D5B]/70 lg:text-right max-w-md">
                {language === 'tr'
                  ? 'Yay fiziği, erişilebilir kontrast ve ekran yoğunluğu ayarlarını doğrudan aşağıdaki canlı örneklerde deneyimleyin.'
                  : 'Test our spring motion curves, surface contrast pairs, and responsive density live below.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('labs')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#534D5B] hover:opacity-65 transition-opacity cursor-pointer"
              >
                <span>{language === 'tr' ? 'Tüm Laboratuvarı Aç' : 'Open Full Studio Labs'}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </ScrollReveal>
          </div>

          <DesignCraftShowcase language={language} />
        </div>
      </section>

      {/* SECTION 08 — WHY PLUNZ LABS (CLICK-INTERACTIVE CRAFTSMANSHIP PRINCIPLES) */}
      <section className="py-24 sm:py-32 bg-[#F4F3EF]/55 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            <ScrollReveal className="lg:col-span-5 lg:sticky lg:top-28">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {content.homeSections.philosophyQuoteLabel}
              </div>
              <h2 className="mt-4 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14] tracking-[-0.03em]">
                {content.homeSections.philosophyHeadline}
              </h2>
              <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.72] text-[#534D5B]/70">
                {content.homeSections.philosophyBody}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('philosophy')}
                className="mt-8 inline-flex items-center gap-2 text-[14px] font-medium text-[#534D5B] hover:opacity-65 transition-opacity cursor-pointer"
              >
                <span>{content.homeSections.readPhilosophy}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </ScrollReveal>

            <div className="lg:col-span-7 divide-y divide-[#534D5B]/10 hairline-t hairline-b">
              {content.homeSections.philosophyPoints.map((pt, idx) => {
                const isActive = activePhilosophyIdx === idx;
                return (
                  <ScrollReveal key={pt.title} delay={idx * 0.07}>
                    <button
                      type="button"
                      onClick={() => setActivePhilosophyIdx(idx)}
                      className={`w-full text-left py-8 sm:py-9 px-4 -mx-4 rounded-2xl grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-baseline transition-colors duration-200 cursor-pointer ${
                        isActive ? 'bg-white shadow-xs' : 'hover:bg-white/60'
                      }`}
                    >
                      <div className="sm:col-span-2 flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full transition-colors ${
                            isActive ? 'bg-[#534D5B]' : 'bg-[#534D5B]/20'
                          }`}
                        />
                        <span className="font-tech text-[13px] font-semibold tracking-[0.12em] text-[#534D5B]/55 tabular-nums">
                          0{idx + 1}
                        </span>
                      </div>
                      <div className="sm:col-span-10">
                        <h3 className="font-display text-[20px] font-semibold text-[#534D5B] flex items-center justify-between gap-4">
                          <span>{pt.title}</span>
                          {isActive && (
                            <span className="font-tech text-[11px] font-bold tracking-[0.14em] px-2.5 py-0.5 rounded-md bg-[#FFEA8A] text-[#534D5B]">
                              {language === 'tr' ? 'SEÇİLİ' : 'ACTIVE'}
                            </span>
                          )}
                        </h3>
                        <p className="mt-2.5 text-[15px] leading-[1.7] text-[#534D5B]/75">
                          {pt.body}
                        </p>
                      </div>
                    </button>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09 — FULL 4-ESSAY STUDIO JOURNAL GRID */}
      <section className="py-24 sm:py-32 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 pb-12">
            <ScrollReveal>
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {content.homeSections.journalLabel}
              </div>
              <h2 className="mt-3 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.12] max-w-xl">
                {content.homeSections.journalTitle}
              </h2>
            </ScrollReveal>
            <ScrollReveal delay={0.08}>
              <button
                type="button"
                onClick={() => onNavigate('journal')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#534D5B] hover:opacity-65 transition-opacity self-start sm:self-end whitespace-nowrap cursor-pointer"
              >
                <span>{content.homeSections.viewAllJournal}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </ScrollReveal>
          </div>

          <ScrollHairline />

          <div className="grid grid-cols-1 md:grid-cols-2 divide-y divide-[#534D5B]/10 hairline-b">
            {content.articles.map((article, idx) => (
              <ScrollReveal key={article.id} delay={(idx % 2) * 0.08}>
                <article
                  onClick={() => onOpenArticle(article.id)}
                  className={`group py-10 sm:py-12 flex flex-col justify-between h-full cursor-pointer transition-colors hover:bg-[#F4F3EF]/55 px-2 sm:px-6 ${
                    idx % 2 === 1 ? 'md:border-l md:border-[#534D5B]/10' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2 text-[13px] text-[#534D5B]/55">
                      <span className="font-tech font-bold tracking-[0.08em] text-[#534D5B]/75">
                        0{idx + 1}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{article.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{article.readTime}</span>
                    </div>
                    <h3 className="mt-4 font-display text-[22px] sm:text-[25px] font-semibold text-[#534D5B] leading-[1.22] group-hover:translate-x-1 transition-transform duration-200">
                      {article.title}
                    </h3>
                    <p className="mt-3.5 text-[15px] leading-[1.7] text-[#534D5B]/70">
                      {article.excerpt}
                    </p>
                  </div>

                  <div className="mt-8">
                    <span className="inline-flex items-center gap-2 text-[14px] font-medium text-[#534D5B] group-hover:gap-3 transition-all">
                      <span>{content.journalPage.readArticle}</span>
                      <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                    </span>
                  </div>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 10 — ENGINEERING FAQ & RADICAL TRANSPARENCY */}
      <section className="py-24 sm:py-32 bg-[#F4F3EF]/60 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <ScrollReveal className="lg:col-span-4 lg:sticky lg:top-28">
              <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? '10 / ŞEFFAFLIK & SIK SORULANLAR' : '10 / ENGINEERING FAQ'}
              </div>
              <h2 className="mt-3.5 font-display text-[28px] sm:text-[38px] font-semibold text-[#534D5B] leading-[1.14] tracking-[-0.03em]">
                {language === 'tr'
                  ? 'Başlamadan önce merak edilen her şey, açık yanıtlarla.'
                  : 'Direct answers to the questions teams ask before starting.'}
              </h2>
              <p className="mt-4 text-[15px] leading-[1.7] text-[#534D5B]/70">
                {language === 'tr'
                  ? 'Kod mülkiyeti, NDA, mevcut sistem entegrasyonu ve çalışma modelimiz hakkında net cevaplar.'
                  : 'Clear posture on source code ownership, NDAs, legacy integrations, and our studio cadence.'}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="mt-7 inline-flex items-center gap-2 text-[14px] font-medium text-[#534D5B] hover:opacity-65 transition-opacity cursor-pointer"
              >
                <span>{language === 'tr' ? 'Farklı bir sorunuz mu var?' : 'Have another question?'}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </ScrollReveal>

            <div className="lg:col-span-8">
              <StudioFaqSection language={language} />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 — FULL-BLEED #FFEA8A ARCHITECTURAL CLOSING BAND */}
      <section className="bg-[#FFEA8A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 sm:py-28 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
          <ScrollReveal className="lg:col-span-8">
            <div className="font-tech text-[13px] font-bold tracking-[0.14em] text-[#534D5B]/65">
              {content.homeSections.closingLabel}
            </div>
            <h2 className="mt-4 font-display text-[30px] sm:text-[46px] font-semibold text-[#534D5B] leading-[1.08] tracking-[-0.032em] max-w-2xl">
              {content.homeSections.closingTitle}
            </h2>
            <p className="mt-5 text-[16px] sm:text-[17px] leading-[1.68] text-[#534D5B]/80 max-w-xl">
              {content.homeSections.closingBody}
            </p>
          </ScrollReveal>
          <ScrollReveal delay={0.1} className="lg:col-span-4 flex flex-wrap lg:flex-col items-start lg:items-end gap-3.5">
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onNavigate('scope')}
              className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#534D5B] text-white text-[15px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{content.homeSections.closingCta}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8]" />
            </motion.button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="inline-flex items-center gap-1.5 px-2 py-2 text-[#534D5B] text-[14px] font-medium hover:opacity-70 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <span>{content.homeSections.closingSecondary}</span>
              <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
            </button>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
};
