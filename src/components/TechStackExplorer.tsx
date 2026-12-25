import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Language } from '../types';
import { ScrollReveal } from './ScrollReveal';

type StackCategory = 'all' | 'frontend' | 'backend' | 'infra' | 'quality';

interface TechDecision {
  id: string;
  name: string;
  category: Exclude<StackCategory, 'all'>;
  role: { tr: string; en: string };
  whyWeUse: { tr: string; en: string };
  whenWeAvoid: { tr: string; en: string };
}

const TECH_DECISIONS: TechDecision[] = [
  {
    id: 'ts',
    name: 'TypeScript',
    category: 'frontend',
    role: { tr: 'Uçtan Uca Tip Güvenliği', en: 'End-to-End Type Safety' },
    whyWeUse: {
      tr: 'API sözleşmelerinden veritabanı sorgularına kadar hataları kullanıcıya ulaşmadan derleme anında yakalar; ekip büyüdüğünde kod tabanını korkusuzca genişletmeyi sağlar.',
      en: 'Catches contract mismatches at compile time from database to UI, letting teams refactor boldly years after launch.',
    },
    whenWeAvoid: {
      tr: 'Tek seferlik küçük shell betikleri dışında neredeyse her projede standarttır.',
      en: 'Rarely skipped except for tiny throwaway shell utilities.',
    },
  },
  {
    id: 'react',
    name: 'React 19',
    category: 'frontend',
    role: { tr: 'Bileşen Mimarisi', en: 'Component Architecture' },
    whyWeUse: {
      tr: 'Karmaşık kurumsal panellerde öngörülebilir durum akışı, geniş ekosistem ve iç ekiplere devredildiğinde kolay işe alım/bakım avantajı sunar.',
      en: 'Predictable state flow for complex operational UIs and effortless long-term maintainability when handed over to internal teams.',
    },
    whenWeAvoid: {
      tr: 'Etkileşimsiz saf statik dokümantasyon sayfalarında gereksiz yük oluşturabilir.',
      en: 'Overkill for purely static documentation pages with zero interactive state.',
    },
  },
  {
    id: 'threejs',
    name: 'Three.js / WebGL',
    category: 'frontend',
    role: { tr: 'Dokunsal 3B & Görselleştirme', en: 'Tactile 3D & Visualization' },
    whyWeUse: {
      tr: 'Ürün konfigüratörleri, mekânsal veriler ve markaya özgün dokunsal hikâye anlatımı için ham WebGL performansını temiz mühendislikle sunar.',
      en: 'Brings tactile product configurators, spatial data views, and studio-grade lighting to the browser at crisp frame rates.',
    },
    whenWeAvoid: {
      tr: 'İçeriğe gerçek anlam katmayan, yalnızca süs amaçlı ağır sahnelerde kullanmayız.',
      en: 'Never used as meaningless decoration that slows down core workflows.',
    },
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    category: 'frontend',
    role: { tr: 'Tasarım Token Sistemi', en: 'Design Token System' },
    whyWeUse: {
      tr: 'Tipografi ölçeklerini, boşluk ritmini ve renk kurallarını kod içinde disiplinli biçimde kilitler; ölü CSS birikmesini engeller.',
      en: 'Locks spacing rhythm, typography scales, and color tokens directly in code with zero dead CSS bloat.',
    },
    whenWeAvoid: {
      tr: 'Mevcut köklü bir kurumsal CSS mimarisini bozmadan genişletmemiz gerektiğinde.',
      en: 'When extending a mature legacy enterprise CSS framework that must stay untouched.',
    },
  },
  {
    id: 'node',
    name: 'Node.js / Express',
    category: 'backend',
    role: { tr: 'API & İş Mantığı Katmanı', en: 'API & Domain Layer' },
    whyWeUse: {
      tr: 'Ön yüzle aynı dili (TypeScript) paylaşarak doğrulama şemalarını tek kaynaktan yönetmemizi ve I/O yoğun servislerde yüksek eşzamanlılık elde etmemizi sağlar.',
      en: 'Shares validation schemas directly with the frontend while delivering high concurrency for I/O-heavy enterprise APIs.',
    },
    whenWeAvoid: {
      tr: 'Yoğun CPU tabanlı bilimsel hesaplamalarda Python veya Go servisleriyle destekleriz.',
      en: 'Paired with Go or Python workers for heavy CPU-bound scientific or ML workloads.',
    },
  },
  {
    id: 'postgres',
    name: 'PostgreSQL',
    category: 'infra',
    role: { tr: 'İlişkisel Veri Çekirdeği', en: 'Relational Data Core' },
    whyWeUse: {
      tr: 'ACID tutarlılığı, satır bazlı güvenlik (RLS), JSONB esnekliği ve yıllarca kanıtlanmış performansıyla kurumsal verinin en güvenilir evidir.',
      en: 'ACID guarantees, row-level security (RLS), and rock-solid indexing make it our default home for mission-critical data.',
    },
    whenWeAvoid: {
      tr: 'Yalnızca gerçek zamanlı belge senkronizasyonu veya geçici oturum önbelleği gerektiğinde tamamlayıcı araçlar ekleriz.',
      en: 'Complemented by Firestore or Redis when real-time document sync or ephemeral caching is primary.',
    },
  },
  {
    id: 'firestore',
    name: 'Firebase / Firestore',
    category: 'infra',
    role: { tr: 'Gerçek Zamanlı Senkronizasyon', en: 'Real-Time Sync & Auth' },
    whyWeUse: {
      tr: 'Canlı iş birliği, anlık durum güncellemeleri ve hızlı güvenli kimlik doğrulama gereken uygulamalarda sunucu bakım yükünü sıfıra yaklaştırır.',
      en: 'Delivers instant live-sync listeners and hardened authentication without heavy operational overhead.',
    },
    whenWeAvoid: {
      tr: 'Karmaşık çoklu-tablo finansal mutabakat raporları ve ağır SQL analitiği gerektiğinde.',
      en: 'Avoided when complex multi-table SQL joins and heavy financial ledger reporting dominate.',
    },
  },
  {
    id: 'redis',
    name: 'Redis & Queues',
    category: 'backend',
    role: { tr: 'Önbellek & Arka Plan İşleri', en: 'Cache & Background Jobs' },
    whyWeUse: {
      tr: 'Hız sınırlama, tekrar denenebilir webhook kuyrukları ve ağır rapor üretimini ana kullanıcı akışından ayırarak arayüzü daima hızlı tutar.',
      en: 'Separates rate-limiting, retryable webhooks, and heavy exports from user-facing request latency.',
    },
    whenWeAvoid: {
      tr: 'Düşük hacimli ilk sürümlerde gereksiz ek altyapı bileşeni yaratmamak için.',
      en: 'Omitted in early low-traffic releases to keep operational surface lean.',
    },
  },
  {
    id: 'cloudrun',
    name: 'Docker & Cloud Run',
    category: 'infra',
    role: { tr: 'Taşınabilir Bulut Dağıtımı', en: 'Portable Cloud Runtime' },
    whyWeUse: {
      tr: 'Konteyner tabanlı taşınabilirlik sayesinde tek bir bulut sağlayıcısına kilitlenmeden otomatik ölçeklenen, temiz ve öngörülebilir üretim ortamları kurar.',
      en: 'Container portability prevents vendor lock-in while scaling effortlessly from zero to peak demand.',
    },
    whenWeAvoid: {
      tr: 'Müşterinin kendi şirket içi (on-premise) veri merkezi zorunluluğu varsa doğrudan oraya uyarlarız.',
      en: 'Adapted to client on-premise Kubernetes or private VPC setups when compliance mandates.',
    },
  },
  {
    id: 'zod',
    name: 'Schema Validation',
    category: 'backend',
    role: { tr: 'Sınır Doğrulama & Güvenlik', en: 'Boundary Validation' },
    whyWeUse: {
      tr: 'İstemciden veya dış API’lerden gelen her veriyi sınır kapısında kesin kurallarla doğrular; bozuk verinin veritabanına sızmasını imkânsız kılar.',
      en: 'Enforces strict runtime contracts at every API edge so malformed payloads never reach storage.',
    },
    whenWeAvoid: {
      tr: 'Hiçbir zaman atlamayız — güvenlik ve veri bütünlüğünün temelidir.',
      en: 'Never skipped — boundary validation is non-negotiable.',
    },
  },
  {
    id: 'testing',
    name: 'E2E & Contract Tests',
    category: 'quality',
    role: { tr: 'Otomatik Regresyon Güvencesi', en: 'Automated Regression Safety' },
    whyWeUse: {
      tr: 'Kritik ödeme, yetkilendirme ve iş akışı senaryolarını her dağıtım öncesi otomatik doğrulayarak “bir yeri düzeltirken diğerini bozma” döngüsünü kırar.',
      en: 'Verifies critical auth, billing, and business flows before every deploy to eliminate regressions.',
    },
    whenWeAvoid: {
      tr: 'Hızla atılacak deneysel keşif prototiplerinde test derinliğini ikinci faza bırakırız.',
      en: 'Deferred only during throwaway visual discovery prototypes.',
    },
  },
  {
    id: 'security',
    name: 'Zero-Trust & OWASP',
    category: 'quality',
    role: { tr: 'Varsayılan Güvenlik Disiplini', en: 'Security-by-Default Discipline' },
    whyWeUse: {
      tr: 'Sunucu tarafı yetki kontrolü, parametreli sorgular, rate-limiting ve gizli anahtar izolasyonunu projenin sonuna değil, ilk satırına yazarız.',
      en: 'Bakes server-side authorization, parameterized queries, rate limits, and secret hygiene into line one.',
    },
    whenWeAvoid: {
      tr: 'İstisnasız her projede zorunlu temel standarttır.',
      en: 'Mandatory across every single engagement without exception.',
    },
  },
];

