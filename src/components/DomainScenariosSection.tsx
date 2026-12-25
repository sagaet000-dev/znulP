import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Language, ScopePreset } from '../types';
import { ScrollReveal } from './ScrollReveal';

interface DomainScenariosSectionProps {
  language: Language;
  onStartWithPreset: (preset: ScopePreset) => void;
}

interface DomainItem {
  id: string;
  index: string;
  presetType: string;
  title: { tr: string; en: string };
  tag: { tr: string; en: string };
  bottleneck: { tr: string; en: string };
  bespokeApproach: { tr: string; en: string };
  modules: { tr: string[]; en: string[] };
  securityFocus: { tr: string; en: string };
}

const DOMAINS: DomainItem[] = [
  {
    id: 'operations',
    index: '01',
    presetType: 'custom-enterprise',
    title: { tr: 'Operasyon & Lojistik', en: 'Operations & Logistics' },
    tag: { tr: 'SAHA · STOK · SEVKİYAT', en: 'FIELD · INVENTORY · DISPATCH' },
    bottleneck: {
      tr: 'Birden fazla Excel tablosu, WhatsApp grupları ve birbirini görmeyen depo araçları arasında kaybolan sevkiyatlar ve geciken saha raporları.',
      en: 'Dispatches lost across disconnected spreadsheets, chat groups, and fragmented warehouse tools causing blind spots in real-time fulfillment.',
    },
    bespokeApproach: {
      tr: 'Saha ekibinin mobilden çevrimdışı çalışabildiği, merkez ofisin canlı rota, stok ve teslimat kanıtını tek ekrandan yönettiği sade operasyon çekirdeği.',
      en: 'An offline-resilient field companion paired with a unified dispatch control plane giving headquarters live stock, routing, and proof-of-delivery clarity.',
    },
    modules: {
      tr: ['Canlı sevkiyat & rota panosu', 'Barkod / QR depo hareketleri', 'Saha ekibi mobil görev akışı', 'ERP & kargo API senkronizasyonu'],
      en: ['Live dispatch & routing console', 'Barcode / QR stock ledger', 'Mobile field task workflows', 'ERP & carrier API synchronization'],
    },
    securityFocus: {
      tr: 'Şube/depo bazlı veri izolasyonu ve her stok hareketi için değişmez zaman damgalı kayıt.',
      en: 'Branch-level data partitioning with immutable timestamped ledgers for every stock movement.',
    },
  },
  {
    id: 'b2b-finance',
    index: '02',
    presetType: 'custom-enterprise',
    title: { tr: 'Finans & B2B Süreçler', en: 'Finance & B2B Workflows' },
    tag: { tr: 'ONAY · MUTABAKAT · BAYİ', en: 'APPROVALS · RECONCILIATION · DEALERS' },
    bottleneck: {
      tr: 'E-posta zincirlerinde bekleyen satın alma onayları, manuel bayi ekstreleri ve ay sonunda günler süren fatura mutabakatları.',
      en: 'Purchase approvals stalled in email threads, manual dealer statements, and multi-day month-end reconciliation bottlenecks.',
    },
    bespokeApproach: {
      tr: 'Çok kademeli yetkilendirme kuralları, otomatik mutabakat motoru ve bayilerin kendi sipariş/ekstrelerini izleyebildiği şeffaf B2B portalı.',
      en: 'Multi-tier approval engines, automated ledger reconciliation, and a self-serve B2B partner portal engineered around exact commercial rules.',
    },
    modules: {
      tr: ['Kademeli satın alma onay matrisi', 'Bayi sipariş & cari hesap portalı', 'Otomatik mutabakat & uyarı motoru', 'Muhasebe yazılımlarıyla çift yönlü entegrasyon'],
      en: ['Multi-tier approval matrix', 'Partner order & balance portal', 'Automated reconciliation engine', 'Bi-directional accounting bridges'],
    },
    securityFocus: {
      tr: 'Çift imzalı kritik işlem onayı, hassas veri maskeleme ve tam denetim izi (audit log).',
      en: 'Dual-approval gates on sensitive transactions, field-level encryption, and tamper-evident audit logs.',
    },
  },
  {
    id: 'healthcare',
    index: '03',
    presetType: 'custom-enterprise',
    title: { tr: 'Sağlık & Klinik Akışları', en: 'Healthcare & Clinical Ops' },
    tag: { tr: 'RANDEVU · TAKİP · KVKK', en: 'SCHEDULING · CARE FLOW · PRIVACY' },
    bottleneck: {
      tr: 'Karmaşık, yavaş ve mobil uyumsuz klinik ekranları; randevu çakışmaları ve hasta takip süreçlerinde kopuk iletişim.',
      en: 'Clunky legacy clinic interfaces, double-booked specialist calendars, and fragmented post-visit patient coordination.',
    },
    bespokeApproach: {
      tr: 'Hekim ve koordinatörlerin saniyeler içinde işlem yapabildiği, KVKK / GDPR veri minimizasyonu üzerine kurulu sakin ve hızlı klinik arayüzleri.',
      en: 'Calm, ultra-fast clinical workspaces built on privacy-by-design data minimization for clinicians, coordinators, and patients.',
    },
    modules: {
      tr: ['Çoklu uzman & oda randevu planlayıcı', 'Dijital onam ve ön değerlendirme formları', 'Otomatik hatırlatma & kontrol takibi', 'Rol bazlı erişim ve erişim loglaması'],
      en: ['Multi-specialist room scheduler', 'Digital intake & consent flows', 'Automated follow-up care plans', 'Strict role-scoped access logging'],
    },
    securityFocus: {
      tr: 'Kişisel sağlık verisi ayrıştırması, en az yetki ilkesi ve şifreli saklama.',
      en: 'Strict PII/PHI collection separation, least-privilege scopes, and encrypted storage boundaries.',
    },
  },
  {
    id: 'manufacturing',
    index: '04',
    presetType: 'custom-enterprise',
    title: { tr: 'Üretim & Kalite Kontrol', en: 'Manufacturing & QA' },
    tag: { tr: 'HAT · VARDİYA · BAKIM', en: 'LINE · SHIFTS · MAINTENANCE' },
    bottleneck: {
      tr: 'Kağıt formlara yazılan kalite kontrol ölçümleri, geç fark edilen makine duruşları ve vardiya devirlerinde kaybolan notlar.',
      en: 'Paper-based QA checklists, late detection of machine downtime, and critical handoff notes lost between factory shifts.',
    },
    bespokeApproach: {
      tr: 'Endüstriyel tabletlerde eldivenle bile rahat kullanılabilen, anlık fire/duruş görünürlüğü sunan sade üretim yürütme ve bakım arayüzleri.',
      en: 'High-contrast tablet-first shop-floor interfaces offering instant scrap/downtime visibility and structured preventive maintenance.',
    },
    modules: {
      tr: ['Tablet odaklı dijital kalite kontrol formları', 'Vardiya devir & duruş neden analizi', 'Periyodik bakım takvimi & yedek parça takibi', 'Lot / seri numarası geriye dönük izlenebilirlik'],
      en: ['Tablet-first digital QA inspections', 'Shift handoff & downtime analytics', 'Preventive maintenance & spare parts', 'End-to-end lot/serial traceability'],
    },
    securityFocus: {
      tr: 'Yerel ağ toleransı, operatör kartı/PIN hızlı doğrulaması ve kayıt bütünlüğü.',
      en: 'Local-network resilience, rapid operator shift authentication, and verifiable record integrity.',
    },
  },
  {
    id: 'education',
    index: '05',
    presetType: 'saas-product',
    title: { tr: 'Eğitim & Kurumsal Akademi', en: 'Education & Academies' },
    tag: { tr: 'İÇERİK · ÖLÇME · SERTİFİKA', en: 'CURRICULUM · ASSESSMENT · COHORTS' },
    bottleneck: {
      tr: 'Eski LMS şablonları içinde kaybolan öğrenciler, esnek olmayan sınav akışları ve kurum kimliğine uymayan hantal paneller.',
      en: 'Learners disengaging inside rigid legacy LMS templates, inflexible assessments, and cluttered instructor dashboards.',
    },
    bespokeApproach: {
      tr: 'Okumaya ve odaklanmaya saygılı, kohort bazlı ilerleme, etkileşimli alıştırmalar ve kurumunuza özel ölçme motoru barındıran eğitim platformları.',
      en: 'Distraction-free cohort learning environments with interactive exercises, custom grading rubrics, and verifiable completion flows.',
    },
    modules: {
      tr: ['Kohort & canlı oturum yönetimi', 'İnteraktif ödev ve rubrik değerlendirme', 'İlerleme analitiği & yönetici raporları', 'Doğrulanabilir dijital sertifika motoru'],
      en: ['Cohort & live session orchestration', 'Interactive assignments & rubrics', 'Progress analytics & mentor views', 'Verifiable digital credentialing'],
    },
    securityFocus: {
      tr: 'İçerik erişim koruması, oturum güvenliği ve kurum bazlı akademi izolasyonu.',
      en: 'Protected curriculum streaming, session integrity, and multi-organization academy isolation.',
    },
  },
  {
    id: 'saas-ventures',
    index: '06',
    presetType: 'saas-product',
    title: { tr: 'Yeni Nesil SaaS Girişimleri', en: 'Next-Gen SaaS Ventures' },
    tag: { tr: 'ÇOK KİRACILI · API · ÖLÇEK', en: 'MULTI-TENANT · API · SCALE' },
    bottleneck: {
      tr: 'Hızlı çıkarılmış ama ilk 100 kurumsal müşteride tıkanan MVP kod tabanları; dağınık abonelik mantığı ve yüksek teknik borç.',
      en: 'Rushed prototypes that fracture under the first hundred paying accounts due to tangled billing logic and unscalable schemas.',
    },
    bespokeApproach: {
      tr: 'İlk sürümden itibaren temiz kiracı mimarisi, net API sözleşmeleri, ekip davet/yetki akışları ve büyümeye hazır SaaS mühendisliği.',
      en: 'Production-grade SaaS architecture from v1: clean tenant boundaries, team onboarding, metered billing hooks, and developer-ready APIs.',
    },
    modules: {
      tr: ['Çok kiracılı çalışma alanı & davet akışı', 'Plan, kota ve faturalama entegrasyonu', 'Geliştirici API anahtarları & webhook’lar', 'Özelleştirilebilir raporlama ve dışa aktarım'],
      en: ['Multi-tenant workspaces & team invites', 'Plan limits, quotas & billing hooks', 'Developer API keys & webhooks', 'Exportable customer analytics'],
    },
    securityFocus: {
      tr: 'Kiracılar arası sıfır çapraz erişim, hız sınırlama (rate-limiting) ve güvenlik testleri.',
      en: 'Zero cross-tenant leakage guarantees, API rate-limiting, and automated security checks.',
    },
  },
];

