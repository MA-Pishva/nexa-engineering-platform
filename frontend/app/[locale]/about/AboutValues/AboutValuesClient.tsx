"use client";

import useCompanyValues from "@/components/hooks/useCompanyValues";
import type { Locale } from "@/i18n/locales";
import { useTranslations } from "next-intl";
import { ReactNode, useEffect, useState } from "react";
import AnimatedContent from "@/components/ui/AnimatedContent";

export default function AboutValuesClient({
  locale,
  title,
  labels,
}: {
  locale: Locale | string;
  title: ReactNode;
  labels: {
    loading: string;
    error: string;
    empty: string;
    subtitle: string;
  };
}) {
  const {
    data: values = [],
    isLoading,
    isError,
  } = useCompanyValues(locale as Locale);

  const t = useTranslations("AboutValues");

  const [cols, setCols] = useState(1);
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mqlMd = window.matchMedia("(min-width: 768px)");
    const mqlLg = window.matchMedia("(min-width: 1024px)");

    const update = () => setCols(mqlLg.matches ? 3 : mqlMd.matches ? 2 : 1);
    update();

    const add = (mql: MediaQueryList, fn: (e: MediaQueryListEvent) => void) => {
      try {
        mql.addEventListener("change", fn);
      } catch {
        mql.addListener(fn);
      }
    };
    const remove = (
      mql: MediaQueryList,
      fn: (e: MediaQueryListEvent) => void
    ) => {
      try {
        mql.removeEventListener("change", fn);
      } catch {
        mql.removeListener(fn);
      }
    };

    add(mqlMd, update as any);
    add(mqlLg, update as any);
    return () => {
      remove(mqlMd, update as any);
      remove(mqlLg, update as any);
    };
  }, []);

  const animForIndex = (i: number) => {
    const col = i % cols;

    if (cols === 1) {
      const phase = i % 2;
      if (phase === 0) {
        return {
          direction: "horizontal" as const,
          logical: false,
          reverse: false,
        };
      }
      if (phase === 1) {
        return {
          direction: "horizontal" as const,
          logical: false,
          reverse: true,
        };
      }
    }

    if (cols === 2) {
      return {
        direction: "horizontal" as const,
        logical: false,
        reverse: col === 0,
      };
    }

    const row = Math.floor(i / cols);
    if (col === 0)
      return {
        direction: "horizontal" as const,
        logical: false,
        reverse: true,
      };
    if (col === 2)
      return {
        direction: "horizontal" as const,
        logical: false,
        reverse: false,
      };

    const middleFromLeft = row % 2 === 0;
    return {
      direction: "horizontal" as const,
      logical: false,
      reverse: middleFromLeft,
    };
  };

if (isLoading) {
  const SKELETON_COUNT = 6; 

  return (
    <section
      id="services"
      className="py-20 bg-gradient-to-b from-blue-900 to-blue-800"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
              <span className="inline-block h-8 w-64 rounded bg-blue-500/60 align-middle" />
            </span>
          </h2>
          <p className="text-xl text-blue-100 max-w-3xl mx-auto">
            {labels.loading}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-[1fr]">
          {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
            <div key={`value-skeleton-${i}`} className="group h-full">
              <div
                className="
                  relative overflow-hidden rounded-xl p-8
                  bg-blue-700/60 border border-blue-600 backdrop-blur-sm
                  min-h-80 animate-pulse flex flex-col
                "
                role="status"
                aria-label={labels.loading}
              >
                <div className="w-16 h-16 rounded-2xl bg-blue-600 mb-6" />
                <div className="h-6 w-2/3 rounded bg-blue-500 mb-4" />
                <div className="h-4 w-full rounded bg-blue-500 mb-2" />
                <div className="h-4 w-5/6 rounded bg-blue-500" />
                <div className="mt-auto" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


  if (isError) {
    return (
      <section className="py-20 bg-gradient-to-b to-blue-900 from-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-red-400">{labels.error}</p>
        </div>
      </section>
    );
  }

  if (!values.length) {
    return (
      <section className="py-20 bg-gradient-to-b to-blue-900 from-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-gray-300">{labels.empty}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gradient-to-b to-blue-900 from-blue-800 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            initialOpacity={0}
          >
            <h2 className="text-4xl font-bold text-white mb-6">
              {t.rich("title_html", {
                span: (chunks) => (
                  <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
                    {chunks}
                  </span>
                ),
              })}
            </h2>
          </AnimatedContent>

          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            initialOpacity={0}
            delay={0.1}
          >
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              {labels.subtitle}
            </p>
          </AnimatedContent>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 auto-rows-[1fr]">
          {values.map((value, i) => {
            const anim = animForIndex(i);
            return (
              <div key={value.id} className="group h-full">
                <AnimatedContent
                  direction={anim.direction}
                  reverse={anim.reverse}
                  logical={anim.direction === "horizontal" ? false : undefined}
                  ease="power3.out"
                  distance={300}
                  threshold={0.2}
                  duration={1.5}
                >
                  <div
                    className="relative overflow-hidden rounded-xl p-8
                               bg-gradient-to-b from-indigo-600 to-sky-600 backdrop-blur-sm
                               transition-all duration-500 min-h-80"
                  >
                    <div
                      className="
                        relative z-10 h-full flex flex-col
                        opacity-100 translate-y-0 pointer-events-auto
                        transition-all duration-500 ease-out will-change-transform

                        xl:opacity-0 xl:translate-y-2 xl:pointer-events-none
                        xl:group-hover:opacity-100 xl:group-hover:translate-y-0 xl:group-hover:pointer-events-auto
                        xl:group-focus-within:opacity-100 xl:group-focus-within:translate-y-0 xl:group-focus-within:pointer-events-auto
                      "
                    >
                      <div
                        className="w-16 h-16 flex items-center justify-center
                                   bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A]
                                   rounded-2xl mb-6
                                   transition-transform duration-500"
                      >
                        <i className={`${value.icon} text-2xl text-white`} />
                      </div>

                      <h3 className="text-2xl font-bold text-white mb-4">
                        {value.title}
                      </h3>

                      <p className="text-gray-200 leading-relaxed flex-1">
                        {value.description}
                      </p>
                    </div>

                    <div
                      className="
                        absolute inset-0 z-0 flex flex-col items-center justify-center text-center
                        opacity-0 translate-y-2 pointer-events-none
                        transition-all duration-500 ease-out will-change-transform
                        aria-hidden:true

                        xl:opacity-100 xl:translate-y-0 xl:pointer-events-auto
                        xl:group-hover:opacity-0 xl:group-hover:-translate-y-2 xl:group-hover:pointer-events-none
                        xl:group-focus-within:opacity-0 xl:group-focus-within:-translate-y-2 xl:group-focus-within:pointer-events-none
                      "
                    >
                      <i
                        className={`${value.icon} text-white/90 text-6xl sm:text-7xl xl:text-8xl mb-4`}
                      />
                      <h3 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                        {value.title}
                      </h3>
                    </div>
                  </div>
                </AnimatedContent>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