const CATEGORIES: { id: StackCategory; label: { tr: string; en: string } }[] = [
  { id: 'all', label: { tr: 'Tümü', en: 'All' } },
  { id: 'frontend', label: { tr: 'Arayüz & 3B', en: 'Frontend & 3D' } },
  { id: 'backend', label: { tr: 'Arka Uç & API', en: 'Backend & API' } },
  { id: 'infra', label: { tr: 'Veri & Bulut', en: 'Data & Cloud' } },
  { id: 'quality', label: { tr: 'Kalite & Güvenlik', en: 'Quality & Security' } },
];

export const TechStackExplorer: React.FC<{ language: Language }> = ({ language }) => {
  const [category, setCategory] = useState<StackCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(TECH_DECISIONS[0].id);

  const visible =
    category === 'all'
      ? TECH_DECISIONS
      : TECH_DECISIONS.filter((item) => item.category === category);

  const selected = TECH_DECISIONS.find((t) => t.id === selectedId) ?? visible[0] ?? TECH_DECISIONS[0];

  return (
    <div className="space-y-8">
      {/* Category Filter Rail */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((cat) => {
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setCategory(cat.id);
                const nextList =
                  cat.id === 'all'
                    ? TECH_DECISIONS
                    : TECH_DECISIONS.filter((t) => t.category === cat.id);
                if (nextList.length > 0 && !nextList.some((t) => t.id === selectedId)) {
                  setSelectedId(nextList[0].id);
                }
              }}
              className={`px-4 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#534D5B] text-white'
                  : 'bg-[#F4F3EF] text-[#534D5B]/75 hover:bg-[#FFEA8A]/65 hover:text-[#534D5B]'
              }`}
            >
              {cat.label[language]}
            </button>
          );
        })}
      </div>

      {/* Dense Tech Grid + Decision Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {visible.map((tech, idx) => {
            const active = tech.id === selected.id;
            return (
              <ScrollReveal key={tech.id} delay={(idx % 6) * 0.03}>
                <button
                  type="button"
                  onClick={() => setSelectedId(tech.id)}
                  className={`w-full h-full text-left p-4 rounded-2xl transition-all duration-200 hairline-all cursor-pointer ${
                    active
                      ? 'bg-[#FFEA8A] text-[#534D5B] shadow-sm -translate-y-0.5'
                      : 'bg-white hover:bg-[#F4F3EF]/80 text-[#534D5B]'
                  }`}
                >
                  <div className="font-tech text-[10.5px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                    {tech.category.toUpperCase()}
                  </div>
                  <div className="mt-1.5 font-display text-[16px] font-semibold leading-snug">
                    {tech.name}
                  </div>
                  <div className="mt-1 text-[12px] text-[#534D5B]/65 leading-snug">
                    {tech.role[language]}
                  </div>
                </button>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Right: Engineering Decision Rationale Card */}
        <div className="lg:col-span-5">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="rounded-3xl bg-[#F4F3EF] hairline-all p-6 sm:p-8 space-y-6"
            >
              <div className="pb-5 hairline-b">
                <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                  {language === 'tr' ? 'TEKNOLOJİ KARAR DEFTERİ' : 'ENGINEERING DECISION LEDGER'}
                </div>
                <h3 className="mt-2 font-display text-[26px] font-semibold text-[#534D5B]">
                  {selected.name}
                </h3>
                <p className="mt-1 text-[14px] font-medium text-[#534D5B]/70">
                  {selected.role[language]}
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white hairline-all">
                  <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]">
                    {language === 'tr' ? 'NEDEN TERCİH EDERİZ?' : 'WHY WE CHOOSE IT'}
                  </div>
                  <p className="mt-2 text-[14.5px] leading-[1.68] text-[#534D5B]/80">
                    {selected.whyWeUse[language]}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-white/70 hairline-all">
                  <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/55">
                    {language === 'tr' ? 'NE ZAMAN KULLANMAYIZ?' : 'WHEN WE SKIP IT'}
                  </div>
                  <p className="mt-2 text-[14px] leading-[1.65] text-[#534D5B]/70">
                    {selected.whenWeAvoid[language]}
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
