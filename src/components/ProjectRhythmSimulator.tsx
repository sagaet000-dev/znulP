import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, ShieldCheck, Users } from 'lucide-react';
import { Language, ScopePreset } from '../types';
import { ScrollReveal } from './ScrollReveal';

interface ProjectRhythmSimulatorProps {
  language: Language;
  onStartWithPreset: (preset: ScopePreset) => void;
}

export const ProjectRhythmSimulator: React.FC<ProjectRhythmSimulatorProps> = ({
  language,
  onStartWithPreset,
}) => {
  // Interactive sliders (1..4)
  const [scopeDepth, setScopeDepth] = useState<number>(2); // 1: Odaklı MVP, 2: Çekirdek Sistem, 3: Çok Modüllü, 4: Kurumsal Platform
  const [integrations, setIntegrations] = useState<number>(2); // 0..4 external integrations
  const [designCraft, setDesignCraft] = useState<number>(2); // 1: Sade Sistem, 2: Özel Tasarım Sistemi, 3: Zengin İnteraktif / 3D
  const [pace, setPace] = useState<'steady' | 'focused'>('steady');

  // Authentic, grounded phase week estimates
  const paceMult = pace === 'focused' ? 0.85 : 1.0;
  const discoveryWeeks = Math.max(1, Math.round((1 + (scopeDepth >= 3 ? 1 : 0)) * paceMult));
  const architectureWeeks = Math.max(1, Math.round((1 + Math.ceil((scopeDepth + designCraft) / 3)) * paceMult));
  const buildWeeks = Math.max(3, Math.round((2 + scopeDepth * 2.2 + integrations * 0.85 + (designCraft === 3 ? 1.5 : 0)) * paceMult));
  const launchWeeks = Math.max(1, Math.round((1 + (scopeDepth >= 3 ? 1 : 0)) * paceMult));
  const totalWeeks = discoveryWeeks + architectureWeeks + buildWeeks + launchWeeks;

  const phases = [
    {
      id: 'discovery',
      label: language === 'tr' ? '01. Keşif' : '01. Discovery',
      weeks: discoveryWeeks,
      color: 'bg-[#534D5B]/20',
      textColor: 'text-[#534D5B]',
    },
    {
      id: 'architecture',
      label: language === 'tr' ? '02. Mimari' : '02. Architecture',
      weeks: architectureWeeks,
      color: 'bg-[#FFEA8A]',
      textColor: 'text-[#534D5B]',
    },
    {
      id: 'build',
      label: language === 'tr' ? '03. Geliştirme' : '03. Engineering',
      weeks: buildWeeks,
      color: 'bg-[#534D5B]',
      textColor: 'text-white',
    },
    {
      id: 'launch',
      label: language === 'tr' ? '04. Canlı & Devir' : '04. Launch',
      weeks: launchWeeks,
      color: 'bg-[#534D5B]/55',
      textColor: 'text-white',
    },
  ];

  const squadText =
    scopeDepth <= 2
      ? language === 'tr'
        ? '1 Sistem Mimarı · 1 Kıdemli Mühendis · 1 Ürün Tasarımcısı'
        : '1 System Architect · 1 Senior Engineer · 1 Product Designer'
      : language === 'tr'
      ? '1 Sistem Mimarı · 2 Kıdemli Mühendis · 1 Arayüz & Tasarım Uzmanı'
      : '1 System Architect · 2 Senior Engineers · 1 Interface & Design Engineer';

  const scopeLabels =
    language === 'tr'
      ? ['Odaklı İlk Sürüm', 'Çekirdek İş Sistemi', 'Çok Modüllü Operasyon', 'Geniş Kurumsal Platform']
      : ['Focused First Release', 'Core Business System', 'Multi-Module Operations', 'Full Enterprise Platform'];

  const designLabels =
    language === 'tr'
      ? ['Temiz İşlevsel Arayüz', 'Özel Tasarım Sistemi', 'İleri İnteraktif / 3B Deneyim']
      : ['Clean Functional UI', 'Bespoke Design System', 'Rich Interactive / 3D Craft'];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* Left: Tactile Interactive Controls */}
      <ScrollReveal className="lg:col-span-5 space-y-6 rounded-3xl bg-white hairline-all p-6 sm:p-8">
        <div>
          <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
            {language === 'tr' ? 'PROJE PARAMETRELERİ' : 'PROJECT PARAMETERS'}
          </div>
          <h3 className="mt-1.5 font-display text-[22px] font-semibold text-[#534D5B]">
            {language === 'tr' ? 'Kapsam ritmini canlı simüle edin' : 'Simulate your delivery rhythm live'}
          </h3>
        </div>

        {/* Control 1: Scope Depth */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="sim-scope" className="text-[13.5px] font-medium text-[#534D5B]">
              {language === 'tr' ? 'Kapsam Derinliği' : 'Scope Depth'}
            </label>
            <span className="font-tech text-[12px] font-bold tracking-[0.08em] text-[#534D5B]/75">
              {scopeLabels[scopeDepth - 1]}
            </span>
          </div>
          <input
            id="sim-scope"
            type="range"
            min={1}
            max={4}
            step={1}
            value={scopeDepth}
            onChange={(e) => setScopeDepth(Number(e.target.value))}
            className="w-full accent-[#534D5B] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] font-tech text-[#534D5B]/45">
            <span>01</span>
            <span>02</span>
            <span>03</span>
            <span>04</span>
          </div>
        </div>

        {/* Control 2: Integrations */}
        <div className="space-y-2.5 pt-3 hairline-t">
          <div className="flex items-baseline justify-between gap-2">
            <label htmlFor="sim-int" className="text-[13.5px] font-medium text-[#534D5B]">
              {language === 'tr' ? 'Dış Sistem Entegrasyonu (ERP, Ödeme, API)' : 'External Integrations (ERP, Billing, APIs)'}
            </label>
            <span className="font-tech text-[13px] font-bold text-[#534D5B] tabular-nums">
              {integrations === 0
                ? language === 'tr'
                  ? 'Bağımsız'
                  : 'Standalone'
                : `${integrations} ${language === 'tr' ? 'Servis' : 'Systems'}`}
            </span>
          </div>
          <input
            id="sim-int"
            type="range"
            min={0}
            max={4}
            step={1}
            value={integrations}
            onChange={(e) => setIntegrations(Number(e.target.value))}
            className="w-full accent-[#534D5B] cursor-pointer"
          />
        </div>

        {/* Control 3: Interface Craft */}
        <div className="space-y-2.5 pt-3 hairline-t">
          <div className="text-[13.5px] font-medium text-[#534D5B]">
            {language === 'tr' ? 'Arayüz & Tasarım Düzeyi' : 'Interface & Design Depth'}
          </div>
          <div className="grid grid-cols-1 gap-2">
            {[1, 2, 3].map((lvl) => {
              const active = designCraft === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDesignCraft(lvl)}
                  className={`px-3.5 py-2.5 rounded-xl text-left text-[13px] font-medium transition-colors flex items-center justify-between cursor-pointer ${
                    active
                      ? 'bg-[#FFEA8A] text-[#534D5B]'
                      : 'bg-[#F4F3EF]/80 text-[#534D5B]/75 hover:bg-[#F4F3EF]'
                  }`}
                >
                  <span>{designLabels[lvl - 1]}</span>
                  <span className="font-tech text-[11px] font-bold opacity-60">0{lvl}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Control 4: Delivery Cadence */}
        <div className="space-y-2.5 pt-3 hairline-t">
          <div className="text-[13.5px] font-medium text-[#534D5B]">
            {language === 'tr' ? 'Çalışma Temposu' : 'Delivery Cadence'}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setPace('steady')}
              className={`py-2.5 px-3 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                pace === 'steady'
                  ? 'bg-[#534D5B] text-white'
                  : 'bg-[#F4F3EF] text-[#534D5B]/75 hover:text-[#534D5B]'
              }`}
            >
              {language === 'tr' ? 'Dengeli Sprint' : 'Steady Sprints'}
            </button>
            <button
              type="button"
              onClick={() => setPace('focused')}
              className={`py-2.5 px-3 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                pace === 'focused'
                  ? 'bg-[#534D5B] text-white'
                  : 'bg-[#F4F3EF] text-[#534D5B]/75 hover:text-[#534D5B]'
              }`}
            >
              {language === 'tr' ? 'Yoğun Lansman' : 'Focused Launch'}
            </button>
          </div>
        </div>
      </ScrollReveal>

      {/* Right: Animated Live Roadmap & Squad Output */}
      <ScrollReveal delay={0.08} className="lg:col-span-7 space-y-6">
        <div className="rounded-3xl bg-white hairline-all p-6 sm:p-9 space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-6 hairline-b">
            <div>
              <div className="font-tech text-[12px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? 'TAHMİNİ TESLİM RİTMİ' : 'ESTIMATED DELIVERY RHYTHM'}
              </div>
              <div className="mt-1.5 flex items-baseline gap-2.5">
                <motion.span
                  key={totalWeeks}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-display text-[40px] sm:text-[48px] font-semibold text-[#534D5B] leading-none tabular-nums"
                >
                  {totalWeeks}–{totalWeeks + 2}
                </motion.span>
                <span className="font-display text-[18px] text-[#534D5B]/70">
                  {language === 'tr' ? 'Hafta' : 'Weeks'}
                </span>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <div className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
                {language === 'tr' ? 'CANLI DEMO SIKLIĞI' : 'STAGING DEMO CADENCE'}
              </div>
              <div className="mt-1 text-[14.5px] font-medium text-[#534D5B]">
                {language === 'tr' ? 'Her Cuma çalışan sürüm' : 'Working staging release every Friday'}
              </div>
            </div>
          </div>

          {/* Animated Visual 4-Phase Gantt Bar */}
          <div className="space-y-4">
            <div className="flex w-full h-11 rounded-2xl overflow-hidden gap-1 bg-[#F4F3EF] p-1">
              {phases.map((p) => (
                <motion.div
                  key={p.id}
                  layout
                  transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  style={{ flexGrow: p.weeks }}
                  className={`rounded-xl flex items-center justify-center px-2 text-[11.5px] font-tech font-bold tracking-[0.06em] whitespace-nowrap overflow-hidden ${p.color} ${p.textColor}`}
                >
                  {p.weeks}
                  {language === 'tr' ? 'h' : 'w'}
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {phases.map((p) => (
                <div key={p.id} className="p-3.5 rounded-2xl bg-[#F4F3EF]/75 hairline-all">
                  <div className="font-tech text-[11px] font-bold tracking-[0.1em] text-[#534D5B]/55">
                    {p.label.toUpperCase()}
                  </div>
                  <div className="mt-1 font-display text-[18px] font-semibold text-[#534D5B] tabular-nums">
                    {p.weeks} {language === 'tr' ? 'Hafta' : p.weeks === 1 ? 'Week' : 'Weeks'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Squad, Transparency & Handoff Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#F4F3EF]/60 space-y-2">
              <Users className="w-4 h-4 text-[#534D5B]/65 stroke-[1.75]" />
              <div className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                {language === 'tr' ? 'ÖNERİLEN ÇEKİRDEK EKİP' : 'RECOMMENDED SQUAD'}
              </div>
              <p className="text-[13px] leading-snug text-[#534D5B]">{squadText}</p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F3EF]/60 space-y-2">
              <Calendar className="w-4 h-4 text-[#534D5B]/65 stroke-[1.75]" />
              <div className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                {language === 'tr' ? 'İLK ÇALIŞAN PROTOTİP' : 'FIRST CLICKABLE PROTOTYPE'}
              </div>
              <p className="text-[13px] leading-snug text-[#534D5B]">
                {language === 'tr'
                  ? `${discoveryWeeks + 1}. haftada canlı inceleme`
                  : `Live review by week ${discoveryWeeks + 1}`}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-[#F4F3EF]/60 space-y-2">
              <ShieldCheck className="w-4 h-4 text-[#534D5B]/65 stroke-[1.75]" />
              <div className="font-tech text-[11px] font-bold tracking-[0.12em] text-[#534D5B]/50">
                {language === 'tr' ? 'KOD & ALTYAPI' : 'OWNERSHIP'}
              </div>
              <p className="text-[13px] leading-snug text-[#534D5B]">
                {language === 'tr'
                  ? '%100 Git erişimi ve tam fikri mülkiyet'
                  : '100% Git access & full IP ownership'}
              </p>
            </div>
          </div>

          <div className="pt-4 hairline-t flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-[13px] text-[#534D5B]/60 max-w-md">
              {language === 'tr'
                ? 'Bu simülasyon yol gösterici bir çerçevedir; kesin takvim ilk keşif görüşmesinde netleşir.'
                : 'This simulation is a transparent guideline; exact milestones are locked during Discovery.'}
            </p>
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() =>
                onStartWithPreset({
                  projectType: scopeDepth >= 3 ? 'custom-enterprise' : 'saas-product',
                })
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{language === 'tr' ? 'Bu ritimle proje başlat' : 'Start with this rhythm'}</span>
              <ArrowRight className="w-4 h-4 stroke-[1.8]" />
            </motion.button>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
};
