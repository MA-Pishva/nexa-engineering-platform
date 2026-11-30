"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/locales";
import useOffices from "@/components/hooks/useOffices";

const CountUp = dynamic(() => import("@/components/ui/CountUp"), { ssr: false });
const HERO_SRC = "/about/Diverse_Engineering_Team.png";

function getGroupSep(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(1000);
  return parts.find(p => p.type === "group")?.value ?? ",";
}

function Stat({
  ready,
  value,
  label,
  sep,
}: {
  ready: boolean;
  value: number;
  label: string;
  sep: string;
}) {
  return (
    <div>
      <div className="text-4xl font-bold text-[#3B82F6] mb-2">
        {!ready ? "—" : (
          <>
            <CountUp
              key={`${value}-${sep}`}
              from={0}
              to={value}
              separator={sep}
              direction="up"
              duration={1.2}
              className="count-up-text"
            />
            <span>+</span>
          </>
        )}
      </div>
      <div className="text-gray-200">{label}</div>
    </div>
  );
}

export default function AboutHeroClient({
  locale,
  brand,
  labels,
}: {
  locale: Locale | string;
  brand: string;
  labels: {
    subtitle: string;
    statsYears: string;
    statsEngineers: string;
    statsProjects: string;
  };
}) {
  const t = useTranslations("AboutHero");
  const isRTL =
    typeof locale === "string" && locale.toLowerCase().startsWith("fa");

  const { data, isLoading, isError } = useOffices(locale as Locale, {
    pageSize: 100,
  });
  const ready = !isLoading && !isError;

  const offices = data?.results ?? [];
  const totalProjects = offices.reduce((a, o) => a + (o.projects_completed ?? 0), 0);
  const totalTeam = offices.reduce((a, o) => a + (o.team_members ?? 0), 0);
  const yearsExp = offices.length
    ? Math.max(...offices.map((o) => o.years_experience ?? 0))
    : 0;

  const sep = getGroupSep(String(locale));

  return (
    <section
      dir={isRTL ? "rtl" : "ltr"}
      lang={isRTL ? "fa" : undefined}
      className="relative min-h-[100svh] overflow-hidden"
    >
      <div className="absolute inset-0 z-0">
        <div className="relative w-full h-full">
          <Image
            src={HERO_SRC}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r rtl:bg-gradient-to-l from-[#1A202C]/90 to-[#1A202C]/70" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6">
        <div className="flex flex-col justify-center pt-[calc(var(--nav-h,72px)+env(safe-area-inset-top))] min-h-[calc(100svh-var(--nav-h,72px))]">
          <div className="max-w-4xl w-full">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight text-left rtl:text-right">
              {t.rich("title_html", {
                span: (chunks) => (
                  <span className="block bg-gradient-to-r rtl:bg-gradient-to-l from-[#3B82F6] to-[#1E3A8A] bg-clip-text text-transparent">
                    {chunks}
                  </span>
                ),
                brand,
              })}
            </h1>

            <p className="text-xl text-gray-300 leading-relaxed text-left rtl:text-right">
              {labels.subtitle}
            </p>
          </div>

          <div className="mt-10 w-full pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-0">
            <div className="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
              <Stat ready={ready} value={yearsExp} label={labels.statsYears} sep={sep} />
              <Stat ready={ready} value={totalTeam} label={labels.statsEngineers} sep={sep} />
              <Stat ready={ready} value={totalProjects} label={labels.statsProjects} sep={sep} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