export const DomainScenariosSection: React.FC<DomainScenariosSectionProps> = ({
  language,
  onStartWithPreset,
}) => {
  const [selectedId, setSelectedId] = useState<string>(DOMAINS[0].id);
  const active = DOMAINS.find((d) => d.id === selectedId) ?? DOMAINS[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left: Dense Interactive 6-Domain Grid */}
      <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 divide-y divide-[#534D5B]/10 hairline-t hairline-b">
        {DOMAINS.map((domain, idx) => {
          const isSelected = domain.id === active.id;
          return (
            <ScrollReveal key={domain.id} delay={idx * 0.04}>
              <button
                type="button"
                onClick={() => setSelectedId(domain.id)}
                className={`w-full text-left py-5 px-4 transition-colors duration-200 flex items-center justify-between gap-4 cursor-pointer ${
                  isSelected ? 'bg-[#FFEA8A]/65' : 'hover:bg-[#F4F3EF]/80'
                }`}
              >
                <div>
                  <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/55">
                    {domain.index} / {domain.tag[language]}
                  </div>
                  <div className="mt-1 font-display text-[17.5px] font-semibold text-[#534D5B]">
                    {domain.title[language]}
                  </div>
                </div>
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 transition-transform duration-200 ${
                    isSelected ? 'bg-[#534D5B] scale-110' : 'bg-[#534D5B]/20'
                  }`}
                />
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      {/* Right: Detailed Architectural Inspection Panel */}
      <div className="lg:col-span-7 lg:sticky lg:top-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-3xl bg-[#F4F3EF] hairline-all p-6 sm:p-9 space-y-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 hairline-b">
              <div>
                <div className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/55">
                  {active.index} · {active.tag[language]}
                </div>
                <h3 className="mt-2 font-display text-[26px] sm:text-[32px] font-semibold text-[#534D5B] leading-[1.12] tracking-[-0.03em]">
                  {active.title[language]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onStartWithPreset({ projectType: active.presetType })}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#534D5B] text-white text-[13px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{language === 'tr' ? 'Bu alanda başla' : 'Scope this domain'}</span>
                <ArrowUpRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            {/* Bottleneck vs Bespoke Contrast */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-2xl bg-white/75 p-5 hairline-all">
                <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                  {language === 'tr' ? 'TİPİK DARBOĞAZ' : 'COMMON BOTTLENECK'}
                </div>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#534D5B]/75">
                  {active.bottleneck[language]}
                </p>
              </div>
              <div className="rounded-2xl bg-white p-5 hairline-all">
                <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]">
                  {language === 'tr' ? 'PLUNZ LABS MİMARİSİ' : 'PLUNZ LABS ARCHITECTURE'}
                </div>
                <p className="mt-2.5 text-[14.5px] leading-[1.68] text-[#534D5B]">
                  {active.bespokeApproach[language]}
                </p>
              </div>
            </div>

            {/* Core Engineered Modules */}
            <div>
              <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50 mb-3.5">
                {language === 'tr' ? 'SIK İNŞA EDİLEN MODÜLLER' : 'TYPICAL ENGINEERED MODULES'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {active.modules[language].map((mod, i) => (
                  <div
                    key={mod}
                    className="px-4 py-3 rounded-xl bg-white hairline-all flex items-baseline gap-3 text-[14px] text-[#534D5B]"
                  >
                    <span className="font-tech text-[11px] font-bold text-[#534D5B]/45 tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{mod}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Security & Data Posture */}
            <div className="pt-5 hairline-t flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                  {language === 'tr' ? 'VERİ & GÜVENLİK YAKLAŞIMI' : 'SECURITY & DATA POSTURE'}
                </div>
                <p className="mt-1 text-[13.5px] text-[#534D5B]/80">
                  {active.securityFocus[language]}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
