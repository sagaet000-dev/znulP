import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus } from 'lucide-react';
import { Language } from '../types';
import { ScrollReveal } from './ScrollReveal';

type FaqCategory = 'all' | 'process' | 'ownership' | 'model';

interface FaqItem {
  id: string;
  category: Exclude<FaqCategory, 'all'>;
  q: { tr: string; en: string };
  a: { tr: string; en: string };
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'no-packaged-products',
    category: 'model',
    q: {
      tr: 'Plunz Labs’in satın alabileceğimiz hazır bir paket ürünü var mı?',
      en: 'Does Plunz Labs sell any ready-made packaged software products?',
    },
    a: {
      tr: 'Hayır. Şu an piyasaya sürülmüş bir paket ürün satmıyoruz. Odak noktamız kurumlar için sıfırdan terzi işi özel yazılımlar ve ölçeklenebilir SaaS sistemleri mühendisliğidir. Stüdyo bünyesindeki kendi SaaS girişimlerimiz ise hâlâ geliştirme ve Ar-Ge aşamasındadır.',
      en: 'No. We do not sell off-the-shelf packaged products. Our focus is crafting bespoke software and scalable SaaS architectures from scratch for partners, while our own internal SaaS ventures remain in active development.',
    },
  },
  {
    id: 'code-ownership',
    category: 'ownership',
    q: {
      tr: 'Geliştirilen yazılımın kaynak kodu ve sunucuları kime ait oluyor?',
      en: 'Who owns the source code, design assets, and cloud infrastructure?',
    },
    a: {
      tr: '%100 size aittir. İlk haftadan itibaren Git deposu, tasarım sistemi dosyaları ve bulut hesapları kurumunuzun mülkiyetinde yapılandırılır; bizi bıraktığınızda hiçbir lisans bağımlılığı veya kilitlenme yaşamazsınız.',
      en: '100% yours from week one. Git repositories, design files, and cloud environments are provisioned under your organization with zero proprietary lock-in.',
    },
  },
  {
    id: 'start-without-spec',
    category: 'process',
    q: {
      tr: 'Elimizde teknik şartname yok, sadece bir iş fikrimiz veya sorunumuz var. Başlayabilir miyiz?',
      en: 'We have a business bottleneck or idea, not a technical spec. Can we still start?',
    },
    a: {
      tr: 'Kesinlikle. Zaten 01. Dinleme & Analiz aşamamız tam bunun için vardır. Mevcut iş akışınızı birlikte haritalar, gereksiz karmaşıklığı ayıklar ve geliştirme öncesinde net bir kapsam + tıklanabilir prototip çıkarırız.',
      en: 'Absolutely — that is exactly what Stage 01 (Discovery & Analysis) is built for. We map your workflow together, trim unnecessary scope, and produce a clickable prototype before writing production code.',
    },
  },
  {
    id: 'team-direct',
    category: 'process',
    q: {
      tr: 'Proje boyunca doğrudan kodu yazan mühendislerle mi iletişim kuruyoruz?',
      en: 'Do we communicate directly with the engineers building our system?',
    },
    a: {
      tr: 'Evet. Arada aracı satış temsilcileri veya telefon oyunu oynayan katmanlar yoktur. Sistem mimarı ve kıdemli ürün ekibiyle doğrudan haftalık kısa demolarda ve yazılı ilerleme kanallarında buluşursunuz.',
      en: 'Yes. Zero middlemen or account-manager translation layers. You speak directly with the system architect and senior engineers building your product every week.',
    },
  },
  {
    id: 'security-nda',
    category: 'ownership',
    q: {
      tr: 'Gizlilik sözleşmesi (NDA) ve KVKK/veri güvenliği nasıl ele alınıyor?',
      en: 'How are NDAs, data privacy, and security handled?',
    },
    a: {
      tr: 'İlk teknik paylaşım öncesinde karşılıklı NDA imzalıyoruz. Mimari aşamasında veri minimizasyonu, rol bazlı erişim (RBAC), şifreli iletişim ve sunucu tarafı doğrulama ilkelerini projenin çekirdeğine işliyoruz.',
      en: 'We sign mutual NDAs before deep discovery. Security is built in from day one: data minimization, strict RBAC, encrypted transit/storage, and server-side boundary validation.',
    },
  },
  {
    id: 'legacy-integration',
    category: 'model',
    q: {
      tr: 'Mevcut ERP, muhasebe veya CRM araçlarımıza entegre olabilir misiniz?',
      en: 'Can new bespoke software integrate with our existing ERP or CRM?',
    },
    a: {
      tr: 'Evet. Sıfırdan her şeyi çöpe atmak yerine mevcut ERP, e-fatura, kargo veya CRM servislerinizle dayanıklı ve tekrar denenebilir API köprüleri kurarak kademeli modernizasyon yapabiliyoruz.',
      en: 'Yes. Rather than forcing risky rip-and-replace migrations, we build resilient API bridges and event queues that connect seamlessly to your existing ERP, billing, or CRM systems.',
    },
  },
  {
    id: 'post-launch',
    category: 'process',
    q: {
      tr: 'Proje canlıya çıktıktan sonra bakım ve yeni özellik süreci nasıl işliyor?',
      en: 'What happens after launch for maintenance and future iterations?',
    },
    a: {
      tr: 'İki temiz yol sunuyoruz: Dilerseniz detaylı teknik dokümantasyon ve kod devriyle kendi iç ekibinize teslim ediyoruz; dilerseniz esnek aylık geliştirme ve destek ritmiyle uzun vadeli teknoloji ortağınız olarak devam ediyoruz.',
      en: 'Two clean paths: seamless handover with complete documentation to your internal team, or an ongoing flexible engineering partnership for continuous evolution.',
    },
  },
  {
    id: 'pricing-structure',
    category: 'model',
    q: {
      tr: 'Bütçelendirme ve ödeme takvimi nasıl şeffaf tutuluyor?',
      en: 'How are budgeting and milestones kept transparent?',
    },
    a: {
      tr: 'Keşif ve mimari aşaması tamamlandığında kapsam netleşir; ardından her kilometre taşı çalışan ve test edilebilir teslimatlara bağlanır. Sürpriz ek maliyetler yerine önceden mutabık kalınan aşamalı planla ilerleriz.',
      en: 'Once Discovery & Architecture lock the blueprint, milestones are tied directly to working staging releases — predictable phases with zero surprise invoices.',
    },
  },
];

