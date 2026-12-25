import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Check, Layers, RotateCcw } from 'lucide-react';
import { Language, ScopePreset } from '../types';
import { ScrollReveal } from './ScrollReveal';

interface ArchitectureBlueprintLabProps {
  language: Language;
  onStartWithPreset: (preset: ScopePreset) => void;
}

interface ArchScenario {
  id: string;
  index: string;
  presetType: string;
  title: { tr: string; en: string };
  summary: { tr: string; en: string };
  coreNodes: {
    id: string;
    label: { tr: string; en: string };
    sub: string;
    x: number;
    y: number;
  }[];
  defaultLayers: string[];
  stack: string[];
  tradeoffNote: { tr: string; en: string };
}

interface ToggleLayer {
  id: string;
  label: { tr: string; en: string };
  desc: { tr: string; en: string };
  latencyDelta: number;
  resilienceBoost: number;
  effortPoints: number;
}

const SCENARIOS: ArchScenario[] = [
  {
    id: 'erp-core',
    index: '01',
    presetType: 'custom-enterprise',
    title: { tr: 'Özel Operasyon & ERP Çekirdeği', en: 'Bespoke Operations & ERP Core' },
    summary: {
      tr: 'Saha, depo, onay akışı ve finansal kayıtları tek tip güvenli çekirdekte toplayan kurumsal mimari.',
      en: 'A unified, type-safe enterprise core consolidating field operations, approvals, and financial records.',
    },
    coreNodes: [
      { id: 'client', label: { tr: 'Web & Saha Arayüzü', en: 'Web & Field UI' }, sub: 'React + TS', x: 75, y: 120 },
      { id: 'api', label: { tr: 'İş Kuralı API', en: 'Domain API' }, sub: 'REST / RPC', x: 260, y: 120 },
      { id: 'db', label: { tr: 'İlişkisel Çekirdek', en: 'Relational Core' }, sub: 'PostgreSQL', x: 445, y: 120 },
    ],
    defaultLayers: ['rbac', 'audit', 'cicd'],
    stack: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Automated Audit'],
    tradeoffNote: {
      tr: 'Tek ve güçlü bir ilişkisel çekirdek, kurumsal veride tutarlılığı korurken mikroservis karmaşıklığını önler.',
      en: 'A single strong relational core guarantees transactional integrity without premature microservice overhead.',
    },
  },
  {
    id: 'saas-multi',
    index: '02',
    presetType: 'saas-product',
    title: { tr: 'Çok Kiracılı SaaS Platformu', en: 'Multi-Tenant SaaS Platform' },
    summary: {
      tr: 'Kiracı izolasyonu, abonelik faturalaması ve genişleyebilir API katmanıyla sıfırdan büyüyen SaaS temeli.',
      en: 'Cloud SaaS foundation engineered with strict tenant isolation, billing engines, and public API boundaries.',
    },
    coreNodes: [
      { id: 'client', label: { tr: 'Kiracı Uygulaması', en: 'Tenant App' }, sub: 'Edge SPA', x: 75, y: 120 },
      { id: 'api', label: { tr: 'Kiracı Ağ Geçidi', en: 'Tenant Gateway' }, sub: 'Scoped Auth', x: 260, y: 120 },
      { id: 'db', label: { tr: 'İzole Veri Katmanı', en: 'Isolated Store' }, sub: 'RLS / Sharded', x: 445, y: 120 },
    ],
    defaultLayers: ['rbac', 'queue', 'edge', 'observability'],
    stack: ['Multi-Tenant RLS', 'Billing Webhooks', 'Job Queues', 'Edge CDN', 'Telemetry'],
    tradeoffNote: {
      tr: 'Satır bazlı kiracı izolasyonu (RLS), yeni müşterileri saniyeler içinde devreye alırken veri sızıntısı riskini ortadan kaldırır.',
      en: 'Row-level tenant isolation onboards customers instantly while enforcing airtight data separation.',
    },
  },
  {
    id: 'event-api',
    index: '03',
    presetType: 'custom-enterprise',
    title: { tr: 'Gerçek Zamanlı Entegrasyon & API', en: 'Real-Time Integration & API Hub' },
    summary: {
      tr: 'Mevcut ERP, e-ticaret ve lojistik servislerini kesintisiz, tekrar denenebilir kuyruklarla birbirine bağlar.',
      en: 'Bridges legacy ERP, commerce, and logistics tools with idempotent queues and resilient webhooks.',
    },
    coreNodes: [
      { id: 'client', label: { tr: 'Dış Servisler', en: 'External Systems' }, sub: 'Webhooks', x: 75, y: 120 },
      { id: 'api', label: { tr: 'Orkestrasyon Motoru', en: 'Orchestrator' }, sub: 'Idempotent', x: 260, y: 120 },
      { id: 'db', label: { tr: 'Olay Defteri', en: 'Event Ledger' }, sub: 'Append-Only', x: 445, y: 120 },
    ],
    defaultLayers: ['queue', 'audit', 'observability'],
    stack: ['Idempotent Workers', 'Dead-Letter Queue', 'OpenAPI', 'Structured Logs'],
    tradeoffNote: {
      tr: 'Asenkron kuyruklar dış servis kesintilerini yutar; hiçbir sipariş veya mutabakat kaydı kaybolmaz.',
      en: 'Asynchronous queues absorb third-party outages so zero orders or reconciliations are ever dropped.',
    },
  },
  {
    id: 'design-web',
    index: '04',
    presetType: 'design-architecture',
    title: { tr: 'Tasarım Sistemi & Web Arayüzü', en: 'Design System & Interactive Web' },
    summary: {
      tr: 'Erişilebilir bileşen kütüphanesi, yüksek kare hızlı etkileşimler ve uzun ömürlü frontend mimarisi.',
      en: 'Accessible component libraries, silky 60fps interactions, and maintainable frontend architecture.',
    },
    coreNodes: [
      { id: 'client', label: { tr: 'Tasarım Tokenları', en: 'Design Tokens' }, sub: 'CSS / Figma', x: 75, y: 120 },
      { id: 'api', label: { tr: 'Bileşen Kitaplığı', en: 'UI Primitives' }, sub: 'A11y Ready', x: 260, y: 120 },
      { id: 'db', label: { tr: 'Canlı Uygulamalar', en: 'Live Products' }, sub: 'Web / Mobile', x: 445, y: 120 },
    ],
    defaultLayers: ['edge', 'cicd', 'observability'],
    stack: ['React 19', 'TypeScript', 'Tailwind Tokens', 'Three.js / Motion', 'Visual Tests'],
    tradeoffNote: {
      tr: 'Merkezi tasarım tokenları, ürün büyüdükçe tüm ekranların aynı görsel sessizliği ve tutarlılığı korumasını sağlar.',
      en: 'Centralized design tokens ensure every new screen inherits the exact same quiet consistency as products grow.',
    },
  },
];

