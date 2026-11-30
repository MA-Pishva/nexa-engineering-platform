'use client';

import { useEffect, useMemo, useState } from 'react';
import useSlides from '@/components/hooks/useSlides';
import type { Locale } from '@/i18n/locales';
import { useLocale } from 'next-intl';

type Labels = {
  loading: string;
  failed: string;
  empty: string;
  learnMore: string;
};

const DEFAULT_LABELS: Labels = {
  loading: 'Loading slides…',
  failed: 'Failed to load slides',
  empty: 'No slides available',
  learnMore: 'Learn More',
};

const toAbsolute = (src: string) => {
  if (!src) return src;
  if (src.startsWith('http')) return src;
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';
  return `${base.replace(/\/+$/, '')}/${src.replace(/^\/+/, '')}`;
};

export default function Slideshow({
  locale = useLocale(),
  labels,
}: {
  locale?: Locale | string;
  labels?: Partial<Labels>;
}) {
  const L: Labels = { ...DEFAULT_LABELS, ...(labels ?? {}) };

  const { data, isLoading, isError } = useSlides(locale as Locale);

  const slides = useMemo(
    () =>
      (data ?? []).map((s: any) => ({
        ...s,
        image: typeof s.image === 'string' ? toAbsolute(s.image) : s.image,
      })),
    [data]
  );

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return;
    const id = setInterval(
      () => setCurrentIndex((prev) => (prev + 1) % slides.length),
      5000
    );
    return () => clearInterval(id);
  }, [slides.length]);

  if (isLoading) {
    return (
      <div className="relative w-full h-screen flex items-center justify-center bg-blue-800">
        <span className="text-sm text-white/80 bg-black/40 px-3 py-1 rounded">
          {L.loading}
        </span>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="relative w-full h-[60vh] flex items-center justify-center">
        <span className="text-sm text-white bg-red-600/80 px-3 py-1 rounded">
          {L.failed}
        </span>
      </div>
    );
  }

  if (!slides.length) {
    return (
      <div className="relative w-full h-[60vh] flex items-center justify-center">
        <span className="text-sm text-white/80 bg-black/40 px-3 py-1 rounded">
          {L.empty}
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div className="absolute inset-0">
        {slides.map((s: any, idx: number) => {
          const src = typeof s.image === 'string' ? s.image : '';
          const active = idx === currentIndex;
          return (
            <div
              key={`bg-${idx}`}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-[2000ms] ease-in-out
                          ${active ? 'opacity-100' : 'opacity-0'}
                          will-change-[opacity]`}
              style={{ backgroundImage: `url(${src})` }}
              aria-hidden={!active}
            >
              <div className="absolute inset-0 bg-black/50" />
            </div>
          );
        })}
      </div>

      <div className="absolute inset-0 z-10">
        {slides.map((s: any, idx: number) => {
          const active = idx === currentIndex;
          return (
            <div
              key={`content-${idx}`}
              className={`absolute inset-0 flex flex-col justify-center items-start p-8 text-white
                          transition-opacity duration-700 ease-in-out
                          ${active ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
                          will-change-[opacity]`}
              aria-hidden={!active}
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-4">{s.title}</h1>
              <h3 className="text-lg md:text-xl mb-8">{s.subtitle}</h3>
              {s.link && (
                <a
                  href={s.link}
                  className="text-lg bg-gray-800/80 hover:bg-gray-800 text-white px-6 py-3 rounded-lg transition-transform duration-300 hover:scale-105"
                >
                  {L.learnMore}
                </a>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
