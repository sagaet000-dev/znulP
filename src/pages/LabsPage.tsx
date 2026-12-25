import React, { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import { ArrowRight, FlaskConical } from 'lucide-react';
import { Language, PageId, ScopePreset } from '../types';
import { ScrollTopologyCanvas, TopologyMode } from '../components/ScrollTopologyCanvas';
import { ArchitectureBlueprintLab } from '../components/ArchitectureBlueprintLab';
import { DesignCraftShowcase } from '../components/DesignCraftShowcase';
import { ProjectRhythmSimulator } from '../components/ProjectRhythmSimulator';
import { ScrollReveal } from '../components/ScrollReveal';

interface LabsPageProps {
  language: Language;
  onNavigate: (page: PageId) => void;
  onStartWithPreset: (preset: ScopePreset) => void;
}

const TOPOLOGY_MODES: { id: TopologyMode; tr: string; en: string; descTr: string; descEn: string }[] = [
  {
    id: 'modularity',
    tr: 'Modülerlik',
    en: 'Modularity',
    descTr: 'Birbirinden bağımsız güncellenebilen, gevşek bağlı çekirdek modüller.',
    descEn: 'Loosely coupled core modules engineered to evolve independently.',
  },
  {
    id: 'concurrency',
    tr: 'Eşzamanlı Yük',
    en: 'Concurrency',
    descTr: 'Ani trafik dalgalarını soğuran asenkron kuyruk ve dağıtık denge.',
    descEn: 'Asynchronous queues and resilient load absorption under traffic peaks.',
  },
  {
    id: 'dataflow',
    tr: 'Veri Akışı',
    en: 'Data Flow',
    descTr: 'Doğrulanmış, izlenebilir ve deterministik tek yönlü veri hatları.',
    descEn: 'Validated, traceable, deterministic end-to-end data pipelines.',
  },
  {
    id: 'calm',
    tr: 'Sakin Denge',
    en: 'Calm Balance',
    descTr: 'Gereksiz karmaşıklıktan arındırılmış, yıllarca bakımı kolay mimari.',
    descEn: 'Minimal operational surface built for years of quiet reliability.',
  },
];

const RD_TRACKS = [
  {
    index: 'R&D 01',
    status: { tr: 'GELİŞTİRME AŞAMASINDA · İÇ ARAŞTIRMA', en: 'IN DEVELOPMENT · INTERNAL R&D' },
    title: {
      tr: 'Çok Kiracılı Operasyon & Onay Çekirdeği',
      en: 'Multi-Tenant Operations & Approval Core',
    },
    body: {
      tr: 'Orta ve büyük ekiplerin onay, yetki ve denetim izi ihtiyaçlarını her projede sıfırdan kurmak yerine tekrar kullanılabilir, şeffaf ve kurum içi barındırılabilir bir çekirdek mimari üzerinde çalışıyoruz.',
      en: 'Exploring reusable, self-hostable foundations for multi-tier approvals, RBAC boundaries, and tamper-evident audit ledgers.',
    },
    focus: ['PostgreSQL RLS', 'Event Audit', 'Zero Lock-In'],
  },
  {
    index: 'R&D 02',
    status: { tr: 'PROTOTİP AŞAMASINDA · SAAS GİRİŞİMİ', en: 'PROTOTYPING · INTERNAL SAAS VENTURE' },
    title: {
      tr: 'Sakin Ekip İletişimi & Proje Ritim Araçları',
      en: 'Calm Team Rhythm & Asynchronous Scoping',
    },
    body: {
      tr: 'Gürültülü bildirim yağmuru yerine yazılı karar kayıtları, haftalık sakin özetler ve ölçülü proje takibi sunan kendi SaaS girişimimizi kapalı stüdyo ortamında olgunlaştırıyoruz.',
      en: 'Quietly maturing an internal SaaS venture focused on written decision logs, calm weekly digests, and distraction-free delivery tracking.',
    },
    focus: ['Async First', 'TypeScript', 'Calm UX'],
  },
  {
    index: 'R&D 03',
    status: { tr: 'AKTİF LABORATUVAR · ARAYÜZ & 3B', en: 'ACTIVE LAB · INTERFACE & 3D' },
    title: {
      tr: 'Dokunsal WebGL & Fizik Tabanlı Arayüz Bileşenleri',
      en: 'Tactile WebGL & Physics-Driven UI Primitives',
    },
    body: {
      tr: 'Ağır video veya statik görseller yerine doğrudan tarayıcıda 60fps çalışan, düşük pil tüketimli, stüdyo ışıklı 3B yüzeyler ve erişilebilir yay fiziği bileşenleri üretiyoruz.',
      en: 'Crafting lightweight, accessible 60fps Three.js studio lighting setups and spring-physics primitives directly for the modern web.',
    },
    focus: ['Three.js PBR', 'Rigid-Body Math', '60fps Motion'],
  },
];

export const LabsPage: React.FC<LabsPageProps> = ({
  language,
  onNavigate,
  onStartWithPreset,
}) => {
  const [topologyMode, setTopologyMode] = useState<TopologyMode>('modularity');
  const topoSectionRef = useRef<HTMLElement | null>(null);
  const topoScrollRef = useRef<number>(0.5);

  const { scrollYProgress } = useScroll({
    target: topoSectionRef,
    offset: ['start end', 'end start'],
  });

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      topoScrollRef.current = v;
    });
  }, [scrollYProgress]);

  const activeTopo = TOPOLOGY_MODES.find((t) => t.id === topologyMode) ?? TOPOLOGY_MODES[0];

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
            <div className="inline-flex items-center gap-2 font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/55">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>{language === 'tr' ? 'PLUNZ LABS / İNTERAKTİF LABORATUVAR' : 'PLUNZ LABS / INTERACTIVE STUDIO LAB'}</span>
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.9rem)] font-semibold text-[#534D5B] leading-[1.07] tracking-[-0.036em]">
              {language === 'tr'
                ? 'Mimariyi, hareketi ve Ar-Ge izlerimizi canlı deneyin.'
                : 'Explore our architecture, motion craft, and active R&D live.'}
            </h1>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.68] text-[#534D5B]/70 max-w-2xl">
              {language === 'tr'
                ? 'Burada piyasaya sürülmüş paket ürünler değil; müşterilerimiz için inşa ettiğimiz mühendislik yaklaşımlarının canlı laboratuvar araçları ve geliştirme aşamasındaki kendi Ar-Ge izlerimiz yer alır.'
                : 'No off-the-shelf packaged products here — instead, hands-on engineering workbenches and transparent notes on our in-development internal R&D tracks.'}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Interactive 3D Ceramic Topology Workbench */}
      <section ref={topoSectionRef} className="py-18 sm:py-24 bg-[#F4F3EF]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <ScrollReveal>
              <div className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                01 / 3D TOPOLOGY MATRIX
              </div>
              <h2 className="mt-3 font-display text-[28px] sm:text-[36px] font-semibold text-[#534D5B] leading-[1.12] tracking-[-0.03em]">
                {language === 'tr'
                  ? 'Sistem yükünü 3 boyutlu seramik matriste hissedin.'
                  : 'Feel system architecture as a tactile 3D ceramic lattice.'}
              </h2>
              <p className="mt-3.5 text-[15px] leading-[1.7] text-[#534D5B]/75">
                {language === 'tr'
                  ? 'İmlecinizi 25 seramik sütun üzerinde gezdirin, tıklayarak dalga oluşturun veya aşağıdaki 4 mimari çalışma modunu değiştirin.'
                  : 'Sweep your cursor across the 25 ceramic columns, click to send ripples, or switch between 4 live architectural topologies.'}
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-2 gap-2.5">
              {TOPOLOGY_MODES.map((m) => {
                const active = m.id === topologyMode;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setTopologyMode(m.id)}
                    className={`p-4 rounded-2xl text-left transition-all cursor-pointer hairline-all ${
                      active
                        ? 'bg-[#FFEA8A] text-[#534D5B]'
                        : 'bg-white/85 hover:bg-white text-[#534D5B]/80'
                    }`}
                  >
                    <div className="font-display text-[15px] font-semibold">
                      {language === 'tr' ? m.tr : m.en}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="p-4 rounded-2xl bg-white/85 hairline-all text-[14px] text-[#534D5B]/80 leading-relaxed">
              {language === 'tr' ? activeTopo.descTr : activeTopo.descEn}
            </div>
          </div>

          <ScrollReveal delay={0.08} className="lg:col-span-7">
            <div className="aspect-[4/3.1] w-full rounded-3xl bg-white hairline-all overflow-hidden">
              <ScrollTopologyCanvas mode={topologyMode} scrollProgressRef={topoScrollRef} />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* Honest In-Development R&D Tracks (Zero Fake Launched Products) */}
      <section className="py-20 sm:py-28 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-14">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? '02 / STÜDYO AR-GE & SAAS İZLERİ' : '02 / STUDIO R&D & SAAS TRACKS'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.12] tracking-[-0.03em]">
              {language === 'tr'
                ? 'Geliştirme aşamasındaki araştırma başlıklarımız.'
                : 'Internal research directions currently in development.'}
            </h2>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {RD_TRACKS.map((track, idx) => (
              <ScrollReveal key={track.index} delay={idx * 0.08}>
                <div className="h-full rounded-3xl bg-[#F4F3EF]/75 hairline-all p-7 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]">
                        {track.index}
                      </span>
                      <span className="font-tech text-[10.5px] font-bold tracking-[0.1em] px-2.5 py-1 rounded-lg bg-[#FFEA8A] text-[#534D5B]">
                        {track.status[language]}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-[21px] font-semibold text-[#534D5B] leading-snug">
                      {track.title[language]}
                    </h3>
                    <p className="mt-3 text-[14.5px] leading-[1.7] text-[#534D5B]/75">
                      {track.body[language]}
                    </p>
                  </div>
                  <div className="pt-4 hairline-t flex flex-wrap gap-1.5">
                    {track.focus.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-1 rounded-lg bg-white hairline-all font-tech text-[11.5px] font-semibold tracking-[0.06em] text-[#534D5B]/75"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Blueprint Sandbox */}
      <section className="py-20 sm:py-28 bg-[#F4F3EF]/60 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-12">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? '03 / SİSTEM MİMARİSİ TEZGÂHI' : '03 / ARCHITECTURE SANDBOX'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.12]">
              {language === 'tr'
                ? 'Katmanları açıp kapatarak mimariyi canlı kurgulayın.'
                : 'Toggle system layers to shape your architecture live.'}
            </h2>
          </ScrollReveal>
          <ArchitectureBlueprintLab language={language} onStartWithPreset={onStartWithPreset} />
        </div>
      </section>

      {/* Tactile Interface & Motion Craft Specimen */}
      <section className="py-20 sm:py-28 bg-white hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-12">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? '04 / ARAYÜZ & HAREKET ZANAATI' : '04 / INTERFACE & MOTION CRAFT'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.12]">
              {language === 'tr'
                ? 'Mikro etkileşim ve yüzey disiplinini test edin.'
                : 'Test our motion physics and surface discipline firsthand.'}
            </h2>
          </ScrollReveal>
          <DesignCraftShowcase language={language} />
        </div>
      </section>

      {/* Project Rhythm Simulator */}
      <section className="py-20 sm:py-28 bg-[#F4F3EF] hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-12">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? '05 / TESLİMAT RİTMİ SİMÜLATÖRÜ' : '05 / DELIVERY RHYTHM SIMULATOR'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.12]">
              {language === 'tr'
                ? 'Projenizin aşama sürelerini anında görün.'
                : 'Preview your phased delivery cadence live.'}
            </h2>
          </ScrollReveal>
          <ProjectRhythmSimulator language={language} onStartWithPreset={onStartWithPreset} />
        </div>
      </section>

      {/* Yellow Closing Band */}
      <section className="bg-[#FFEA8A]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-18 sm:py-24 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <ScrollReveal className="max-w-xl">
            <h2 className="font-display text-[28px] sm:text-[40px] font-semibold text-[#534D5B] leading-[1.12]">
              {language === 'tr'
                ? 'Kendi sisteminizi birlikte kurgulayalım.'
                : 'Let’s architect your system together.'}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.68] text-[#534D5B]/80">
              {language === 'tr'
                ? 'Laboratuvar araçlarımızda denediğiniz yaklaşımları gerçek iş akışınıza uyarlamak için kısa bir kapsam özeti paylaşın.'
                : 'Share a quick scope brief to adapt these engineering patterns to your exact business workflow.'}
            </p>
          </ScrollReveal>
          <button
            type="button"
            onClick={() => onNavigate('scope')}
            className="inline-flex items-center justify-center gap-2.5 px-6 py-4 rounded-xl bg-[#534D5B] text-white text-[15px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{language === 'tr' ? 'Kapsam Sihirbazını Başlat' : 'Start Scope Builder'}</span>
            <ArrowRight className="w-4 h-4 stroke-[1.8]" />
          </button>
        </div>
      </section>
    </div>
  );
};