const TOGGLE_LAYERS: ToggleLayer[] = [
  {
    id: 'rbac',
    label: { tr: 'Rol & Yetki Matrisi (RBAC)', en: 'Role & Access Control (RBAC)' },
    desc: { tr: 'Ekip, departman ve ekran bazlı granüler erişim denetimi.', en: 'Granular department and resource-level authorization.' },
    latencyDelta: 4,
    resilienceBoost: 16,
    effortPoints: 12,
  },
  {
    id: 'queue',
    label: { tr: 'Asenkron Kuyruk & Worker', en: 'Async Queue & Workers' },
    desc: { tr: 'Ağır raporları, e-postaları ve senkronizasyonları arka planda işler.', en: 'Offloads heavy reports, webhooks, and sync jobs reliably.' },
    latencyDelta: -18,
    resilienceBoost: 22,
    effortPoints: 14,
  },
  {
    id: 'audit',
    label: { tr: 'Değişmez Denetim İzi', en: 'Immutable Audit Trail' },
    desc: { tr: 'Kim, ne zaman, hangi kaydı değiştirdi — tam izlenebilirlik.', en: 'Complete tamper-evident log of every critical state change.' },
    latencyDelta: 5,
    resilienceBoost: 14,
    effortPoints: 10,
  },
  {
    id: 'edge',
    label: { tr: 'Önbellek & Edge Dağıtım', en: 'Cache & Edge Delivery' },
    desc: { tr: 'Sık okunan verileri milisaniyeler içinde kullanıcıya yakın sunar.', en: 'Serves hot reads in milliseconds close to global teams.' },
    latencyDelta: -26,
    resilienceBoost: 15,
    effortPoints: 11,
  },
  {
    id: 'observability',
    label: { tr: 'Gözlemlenebilirlik & Uyarı', en: 'Observability & Tracing' },
    desc: { tr: 'Hata izleme, performans metrikleri ve proaktif sağlık kontrolleri.', en: 'Structured tracing, latency telemetry, and proactive alerts.' },
    latencyDelta: 2,
    resilienceBoost: 18,
    effortPoints: 9,
  },
  {
    id: 'cicd',
    label: { tr: 'Otomatik Test & CI/CD Kapısı', en: 'Automated Test & CI/CD Gate' },
    desc: { tr: 'Her güncelleme canlıya çıkmadan otomatik regresyon testinden geçer.', en: 'Zero-downtime releases gated by automated regression suites.' },
    latencyDelta: 0,
    resilienceBoost: 15,
    effortPoints: 10,
  },
];

