"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import useOffices from "@/components/hooks/useOffices";
import type { Locale } from "@/i18n/locales";
import { ReactNode } from "react";

const CountUp = dynamic(() => import("@/components/ui/CountUp"), { ssr: false });

function getGroupSep(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(1000);
  return parts.find(p => p.type === "group")?.value ?? ",";
}

export default function ProjectsHeroClient({
  locale,
  title,
  labels,
  heroSrc,
}: {
  locale: Locale | string;
  title: ReactNode;
  labels: {
    subtitle: string;
    stats: { completed: string; satisfaction: string };
  };
  heroSrc: string;
}) {
  const { data, isLoading, isError } = useOffices(locale as Locale, { pageSize: 100 });
  const ready = !isLoading && !isError;

  const offices = data?.results ?? [];

  const totalProjects = offices.reduce((a, o) => a + (o.projects_completed ?? 0), 0);
  const avgSatisfaction =
    offices.length > 0
      ? Math.round(
          offices.reduce((a, o) => a + (o.client_satisfaction ?? 0), 0) /
            offices.length
        )
      : 0;

  const sep = getGroupSep(String(locale));

  return (
    <section className="relative min-h-[100svh] overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={heroSrc}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A202C]/90 to-[#1A202C]/70" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 min-h-[100svh] flex flex-col">
        <div className="flex-1 flex items-center">
          <div className="max-w-4xl">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight ltr:text-left rtl:text-right">
              {title}
            </h1>
            <p className="text-xl text-gray-300 leading-relaxed ltr:text-left rtl:text-right">
              {labels.subtitle}
            </p>
          </div>
        </div>

        <div className="pb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 justify-items-center text-center">
            <div>
              <div className="text-4xl md:text-5xl font-extrabold leading-none tracking-tight text-[#3B82F6]">
                {!ready ? (
                  "—"
                ) : (
                  <>
                    <CountUp
                      key={`projects-${totalProjects}-${sep}`}
                      from={0}
                      to={totalProjects}
                      separator={sep}
                      direction="up"
                      duration={1.2}
                      className="count-up-text"
                    />
                    <span>+</span>
                  </>
                )}
              </div>
              <div className="mt-2 text-lg md:text-xl text-gray-200">
                {labels.stats.completed}
              </div>
            </div>

            <div>
              <div className="text-4xl md:text-5xl font-extrabold leading-none tracking-tight text-[#3B82F6]">
                {!ready ? (
                  "—"
                ) : (
                  <>
                    <CountUp
                      key={`satisfaction-${avgSatisfaction}`}
                      from={0}
                      to={avgSatisfaction}
                      direction="up"
                      duration={1.2}
                      className="count-up-text"
                    />
                    <span>%</span>
                  </>
                )}
              </div>
              <div className="mt-2 text-lg md:text-xl text-gray-200">
                {labels.stats.satisfaction}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