const FAQ_TABS: { id: FaqCategory; label: { tr: string; en: string } }[] = [
  { id: 'all', label: { tr: 'Tümü', en: 'All' } },
  { id: 'process', label: { tr: 'Süreç', en: 'Process' } },
  { id: 'ownership', label: { tr: 'Mülkiyet & Güvenlik', en: 'Ownership & Security' } },
  { id: 'model', label: { tr: 'Çalışma Modeli', en: 'Engagement Model' } },
];

export const StudioFaqSection: React.FC<{ language: Language }> = ({ language }) => {
  const [cat, setCat] = useState<FaqCategory>('all');
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);

  const visible = cat === 'all' ? FAQ_ITEMS : FAQ_ITEMS.filter((f) => f.category === cat);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {FAQ_TABS.map((tab) => {
          const active = cat === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCat(tab.id)}
              className={`px-4 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[#534D5B] text-white'
                  : 'bg-[#F4F3EF] text-[#534D5B]/75 hover:bg-[#FFEA8A]/65 hover:text-[#534D5B]'
              }`}
            >
              {tab.label[language]}
            </button>
          );
        })}
      </div>

      <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
        {visible.map((item, idx) => {
          const isOpen = openId === item.id;
          return (
            <ScrollReveal key={item.id} delay={idx * 0.03}>
              <div className={isOpen ? 'bg-[#F4F3EF]/50 transition-colors' : 'transition-colors'}>
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full py-6 px-4 text-left flex items-center justify-between gap-6 cursor-pointer group"
                >
                  <span className="flex items-baseline gap-4">
                    <span className="font-tech text-[12px] font-bold tracking-[0.12em] text-[#534D5B]/45 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <span className="font-display text-[17.5px] sm:text-[19px] font-semibold text-[#534D5B] group-hover:translate-x-0.5 transition-transform">
                      {item.q[language]}
                    </span>
                  </span>
                  <span
                    className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                      isOpen
                        ? 'bg-[#FFEA8A] text-[#534D5B]'
                        : 'text-[#534D5B]/60 group-hover:bg-[#F4F3EF]'
                    }`}
                  >
                    {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-7 sm:pl-14 max-w-3xl text-[15px] leading-[1.75] text-[#534D5B]/75">
                        {item.a[language]}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </ScrollReveal>
          );
        })}
      </div>
    </div>
  );
};
