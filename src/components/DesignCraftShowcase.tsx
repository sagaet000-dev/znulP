import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { ScrollReveal } from './ScrollReveal';

type DensityMode = 'compact' | 'editorial' | 'spacious';

interface SurfaceToken {
  hex: string;
  name: { tr: string; en: string };
  role: { tr: string; en: string };
  ink: string;
  contrastNote: string;
}

const SURFACE_TOKENS: SurfaceToken[] = [
  {
    hex: '#FFFFFF',
    name: { tr: 'Saf Stüdyo Beyazı', en: 'Pure Studio White' },
    role: { tr: 'Ana zemin ve yüksek okunabilirlik alanı', en: 'Primary editorial canvas & breathing room' },
    ink: '#534D5B',
    contrastNote: '8.1:1 · AAA',
  },
  {
    hex: '#F4F3EF',
    name: { tr: 'Sıcak Taş Grisi', en: 'Warm Stone Grey' },
    role: { tr: 'İkincil yüzeyler ve dokunsal blok ayrımı', en: 'Secondary tactile surfaces & architectural framing' },
    ink: '#534D5B',
    contrastNote: '7.2:1 · AAA',
  },
  {
    hex: '#FFEA8A',
    name: { tr: 'Pastel Güneş Sarısı', en: 'Soft Sun Yellow' },
    role: { tr: 'Mimari vurgu blokları ve seçili etkileşim odağı', en: 'Architectural accent horizons & active states' },
    ink: '#534D5B',
    contrastNote: '6.9:1 · AA+',
  },
  {
    hex: '#534D5B',
    name: { tr: 'Yumuşak Mürdüm Grisi', en: 'Soft Plum Grey' },
    role: { tr: 'Ana metin, kontrast ve birincil aksiyonlar', en: 'Primary typography, ink & decisive actions' },
    ink: '#FFFFFF',
    contrastNote: '8.1:1 · AAA',
  },
];

