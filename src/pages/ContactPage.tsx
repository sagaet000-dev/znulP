import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Loader2, Send } from 'lucide-react';
import { SiteContent } from '../data/content';
import { Language, PageId } from '../types';
import { StudioFaqSection } from '../components/StudioFaqSection';
import { ScrollReveal } from '../components/ScrollReveal';

interface ContactPageProps {
  content: SiteContent;
  language: Language;
  onNavigate: (page: PageId) => void;
  onShowToast: (title: string, description: string) => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const ContactPage: React.FC<ContactPageProps> = ({
  content,
  language,
  onNavigate,
  onShowToast,
}) => {
  const { contactPage } = content;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [topic, setTopic] = useState(contactPage.topics[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setTopic(contactPage.topics[0]);
  }, [contactPage.topics]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (!name.trim() || !EMAIL_REGEX.test(email.trim()) || message.trim().length < 5) {
      setError(contactPage.validationError);
      return;
    }

    setSubmitting(true);
    try {
      const resp = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'contact',
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          topic,
          message: message.trim(),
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

      setSent(true);
      onShowToast(contactPage.successTitle, contactPage.successBody);
      setName('');
      setEmail('');
      setCompany('');
      setMessage('');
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

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="pt-16 sm:pt-24 pb-16 bg-white hairline-b">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl"
          >
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {contactPage.kicker}
            </div>
            <h1 className="mt-4 font-display text-[clamp(2.2rem,4.4vw,3.75rem)] font-semibold text-[#534D5B] leading-[1.08] tracking-[-0.035em]">
              {contactPage.title}
            </h1>
            <p className="mt-6 text-[16px] sm:text-[18px] leading-[1.68] text-[#534D5B]/70 max-w-2xl">
              {contactPage.subtitle}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Form & Quiet Direct Details */}
      <section className="py-18 sm:py-24">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Frameless Contact Form */}
          <div className="lg:col-span-7">
            <h2 className="font-display text-[24px] sm:text-[28px] font-semibold text-[#534D5B]">
              {contactPage.formTitle}
            </h2>

            {sent && (
              <div className="mt-6 p-5 rounded-2xl bg-[#FFEA8A]/70 flex items-start gap-3.5">
                <span className="w-6 h-6 rounded-full bg-[#534D5B] text-[#FFEA8A] flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                </span>
                <div>
                  <p className="font-display text-[15px] font-semibold text-[#534D5B]">
                    {contactPage.successTitle}
                  </p>
                  <p className="mt-1 text-[14px] text-[#534D5B]/80">{contactPage.successBody}</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-[13px] font-medium text-[#534D5B] mb-2"
                  >
                    {contactPage.nameLabel} *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setError(null);
                      setSent(false);
                    }}
                    placeholder={contactPage.namePlaceholder}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-[13px] font-medium text-[#534D5B] mb-2"
                  >
                    {contactPage.emailLabel} *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError(null);
                      setSent(false);
                    }}
                    placeholder={contactPage.emailPlaceholder}
                    className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-company"
                  className="block text-[13px] font-medium text-[#534D5B] mb-2"
                >
                  {contactPage.companyLabel}
                </label>
                <input
                  id="contact-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={contactPage.companyPlaceholder}
                  className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors"
                />
              </div>

              {/* Clean Topic Selector */}
              <div>
                <span className="block text-[13px] font-medium text-[#534D5B] mb-2.5">
                  {contactPage.topicLabel}
                </span>
                <div className="flex flex-wrap gap-2">
                  {contactPage.topics.map((item) => {
                    const active = topic === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setTopic(item)}
                        className={`px-3.5 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FFEA8A] text-[#534D5B]'
                            : 'bg-[#F4F3EF] text-[#534D5B]/75 hover:text-[#534D5B]'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-[13px] font-medium text-[#534D5B] mb-2"
                >
                  {contactPage.messageLabel} *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setError(null);
                    setSent(false);
                  }}
                  placeholder={contactPage.messagePlaceholder}
                  className="w-full px-4 py-3.5 rounded-xl bg-[#F4F3EF] text-[15px] text-[#534D5B] placeholder:text-[#534D5B]/40 focus:bg-white focus:ring-2 focus:ring-[#534D5B] focus:outline-none transition-colors resize-none"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="px-4 py-3 rounded-xl bg-[#FFEA8A]/65 text-[14px] font-medium text-[#534D5B]"
                >
                  {error}
                </p>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-[#534D5B] text-white text-[15px] font-medium hover:bg-[#413C48] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 stroke-[1.8]" />
                  )}
                  <span>{contactPage.submitButton}</span>
                </button>
              </div>
            </form>
          </div>

          {/* Right Quiet Editorial Details & Scope Invitation */}
          <div className="lg:col-span-5 space-y-10 lg:pl-6">
            <div className="divide-y divide-[#534D5B]/10 hairline-t hairline-b">
              <div className="py-5">
                <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                  {contactPage.emailTitle.toUpperCase()}
                </div>
                <a
                  href="mailto:hello@plunzlabs.com"
                  className="mt-1.5 inline-block font-display text-[18px] font-semibold text-[#534D5B] hover:opacity-70 transition-opacity"
                >
                  hello@plunzlabs.com
                </a>
              </div>

              <div className="py-5">
                <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                  {contactPage.locationTitle.toUpperCase()}
                </div>
                <p className="mt-1.5 text-[15px] text-[#534D5B]/85">{contactPage.locationValue}</p>
              </div>

              <div className="py-5">
                <div className="font-tech text-[11px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
                  {contactPage.hoursTitle.toUpperCase()}
                </div>
                <p className="mt-1.5 text-[15px] text-[#534D5B]/85">{contactPage.hoursValue}</p>
              </div>
            </div>

            <div className="bg-[#FFEA8A] rounded-3xl p-8 space-y-4">
              <h3 className="font-display text-[21px] font-semibold text-[#534D5B] leading-snug">
                {contactPage.scopePromptTitle}
              </h3>
              <p className="text-[15px] leading-relaxed text-[#534D5B]/80">
                {contactPage.scopePromptBody}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('scope')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#534D5B] text-white text-[14px] font-medium hover:bg-[#413C48] transition-colors cursor-pointer"
              >
                <span>{contactPage.scopePromptCta}</span>
                <ArrowRight className="w-4 h-4 stroke-[1.8]" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Transparent Pre-Engagement FAQ */}
      <section className="py-20 sm:py-28 bg-[#F4F3EF]/60 hairline-t">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8">
          <ScrollReveal className="max-w-2xl mb-12">
            <div className="font-tech text-[13px] font-semibold tracking-[0.14em] text-[#534D5B]/50">
              {language === 'tr' ? 'SIK SORULANLAR' : 'FREQUENTLY ASKED'}
            </div>
            <h2 className="mt-3 font-display text-[28px] sm:text-[36px] font-semibold text-[#534D5B] leading-[1.14]">
              {language === 'tr'
                ? 'Görüşme öncesinde en çok sorulan konular.'
                : 'Answers to common questions before our first call.'}
            </h2>
          </ScrollReveal>
          <StudioFaqSection language={language} />
        </div>
      </section>
    </div>
  );
};
