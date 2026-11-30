'use client';

import {useEffect, useState} from 'react';
import useContactSubmission from '@/components/hooks/useContactSubmission';
import type ContactSubmission from '@/components/entities/ContactSubmission';
import {useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/locales';
import AnimatedContent from '@/components/ui/AnimatedContent';

const initialForm: ContactSubmission = {name: '', email: '', message: ''};
const MAX_CHARS = 500;

function validateEmail(emailRaw: string) {
  const email = emailRaw.trim();
  if (email.length === 0) return {ok: false, reason: 'Email is required.'};
  if (email.length > 254) return {ok: false, reason: 'Email is too long.'};

  const parts = email.split('@');
  if (parts.length !== 2) return {ok: false, reason: 'Email must contain one @.'};

  const [local, domainInput] = parts;
  if (!local || !domainInput) return {ok: false, reason: 'Local part or domain is empty.'};
  if (local.length > 64) return {ok: false, reason: 'Local part is too long.'};

  if (!/^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(local)) {
    return {ok: false, reason: 'Invalid character in local part.'};
  }
  if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return {ok: false, reason: 'Dots are misplaced in local part.'};
  }

  let domain = '';
  try {
    domain = new URL('http://' + domainInput).hostname;
  } catch {
    return {ok: false, reason: 'Domain is invalid.'};
  }
  if (domain.length > 255) return {ok: false, reason: 'Domain is too long.'};

  const domainRe =
    /^(?=.{1,255}$)(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/;
  if (!domainRe.test(domain)) return {ok: false, reason: 'Domain format is invalid.'};
  if (domain.split('.').some((label) => label.length > 63)) {
    return {ok: false, reason: 'A domain label is too long.'};
  }
  return {ok: true as const};
}

export default function ContactFormClient({
  locale,
  labels,
}: {
  locale: Locale | string;
  labels: {
    title: string;
    labels: {name: string; email: string; message: string};
    placeholders: {name: string; email: string; message: string};
    submit: string;
    sending: string;
    success: string;
    fallbackError: string;
    invalidEmail: string;
  };
}) {
  const t = useTranslations('ContactForm');

  const [formData, setFormData] = useState<ContactSubmission>(initialForm);
  const [emailErr, setEmailErr] = useState<string | null>(null);

  const {mutate, isPending, isSuccess, isError, error, reset} =
    useContactSubmission(locale as Locale);

  const [isRTL, setIsRTL] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dir =
      document.documentElement.getAttribute('dir') ||
      getComputedStyle(document.documentElement).direction ||
      'ltr';
    setIsRTL(dir === 'rtl');
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const {name, value} = e.target;
    setFormData((prev) => ({...prev, [name]: value}));
    if (name === 'email') {
      const v = validateEmail(value);
      setEmailErr(v.ok ? null : labels.invalidEmail);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reset();

    const v = validateEmail(formData.email);
    if (!v.ok) {
      setEmailErr(labels.invalidEmail);
      return;
    }

    mutate(
      {...formData, email: formData.email.trim()},
      {
        onSuccess: () => {
          setFormData(initialForm);
          setEmailErr(null);
        },
      }
    );
  };

  const errMsg =
    (error as any)?.response?.data?.detail ||
    (error as Error)?.message ||
    labels.fallbackError;

  const fromRightProps = {
    direction: 'horizontal' as const,
    logical: true,
    reverse: false,
    ease: 'power3.out',
    distance: 300,
    threshold: 0.25,
    duration: 1.5,
  };

  return (
    <section className="relative min-h-[100svh] flex items-center justify-center bg-gradient-to-b from-blue-900 to-blue-800 overflow-x-clip">
      <div className="w-full max-w-2xl px-6">
        <AnimatedContent {...fromRightProps}>
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-md">
            <h2 className="text-3xl font-bold text-white mb-8">
              {labels.title}
            </h2>

            <form id="contact-form" onSubmit={handleSubmit} noValidate>
              <div className="space-y-6">
                <div>
                  <label className="block text-blue-100 text-sm font-medium mb-2">
                    {labels.labels.name}
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 bg-white/10 text-white placeholder-white/70 border border-white/20 rounded-lg text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300/50"
                    placeholder={labels.placeholders.name}
                    required
                    disabled={isPending}
                    autoComplete="name"
                  />
                </div>

                <div>
                  <label className="block text-blue-100 text-sm font-medium mb-2">
                    {labels.labels.email}
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    onBlur={() => {
                      const v = validateEmail(formData.email);
                      setEmailErr(v.ok ? null : labels.invalidEmail);
                    }}
                    inputMode="email"
                    autoComplete="email"
                    pattern="^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
                    className={`w-full px-4 py-3 bg-white/10 text-white placeholder-white/70 border rounded-lg text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300/50
                      ${emailErr ? 'border-red-500/60' : 'border-white/20'}`}
                    placeholder={labels.placeholders.email}
                    required
                    disabled={isPending}
                    aria-invalid={!!emailErr}
                    aria-describedby="email-error"
                  />
                  {emailErr && (
                    <p id="email-error" className="mt-2 text-sm text-red-300">
                      {emailErr}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-blue-100 text-sm font-medium mb-2">
                    {labels.labels.message}
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={6}
                    maxLength={MAX_CHARS}
                    className="w-full px-4 py-3 bg-white/10 text-white placeholder-white/70 border border-white/20 rounded-lg text-sm focus:outline-none focus:border-blue-300 focus:ring-2 focus:ring-blue-300/50 resize-none"
                    placeholder={labels.placeholders.message}
                    required
                    disabled={isPending}
                  />
                  <p className="text-blue-200/80 text-xs mt-1">
                    {t('charCount', {count: formData.message.length, max: MAX_CHARS})}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <button
                  type="submit"
                  disabled={isPending}
                  className="w-full px-8 py-4 bg-gradient-to-r from-blue-500 to-blue-400 text-white font-semibold rounded-lg hover:shadow-lg hover:shadow-blue-500/25 transition-all disabled:opacity-50 cursor-pointer whitespace-nowrap"
                >
                  {isPending ? labels.sending : labels.submit}
                </button>
              </div>
            </form>

            {isSuccess && (
              <div className="mt-6 p-4 bg-green-400/10 border border-green-300/20 rounded-lg">
                <p className="text-green-200 font-semibold">{labels.success}</p>
              </div>
            )}

            {isError && (
              <div className="mt-6 p-4 bg-red-400/10 border border-red-300/20 rounded-lg">
                <p className="text-red-200 font-semibold">
                  {errMsg}
                </p>
              </div>
            )}
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