export const DesignCraftShowcase: React.FC<{ language: Language }> = ({ language }) => {
  const [motionToggle, setMotionToggle] = useState(false);
  const [selectedSurface, setSelectedSurface] = useState<SurfaceToken>(SURFACE_TOKENS[2]);
  const [density, setDensity] = useState<DensityMode>('editorial');

  const densityPadding =
    density === 'compact' ? 'p-3.5 gap-2' : density === 'spacious' ? 'p-6 gap-5' : 'p-5 gap-3.5';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Lab 01: Live Motion Physics Comparator */}
      <ScrollReveal className="rounded-3xl bg-white hairline-all p-6 sm:p-7 flex flex-col justify-between gap-6">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
              01 / MOTION PHYSICS
            </span>
            <button
              type="button"
              onClick={() => setMotionToggle((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFEA8A] hover:bg-[#f6dc6a] text-[12px] font-medium text-[#534D5B] transition-colors cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" />
              <span>{language === 'tr' ? 'Tetikle' : 'Trigger'}</span>
            </button>
          </div>
          <h3 className="mt-3 font-display text-[20px] font-semibold text-[#534D5B]">
            {language === 'tr' ? 'Yay fiziğini hissedin' : 'Feel the spring physics'}
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#534D5B]/65">
            {language === 'tr'
              ? 'Mekanik doğrusal hareket yerine doğal sönümlemeli fiziksel yaylar kullanırız.'
              : 'Instead of mechanical linear motion, we tune natural damped springs.'}
          </p>
        </div>

        <div className="space-y-4">
          {[
            {
              label: language === 'tr' ? 'Doğrusal (Standart)' : 'Linear (Robotic)',
              transition: { duration: 0.55, ease: 'linear' as const },
              dot: 'bg-[#534D5B]/35',
            },
            {
              label: language === 'tr' ? 'Yumuşak Eğri (Cubic)' : 'Cubic Ease',
              transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
              dot: 'bg-[#534D5B]/70',
            },
            {
              label: 'Plunz Spring',
              transition: { type: 'spring' as const, stiffness: 320, damping: 22, mass: 0.9 },
              dot: 'bg-[#534D5B] ring-4 ring-[#FFEA8A]',
            },
          ].map((track) => (
            <div key={track.label} className="space-y-1.5">
              <div className="flex justify-between text-[11.5px] font-tech font-semibold tracking-[0.06em] text-[#534D5B]/65">
                <span>{track.label.toUpperCase()}</span>
              </div>
              <div
                onClick={() => setMotionToggle((p) => !p)}
                className="h-9 rounded-xl bg-[#F4F3EF] px-2 flex items-center cursor-pointer"
              >
                <motion.div
                  animate={{ x: motionToggle ? 185 : 0 }}
                  transition={track.transition}
                  className={`w-5 h-5 rounded-full ${track.dot}`}
                />
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>

      {/* Lab 02: Surface & Contrast Token Inspector */}
      <ScrollReveal delay={0.08} className="rounded-3xl bg-white hairline-all p-6 sm:p-7 flex flex-col justify-between gap-6">
        <div>
          <span className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
            02 / SURFACE & CONTRAST
          </span>
          <h3 className="mt-3 font-display text-[20px] font-semibold text-[#534D5B]">
            {language === 'tr' ? '4 renkli disiplinli sistem' : 'Disciplined 4-tone palette'}
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#534D5B]/65">
            {language === 'tr'
              ? 'Herhangi bir yüzeye tıklayın ve tipografi kontrastını canlı test edin.'
              : 'Click any studio tone to inspect typography pairing and contrast.'}
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {SURFACE_TOKENS.map((tok) => {
              const active = tok.hex === selectedSurface.hex;
              return (
                <button
                  key={tok.hex}
                  type="button"
                  onClick={() => setSelectedSurface(tok)}
                  style={{ backgroundColor: tok.hex }}
                  aria-label={tok.name[language]}
                  className={`h-12 rounded-xl hairline-all transition-transform cursor-pointer flex items-end justify-center pb-1.5 ${
                    active ? 'ring-2 ring-[#534D5B] ring-offset-2 scale-105' : 'hover:scale-105'
                  }`}
                >
                  <span
                    style={{ color: tok.ink }}
                    className="font-tech text-[9.5px] font-bold tracking-[0.06em]"
                  >
                    {tok.hex}
                  </span>
                </button>
              );
            })}
          </div>

          <motion.div
            key={selectedSurface.hex}
            initial={{ opacity: 0.6, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2 }}
            style={{ backgroundColor: selectedSurface.hex, color: selectedSurface.ink }}
            className="rounded-2xl p-5 hairline-all space-y-2"
          >
            <div className="flex items-center justify-between font-tech text-[11px] font-bold tracking-[0.12em] opacity-75">
              <span>{selectedSurface.hex}</span>
              <span>WCAG {selectedSurface.contrastNote}</span>
            </div>
            <div className="font-display text-[17px] font-semibold">
              {selectedSurface.name[language]}
            </div>
            <p className="text-[13px] opacity-80 leading-snug">
              {selectedSurface.role[language]}
            </p>
          </motion.div>
        </div>
      </ScrollReveal>

      {/* Lab 03: Live Editorial Grid & Density Switcher */}
      <ScrollReveal delay={0.14} className="rounded-3xl bg-white hairline-all p-6 sm:p-7 flex flex-col justify-between gap-6">
        <div>
          <span className="font-tech text-[11px] font-bold tracking-[0.14em] text-[#534D5B]/50">
            03 / INTERFACE RHYTHM
          </span>
          <h3 className="mt-3 font-display text-[20px] font-semibold text-[#534D5B]">
            {language === 'tr' ? 'Yoğunluk ve nefes dengesi' : 'Density & breathing rhythm'}
          </h3>
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#534D5B]/65">
            {language === 'tr'
              ? 'Veri ağırlıklı ERP ekranlarıyla editoryal yüzeyler arasında ritmi hassasça ayarlarız.'
              : 'We tune spacing precisely between dense operational consoles and calm editorial views.'}
          </p>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F4F3EF]">
            {(
              [
                { id: 'compact', tr: 'Kompakt', en: 'Compact' },
                { id: 'editorial', tr: 'Editoryal', en: 'Editorial' },
                { id: 'spacious', tr: 'Ferah', en: 'Spacious' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDensity(opt.id)}
                className={`py-1.5 rounded-lg text-[12px] font-medium transition-colors cursor-pointer ${
                  density === opt.id
                    ? 'bg-[#534D5B] text-white'
                    : 'text-[#534D5B]/70 hover:text-[#534D5B]'
                }`}
              >
                {opt[language]}
              </button>
            ))}
          </div>

          {/* Live Morphing UI Specimen Card */}
          <motion.div
            layout
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className={`rounded-2xl bg-[#F4F3EF] hairline-all flex flex-col ${densityPadding}`}
          >
            <div className="flex items-center justify-between">
              <span className="font-tech text-[10.5px] font-bold tracking-[0.12em] text-[#534D5B]/55">
                SPECIMEN · {density.toUpperCase()}
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#534D5B]/60" />
            </div>
            <div className="font-display font-semibold text-[#534D5B] text-[15px] leading-snug">
              {language === 'tr' ? 'Sipariş & Onay Akışı #408' : 'Order & Approval Flow #408'}
            </div>
            <div className="flex items-center justify-between pt-2 hairline-t text-[12px] text-[#534D5B]/70">
              <span>{language === 'tr' ? 'Durum: Doğrulandı' : 'Status: Verified'}</span>
              <span className="px-2 py-0.5 rounded-md bg-[#FFEA8A] text-[#534D5B] font-tech font-bold text-[10.5px]">
                READY
              </span>
            </div>
          </motion.div>
        </div>
      </ScrollReveal>
    </div>
  );
};
