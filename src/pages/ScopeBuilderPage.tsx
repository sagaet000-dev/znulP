import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Copy, Loader2, RotateCcw, Send } from 'lucide-react';
import { SiteContent } from '../data/content';
import { Language, ScopePreset } from '../types';
import { PlunzMark } from '../components/PlunzLogo';

interface ScopeBuilderPageProps {
  content: SiteContent;
  language: Language;
  preset: ScopePreset | null;
  onClearPreset: () => void;
  onShowToast: (title: string, description: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ScopeBuilderPage: React.FC<ScopeBuilderPageProps> = ({
  content,
  language,
  preset,
  onClearPreset,
  onShowToast,
}) => {
  const sb = content.scopeBuilder;

  const [step, setStep] = useState<number>(1);
  const [projectType, setProjectType] = useState<string>(preset?.projectType ?? '');
  const [platforms, setPlatforms] = useState<string[]>(preset?.platforms ?? []);
  const [timeline, setTimeline] = useState<string>('');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    if (preset?.projectType) {
      setProjectType(preset.projectType);
      setStep(2);
      setSubmittedRef(null);
      onClearPreset();
    }
  }, [preset, onClearPreset]);

  const togglePlatform = (id: string) => {
    setError(null);
    setPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedTypeObj = useMemo(
    () => sb.projectTypes.find((t) => t.id === projectType) ?? null,
    [sb.projectTypes, projectType]
  );

  const selectedPlatformObjs = useMemo(
    () => sb.platforms.filter((p) => platforms.includes(p.id)),
    [sb.platforms, platforms]
  );

  const selectedTimelineObj = useMemo(
    () => sb.timelines.find((t) => t.id === timeline) ?? null,
    [sb.timelines, timeline]
  );

  const generatePlainBrief = () => {
    const lines = [
      `PLUNZ LABS — ${sb.briefCard.title.toUpperCase()}`,
      '----------------------------------------',
      `${sb.briefCard.typeLabel}: ${selectedTypeObj ? selectedTypeObj.title : '-'}`,
      `${sb.briefCard.platformsLabel}: ${
        selectedPlatformObjs.length > 0
          ? selectedPlatformObjs.map((p) => p.title).join(', ')
          : '-'
      }`,
      `${sb.briefCard.timelineLabel}: ${selectedTimelineObj ? selectedTimelineObj.title : '-'}`,
      `${sb.briefCard.contactLabel}: ${[name.trim(), company.trim(), email.trim()]
        .filter(Boolean)
        .join(' · ') || '-'}`,
    ];

    if (notes.trim()) {
      lines.push(`${sb.briefCard.notesLabel}: ${notes.trim()}`);
    }
    return lines.join('\n');
  };

  const handleCopyBrief = async () => {
    const text = generatePlainBrief();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onShowToast(
        sb.actions.copied,
        language === 'tr'
          ? 'Proje özeti panonuza kopyalandı.'
          : 'Project brief copied to your clipboard.'
      );
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleNext = () => {
    setError(null);
    if (step === 1 && !projectType) {
      setError(sb.validation.selectType);
      return;
    }
    if (step === 2 && platforms.length === 0) {
      setError(sb.validation.selectPlatform);
      return;
    }
    if (step === 3 && !timeline) {
      setError(sb.validation.selectTimeline);
      return;
    }
    setStep((s) => Math.min(4, s + 1));
  };

  const handleBack = () => {
    setError(null);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!projectType) {
      setStep(1);
      setError(sb.validation.selectType);
      return;
    }
    if (platforms.length === 0) {
      setStep(2);
      setError(sb.validation.selectPlatform);
      return;
    }
    if (!timeline) {
      setStep(3);
      setError(sb.validation.selectTimeline);
      return;
    }
    if (!name.trim() || !email.trim()) {
      setError(sb.validation.enterNameEmail);
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError(sb.validation.validEmail);
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'scope',
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          projectType: selectedTypeObj?.title ?? projectType,
          platforms: selectedPlatformObjs.map((p) => p.title),
          timeline: selectedTimelineObj?.title ?? timeline,
          message: notes.trim(),
          language,
        }),
      });
      const result = await resp.json().catch(() => ({}));
      if (!resp.ok || !result.ok) {
        setError(
          language === 'tr'
            ? 'Gönderim sırasında bir sorun oluştu. Lütfen tekrar deneyin.'
            : 'Something went wrong while sending. Please try again.'
        );
        return;
      }

      const code =
        typeof result.reference === 'string'
          ? result.reference
          : `PLZ-${String(Math.floor(1000 + Math.random() * 9000))}`;
      setSubmittedRef(code);
      onShowToast(sb.submitted.title, sb.submitted.body);
    } catch {
      setError(
        language === 'tr'
          ? 'Bağlantı kurulamadı. Lütfen tekrar deneyin.'
          : 'Could not reach the server. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setStep(1);
    setProjectType('');
    setPlatforms([]);
    setTimeline('');
    setName('');
    setCompany('');
    setEmail('');
    setNotes('');
    setError(null);
    setSubmittedRef(null);
  };

  const stepMeta = [
    { num: 1, title: sb.steps.step1Title, sub: sb.steps.step1Sub },
    { num: 2, title: sb.steps.step2Title, sub: sb.steps.step2Sub },
    { num: 3, title: sb.steps.step3Title, sub: sb.steps.step3Sub },
    { num: 4, title: sb.steps.step4Title, sub: sb.steps.step4Sub },
  ];

  const completedStages = [
    Boolean(projectType),
    platforms.length > 0,
    Boolean(timeline),
    Boolean(name.trim() && EMAIL_REGEX.test(email.trim())),
  ];
  const isBriefComplete = completedStages.every(Boolean);

  return (
    <div className="bg-white min-h-[82vh]">
      {/* Minimalist Editorial Header */}
      <section className="pt-16 sm:pt-22 pb-14 bg-white hairline-b">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="max-w-3xl">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {sb.kicker}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.1rem,4.2vw,3.5rem)] font-semibold text-[#534D5B] leading-[1.08] tracking-[-0.035em]">
              {sb.title}
            </h1>
            <p className="mt-5 text-[16px] sm:text-[18px] leading-[1.68] text-[#534D5B]/70 max-w-2xl">
              {sb.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Main Split Configurator */}
      <section className="py-14 sm:py-22">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
            {/* Left Interactive Configurator */}
            <div className="lg:col-span-7">
              {submittedRef ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-[#F4F3EF] rounded-3xl p-8 sm:p-12 space-y-6"
                >
                  <div className="font-tech text-[12px] font-semibold tracking-[0.14em] text-[#534D5B]/55">
                    {sb.submitted.referenceLabel} · {submittedRef}
                  </div>
                  <h2 className="font-display text-[28px] sm:text-[34px] font-semibold text-[#534D5B] leading-tight">
                    {sb.submitted.title}
                  </h2>
                  <p className="text-[16px] leading-[1.72] text-[#534D5B]/75 max-w-xl">
                    {sb.submitted.body}
                  </p>

                  <div className="pt-4 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyBrief}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white hairline-all text-[14px] font-medium text-[#534D5B] hover:bg-[#FFEA8A]/55 transition-colors cursor-pointer"
                    >
                      <Copy className="w-4 h-4 stroke-[1.75]" />
                      <span>{copied ? sb.actions.copied : sb.actions.copyBrief}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4 stroke-[1.75]" />
                      <span>{sb.submitted.newBrief}</span>
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div>
                  {/* Whisper-Quiet Progress Rail */}
                  <div className="grid grid-cols-4 gap-3 mb-12">
                    {stepMeta.map((s, idx) => {
                      const isCurrent = step === s.num;
                      const isDone = completedStages[idx];

                      return (
                        <button
                          key={s.num}
                          type="button"
                          onClick={() => {
                            setError(null);
                            setStep(s.num);
                          }}
                          className="text-left group cursor-pointer"
                        >
                          <div
                            className={`h-[2px] transition-colors duration-200 ${
                              isCurrent
                                ? 'bg-[#534D5B]'
                                : isDone
                                ? 'bg-[#FFEA8A]'
                                : 'bg-[#534D5B]/12 group-hover:bg-[#534D5B]/25'
                            }`}
                          />
                          <div className="mt-2.5 flex items-center justify-between font-tech text-[12px] font-semibold tracking-[0.12em]">
                            <span className={isCurrent ? 'text-[#534D5B]' : 'text-[#534D5B]/45'}>
                              {sb.stepPrefix} 0{s.num}
                            </span>
                            {isDone && !isCurrent && (
                              <Check className="w-3.5 h-3.5 text-[#534D5B]/55" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active Step */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <div className="mb-8">
                        <h2 className="font-display text-[26px] sm:text-[30px] font-semibold text-[#534D5B] leading-tight">
                          {stepMeta[step - 1].title}
                        </h2>
                        <p className="mt-2 text-[15px] text-[#534D5B]/65">
                          {stepMeta[step - 1].sub}
                        </p>
                      </div>

                      {/* STEP 1 — Clean Hairline Rows */}
                      {step === 1 && (
                        <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
                          {sb.projectTypes.map((item) => {
                            const selected = projectType === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setProjectType(item.id);
                                  setError(null);
                                }}
                                className={`w-full text-left py-6 px-5 transition-colors duration-150 cursor-pointer flex items-start justify-between gap-6 ${
                                  selected
                                    ? 'bg-[#FFEA8A]/70'
                                    : 'hover:bg-[#F4F3EF]/70'
                                }`}
                              >
                                <div className="flex items-baseline gap-5">
                                  <span className="font-tech text-[13px] font-semibold tracking-[0.12em] text-[#534D5B]/50 tabular-nums shrink-0">
                                    {item.index}
                                  </span>
                                  <div>
                                    <div className="font-display text-[18px] font-semibold text-[#534D5B]">
                                      {item.title}
                                    </div>
                                    <p className="mt-1 text-[14px] leading-relaxed text-[#534D5B]/70 max-w-lg">
                                      {item.description}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                    selected
                                      ? 'bg-[#534D5B] text-[#FFEA8A]'
                                      : 'border border-[#534D5B]/25'
                                  }`}
                                >
                                  {selected && <Check className="w-3 h-3 stroke-[2.5]" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* STEP 2 — Multi-Select Hairline Matrix */}
                      {step === 2 && (
                        <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
                          {sb.platforms.map((item, idx) => {
                            const selected = platforms.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => togglePlatform(item.id)}
                                className={`w-full text-left py-6 px-5 transition-colors duration-150 cursor-pointer flex items-start justify-between gap-6 ${
                                  selected
                                    ? 'bg-[#FFEA8A]/70'
                                    : 'hover:bg-[#F4F3EF]/70'
                                }`}
                              >
                                <div className="flex items-baseline gap-5">
                                  <span className="font-tech text-[13px] font-semibold tracking-[0.12em] text-[#534D5B]/50 tabular-nums shrink-0">
                                    0{idx + 1}
                                  </span>
                                  <div>
                                    <div className="font-display text-[18px] font-semibold text-[#534D5B]">
                                      {item.title}
                                    </div>
                                    <p className="mt-1 text-[14px] leading-relaxed text-[#534D5B]/70 max-w-lg">
                                      {item.description}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`mt-1 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                                    selected
                                      ? 'bg-[#534D5B] text-[#FFEA8A]'
                                      : 'border border-[#534D5B]/25 bg-white'
                                  }`}
                                >
                                  {selected && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* STEP 3 — Priority & Cadence */}
                      {step === 3 && (
                        <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
                          {sb.timelines.map((item) => {
                            const selected = timeline === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setTimeline(item.id);
                                  setError(null);
                                }}
                                className={`w-full text-left py-6 px-5 transition-colors duration-150 cursor-pointer flex items-start justify-between gap-6 ${
                                  selected
                                    ? 'bg-[#FFEA8A]/70'
                                    : 'hover:bg-[#F4F3EF]/70'
                                }`}
                              >
                                <div className="flex items-baseline gap-5">
                                  <span className="font-tech text-[13px] font-semibold tracking-[0.12em] text-[#534D5B]/50 tabular-nums shrink-0">
                                    {item.index}
                                  </span>
                                  <div>
                                    <div className="font-display text-[18px] font-semibold text-[#534D5B]">
                                      {item.title}
                                    </div>
                                    <p className="mt-1.5 text-[14px] leading-relaxed text-[#534D5B]/70 max-w-lg">
                                      {item.description}
                                    </p>
                                    <p className="mt-2 text-[13px] font-medium text-[#534D5B]/60">
                                      {item.horizon}
                                    </p>
                                  </div>
                                </div>
                                <span
                                  className={`mt-1 w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                                    selected
                                      ? 'bg-[#534D5B] text-[#FFEA8A]'
                                      : 'border border-[#534D5B]/25'
                                  }`}
                                >
                                  {selected && <Check className="w-3 h-3 stroke-[2.5]" />}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* STEP 4 — Clean Minimalist Inputs */}
                      {step === 4 && (
                        <form id="scope-final-form" onSubmit={handleSubmit} className="space-y-6">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <div>
                              <label
                                htmlFor="scope-name"
                                className="block text-[13px] font-medium text-[#534D5B] mb-2"
                              >
                                {sb.form.nameLabel} *
                              </label>
                              <input
                                id="scope-name"
                                type="text"
                                value={name}
                                onChange={(e) => {
                                  setName(e.target.value);
                                  setError(null);
                                }}
                                placeholder={sb.form.namePlaceholder}
                                className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="scope-company"
                                className="block text-[13px] font-medium text-[#534D5B] mb-2"
                              >
                                {sb.form.companyLabel}
                              </label>
                              <input
                                id="scope-company"
                                type="text"
                                value={company}
                                onChange={(e) => setCompany(e.target.value)}
                                placeholder={sb.form.companyPlaceholder}
                                className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="scope-email"
                              className="block text-[13px] font-medium text-[#534D5B] mb-2"
                            >
                              {sb.form.emailLabel} *
                            </label>
                            <input
                              id="scope-email"
                              type="email"
                              value={email}
                              onChange={(e) => {
                                setEmail(e.target.value);
                                setError(null);
                              }}
                              placeholder={sb.form.emailPlaceholder}
                              className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="scope-notes"
                              className="block text-[13px] font-medium text-[#534D5B] mb-2"
                            >
                              {sb.form.notesLabel}
                            </label>
                            <textarea
                              id="scope-notes"
                              rows={4}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder={sb.form.notesPlaceholder}
                              className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors resize-none"
                            />
                          </div>
                        </form>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {error && (
                    <p
                      role="alert"
                      className="mt-6 px-4 py-3 rounded-xl bg-[#FFEA8A]/65 text-[14px] font-medium text-[#534D5B]"
                    >
                      {error}
                    </p>
                  )}

                  {/* Wizard Navigation Controls */}
                  <div className="mt-10 pt-6 hairline-t flex items-center justify-between gap-4">
                    <div>
                      {step > 1 ? (
                        <button
                          type="button"
                          onClick={handleBack}
                          className="inline-flex items-center gap-2 px-3 py-2.5 text-[14px] font-medium text-[#534D5B]/75 hover:text-[#534D5B] transition-colors cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4 stroke-[1.75]" />
                          <span>{sb.actions.back}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleReset}
                          className="inline-flex items-center gap-2 px-3 py-2.5 text-[13px] font-medium text-[#534D5B]/50 hover:text-[#534D5B] transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 stroke-[1.75]" />
                          <span>{sb.actions.reset}</span>
                        </button>
                      )}
                    </div>

                    {step < 4 ? (
                      <button
                        type="button"
                        onClick={handleNext}
                        className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#534D5B] text-white text-[14px] sm:text-[15px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
                      >
                        <span>{sb.actions.next}</span>
                        <ArrowRight className="w-4 h-4 stroke-[1.8]" />
                      </button>
                    ) : (
                      <button
                        type="submit"
                        form="scope-final-form"
                        disabled={submitting}
                        className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#534D5B] text-white text-[14px] sm:text-[15px] font-medium hover:bg-[#413C48] disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        {submitting ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4 stroke-[1.8]" />
                        )}
                        <span>{sb.actions.submit}</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Right Sticky Minimalist Live Project Brief Card */}
            <aside className="lg:col-span-5 lg:sticky lg:top-24">
              <div className="bg-[#F4F3EF] rounded-3xl p-7 sm:p-9">
                {/* Tactile Miniature Sculpture Meter reacting to wizard progress */}
                <div className="flex items-center justify-between gap-4 pb-6 hairline-b">
                  <div className="flex items-center gap-2.5">
                    <PlunzMark className="w-5 h-6" />
                    <h3 className="font-display text-[17px] font-semibold text-[#534D5B]">
                      {sb.briefCard.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyBrief}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[12px] font-medium text-[#534D5B] hover:bg-[#FFEA8A] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 stroke-[2]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 stroke-[1.75]" />
                    )}
                    <span>{copied ? sb.actions.copied : sb.actions.copyBrief}</span>
                  </button>
                </div>

                {/* Sculptural 4-pebble visual completion indicator */}
                <div className="py-5 hairline-b flex items-center justify-between">
                  <div className="flex items-center gap-2" aria-hidden="true">
                    {completedStages.map((done, idx) => (
                      <motion.span
                        key={idx}
                        animate={{
                          scale: done ? 1 : 0.85,
                          backgroundColor: done
                            ? idx === 2
                              ? '#FFEA8A'
                              : '#534D5B'
                            : 'rgba(83, 77, 91, 0.14)',
                        }}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                        className={`block h-3 ${
                          idx === 1 ? 'w-7 rounded-full' : 'w-3.5 rounded-full'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-tech text-[12px] font-semibold tracking-[0.1em] text-[#534D5B]/55 tabular-nums">
                    {completedStages.filter(Boolean).length} / 4
                  </span>
                </div>

                {/* Live Brief Fields */}
                <div className="py-6 space-y-5 text-[14px]">
                  <div>
                    <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                      {sb.briefCard.typeLabel}
                    </div>
                    <p
                      className={`mt-1 font-medium ${
                        selectedTypeObj ? 'text-[#534D5B]' : 'text-[#534D5B]/40'
                      }`}
                    >
                      {selectedTypeObj ? selectedTypeObj.title : sb.briefCard.emptyType}
                    </p>
                  </div>

                  <div className="pt-4 hairline-t">
                    <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                      {sb.briefCard.platformsLabel}
                    </div>
                    {selectedPlatformObjs.length > 0 ? (
                      <p className="mt-1 font-medium text-[#534D5B] leading-relaxed">
                        {selectedPlatformObjs.map((p) => p.title).join(' · ')}
                      </p>
                    ) : (
                      <p className="mt-1 text-[#534D5B]/40">{sb.briefCard.emptyPlatforms}</p>
                    )}
                  </div>

                  <div className="pt-4 hairline-t">
                    <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                      {sb.briefCard.timelineLabel}
                    </div>
                    <p
                      className={`mt-1 font-medium ${
                        selectedTimelineObj ? 'text-[#534D5B]' : 'text-[#534D5B]/40'
                      }`}
                    >
                      {selectedTimelineObj ? selectedTimelineObj.title : sb.briefCard.emptyTimeline}
                    </p>
                  </div>

                  <div className="pt-4 hairline-t">
                    <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                      {sb.briefCard.contactLabel}
                    </div>
                    {name.trim() || email.trim() || company.trim() ? (
                      <div className="mt-1 text-[#534D5B] space-y-0.5">
                        {name.trim() && (
                          <p className="font-medium">
                            {name.trim()}
                            {company.trim() ? ` · ${company.trim()}` : ''}
                          </p>
                        )}
                        {email.trim() && (
                          <p className="text-[#534D5B]/75 text-[13px]">{email.trim()}</p>
                        )}
                      </div>
                    ) : (
                      <p className="mt-1 text-[#534D5B]/40">{sb.briefCard.emptyContact}</p>
                    )}
                  </div>

                  {notes.trim() && (
                    <div className="pt-4 hairline-t">
                      <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                        {sb.briefCard.notesLabel}
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-[#534D5B]/80 whitespace-pre-line">
                        {notes.trim()}
                      </p>
                    </div>
                  )}
                </div>

                {/* Quiet Footer */}
                <div className="pt-4 hairline-t flex items-center justify-between text-[12px] text-[#534D5B]/55">
                  <span className="font-tech font-semibold tracking-[0.08em]">
                    {submittedRef
                      ? `${sb.submitted.referenceLabel}: ${submittedRef}`
                      : isBriefComplete
                      ? sb.briefCard.readyStatus
                      : `${sb.stepPrefix} 0${step} / 04`}
                  </span>
                  <span className="font-tech font-semibold tracking-[0.06em]">plunz labs</span>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
};