export const ArchitectureBlueprintLab: React.FC<ArchitectureBlueprintLabProps> = ({
  language,
  onStartWithPreset,
}) => {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [activeLayers, setActiveLayers] = useState<string[]>(SCENARIOS[0].defaultLayers);

  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  const handleSelectScenario = (next: ArchScenario) => {
    setScenarioId(next.id);
    setActiveLayers(next.defaultLayers);
  };

  const toggleLayer = (id: string) => {
    setActiveLayers((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Compute live architectural characteristics based on toggled layers
  const selectedObjects = TOGGLE_LAYERS.filter((l) => activeLayers.includes(l.id));
  const estLatency = Math.max(
    18,
    Math.min(110, 62 + selectedObjects.reduce((sum, l) => sum + l.latencyDelta, 0))
  );
  const resilienceScore = Math.min(
    99,
    42 + selectedObjects.reduce((sum, l) => sum + l.resilienceBoost, 0)
  );
  const modularityScore = Math.min(98, 52 + selectedObjects.length * 8);

  return (
    <div className="space-y-10">
      {/* Scenario Selector Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 hairline-t hairline-b divide-y sm:divide-y-0 sm:divide-x divide-[#534D5B]/10">
        {SCENARIOS.map((item) => {
          const active = item.id === scenario.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectScenario(item)}
              className={`relative text-left px-5 py-5 transition-colors cursor-pointer ${
                active ? 'bg-[#FFEA8A]/65' : 'bg-white hover:bg-[#F4F3EF]/70'
              }`}
            >
              <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/55">
                BLUEPRINT {item.index}
              </div>
              <div className="mt-1.5 font-display text-[15.5px] font-semibold text-[#534D5B] leading-snug">
                {item.title[language]}
              </div>
              {active && (
                <motion.div
                  layoutId="blueprint-scenario-indicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#534D5B]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Main Interactive Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Live Animated SVG Architectural Conduit Canvas */}
        <ScrollReveal className="lg:col-span-7 space-y-5">
          <div className="rounded-3xl bg-[#F4F3EF] hairline-all p-5 sm:p-7 overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 hairline-b">
              <div>
                <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                  {language === 'tr' ? 'CANLI MİMARİ AKIŞ ŞEMASI' : 'LIVE ARCHITECTURAL FLOW DIAGRAM'}
                </div>
                <h3 className="font-display text-[19px] font-semibold text-[#534D5B] mt-0.5">
                  {scenario.title[language]}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveLayers(scenario.defaultLayers)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#FFEA8A] text-[12px] font-medium text-[#534D5B] hairline-all transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{language === 'tr' ? 'Önerilen Düzen' : 'Recommended'}</span>
              </button>
            </div>

            {/* Interactive SVG Architecture Graph */}
            <div className="mt-5 w-full overflow-x-auto">
              <svg
                viewBox="0 0 560 270"
                className="w-full min-w-[460px] h-auto select-none"
                role="img"
                aria-label={scenario.title[language]}
              >
                {/* Subtle studio architectural grid */}
                <defs>
                  <pattern id="plunz-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                    <path
                      d="M 28 0 L 0 0 0 28"
                      fill="none"
                      stroke="#534D5B"
                      strokeOpacity="0.06"
                      strokeWidth="1"
                    />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="560" height="270" rx="18" fill="#FFFFFF" />
                <rect x="0" y="0" width="560" height="270" rx="18" fill="url(#plunz-grid)" />

                {/* Main horizontal conduits */}
                <line
                  x1="145"
                  y1="120"
                  x2="210"
                  y2="120"
                  stroke="#534D5B"
                  strokeWidth="2"
                  strokeOpacity="0.28"
                />
                <line
                  x1="350"
                  y1="120"
                  x2="415"
                  y2="120"
                  stroke="#534D5B"
                  strokeWidth="2"
                  strokeOpacity="0.28"
                />

                {/* Animated data packet pulses */}
                <motion.circle
                  r="4.5"
                  fill="#534D5B"
                  animate={{ cx: [145, 210], cy: [120, 120] }}
                  transition={{ duration: Math.max(0.7, estLatency / 45), repeat: Infinity, ease: 'linear' }}
                />
                <motion.circle
                  r="4.5"
                  fill="#FFEA8A"
                  stroke="#534D5B"
                  strokeWidth="1.5"
                  animate={{ cx: [350, 415], cy: [120, 120] }}
                  transition={{
                    duration: Math.max(0.7, estLatency / 45),
                    delay: 0.4,
                    repeat: Infinity,
                    ease: 'linear',
                  }}
                />

                {/* Top Guardrail Rail: RBAC, Edge, CI/CD */}
                {['edge', 'rbac', 'cicd'].map((layerId, idx) => {
                  const enabled = activeLayers.includes(layerId);
                  const lx = 86 + idx * 194;
                  const meta = TOGGLE_LAYERS.find((l) => l.id === layerId)!;
                  return (
                    <g
                      key={layerId}
                      onClick={() => toggleLayer(layerId)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={lx}
                        y1={56}
                        x2={lx}
                        y2={86}
                        stroke="#534D5B"
                        strokeDasharray="3 3"
                        strokeOpacity={enabled ? 0.45 : 0.12}
                        strokeWidth="1.5"
                      />
                      <rect
                        x={lx - 72}
                        y={20}
                        width="144"
                        height="36"
                        rx="10"
                        fill={enabled ? '#FFEA8A' : '#F4F3EF'}
                        stroke="#534D5B"
                        strokeOpacity={enabled ? 0.55 : 0.14}
                        strokeWidth="1.2"
                      />
                      <text
                        x={lx}
                        y={42}
                        textAnchor="middle"
                        fill="#534D5B"
                        fillOpacity={enabled ? 1 : 0.4}
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        {meta.label[language].slice(0, 19)}
                      </text>
                    </g>
                  );
                })}

                {/* Core 3 Architecture Nodes */}
                {scenario.coreNodes.map((node, idx) => {
                  const isCenter = idx === 1;
                  return (
                    <g key={node.id}>
                      <rect
                        x={node.x - 56}
                        y={node.y - 34}
                        width="140"
                        height="68"
                        rx="16"
                        fill={isCenter ? '#534D5B' : '#FFFFFF'}
                        stroke="#534D5B"
                        strokeOpacity={isCenter ? 1 : 0.25}
                        strokeWidth="1.5"
                      />
                      <text
                        x={node.x + 14}
                        y={node.y - 4}
                        textAnchor="middle"
                        fill={isCenter ? '#FFFFFF' : '#534D5B'}
                        fontSize="12"
                        fontWeight="600"
                        fontFamily="Plus Jakarta Sans, sans-serif"
                      >
                        {node.label[language]}
                      </text>
                      <text
                        x={node.x + 14}
                        y={node.y + 15}
                        textAnchor="middle"
                        fill={isCenter ? '#FFEA8A' : '#534D5B'}
                        fillOpacity={isCenter ? 0.95 : 0.55}
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="Rajdhani, sans-serif"
                        letterSpacing="1"
                      >
                        {node.sub.toUpperCase()}
                      </text>
                    </g>
                  );
                })}

                {/* Bottom Reliability Rail: Queue, Audit, Observability */}
                {['queue', 'audit', 'observability'].map((layerId, idx) => {
                  const enabled = activeLayers.includes(layerId);
                  const lx = 86 + idx * 194;
                  const meta = TOGGLE_LAYERS.find((l) => l.id === layerId)!;
                  return (
                    <g
                      key={layerId}
                      onClick={() => toggleLayer(layerId)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={lx}
                        y1={154}
                        x2={lx}
                        y2={208}
                        stroke="#534D5B"
                        strokeDasharray="3 3"
                        strokeOpacity={enabled ? 0.45 : 0.12}
                        strokeWidth="1.5"
                      />
                      <rect
                        x={lx - 72}
                        y={208}
                        width="144"
                        height="38"
                        rx="10"
                        fill={enabled ? '#FFEA8A' : '#F4F3EF'}
                        stroke="#534D5B"
                        strokeOpacity={enabled ? 0.55 : 0.14}
                        strokeWidth="1.2"
                      />
                      <text
                        x={lx}
                        y={231}
                        textAnchor="middle"
                        fill="#534D5B"
                        fillOpacity={enabled ? 1 : 0.4}
                        fontSize="10.5"
                        fontWeight="600"
                        fontFamily="Inter, sans-serif"
                      >
                        {meta.label[language].slice(0, 19)}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Live Simulated Architectural Metrics */}
            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white p-3.5 hairline-all">
                <div className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                  {language === 'tr' ? 'HEDEF YANIT' : 'TARGET LATENCY'}
                </div>
                <div className="mt-1 font-display text-[22px] font-semibold text-[#534D5B] tabular-nums">
                  ~{estLatency}ms
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3.5 hairline-all">
                <div className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                  {language === 'tr' ? 'DAYANIKLILIK' : 'RESILIENCE'}
                </div>
                <div className="mt-1 font-display text-[22px] font-semibold text-[#534D5B] tabular-nums">
                  {resilienceScore}/100
                </div>
              </div>
              <div className="rounded-2xl bg-white p-3.5 hairline-all">
                <div className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                  {language === 'tr' ? 'MODÜLERLİK' : 'MODULARITY'}
                </div>
                <div className="mt-1 font-display text-[22px] font-semibold text-[#534D5B] tabular-nums">
                  {modularityScore}/100
                </div>
              </div>
            </div>

            {/* Engineering Trade-off Note */}
            <div className="mt-4 p-4 rounded-2xl bg-white/85 hairline-all">
              <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? 'MİMARİ DENGE NOTU' : 'ARCHITECTURAL TRADE-OFF NOTE'}
              </div>
              <p className="mt-1.5 text-[14px] leading-relaxed text-[#534D5B]/80">
                {scenario.tradeoffNote[language]}
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Right: Interactive Layer Toggles + Stack + Scope Bridge */}
        <ScrollReveal delay={0.08} className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/55">
              <Layers className="w-3.5 h-3.5" />
              <span>
                {language === 'tr'
                  ? 'MİMARİ KATMANLARI AÇ / KAPAT'
                  : 'TOGGLE ARCHITECTURAL LAYERS'}
              </span>
            </div>
            <p className="mt-2 text-[14.5px] leading-relaxed text-[#534D5B]/70">
              {scenario.summary[language]}
            </p>
          </div>

          <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
            {TOGGLE_LAYERS.map((layer) => {
              const enabled = activeLayers.includes(layer.id);
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => toggleLayer(layer.id)}
                  className={`w-full py-3.5 px-3 text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                    enabled ? 'bg-[#FFEA8A]/30' : 'hover:bg-[#F4F3EF]/60'
                  }`}
                >
                  <div>
                    <div className="font-display text-[14.5px] font-semibold text-[#534D5B]">
                      {layer.label[language]}
                    </div>
                    <div className="text-[13px] text-[#534D5B]/65 mt-0.5 leading-snug">
                      {layer.desc[language]}
                    </div>
                  </div>
                  <span
                    className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      enabled
                        ? 'bg-[#534D5B] text-[#FFEA8A]'
                        : 'bg-white hairline-all text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5 stroke-[2.4]" />
                  </span>
                </button>
              );
            })}
          </div>

          {/* Stack summary + Action */}
          <div className="space-y-4">
            <div className="flex flex-wrap gap-1.5">
              {scenario.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 rounded-lg bg-[#F4F3EF] text-[12px] font-tech font-semibold tracking-[0.06em] text-[#534D5B]"
                >
                  {tech}
                </span>
              ))}
            </div>

            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              onClick={() => onStartWithPreset({ projectType: scenario.presetType })}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
            >
              <span>
                {language === 'tr'
                  ? 'Bu mimari kurguyla kapsam oluştur'
                  : 'Start scoping with this architecture'}
              </span>
              <ArrowUpRight className="w-4 h-4 stroke-[1.8]" />
            </motion.button>
          </div>
        </ScrollReveal>
      </div>
    </div>
  );
};
