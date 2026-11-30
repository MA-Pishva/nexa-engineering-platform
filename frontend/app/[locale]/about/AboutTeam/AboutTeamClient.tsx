"use client";

import { useMemo, useState, useEffect } from "react";
import useProfiles from "@/components/hooks/useProfiles";
import type TeamProfile from "@/components/entities/TeamProfile";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/locales";
import Card from "@/components/ui/Card";
import stylesCard from "@/components/ui/Card/Card.module.css";
import AnimatedContent from "@/components/ui/AnimatedContent";
import Image from "next/image";

const toAbsolute = (src: string) => {
  if (!src) return src;
  if (src.startsWith("http")) return src;
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
  return `${base.replace(/\/+$/, "")}/${src.replace(/^\/+/, "")}`;
};

export default function AboutTeamClient({
  locale,
}: {
  locale: Locale | string;
}) {
  const t = useTranslations("AboutTeam");

  const {
    data: profiles = [],
    isLoading,
    isError,
  } = useProfiles(locale as Locale);
  const [expanded, setExpanded] = useState<number | null>(null);

  const leaders: TeamProfile[] = useMemo(() => {
    return profiles
      .filter((p) => p.display_on_site ?? true)
      .map((p) => ({
        full_name: p.full_name,
        job_title: p.job_title,
        specialty: p.specialty,
        experience: p.experience,
        bio: p.bio,
        profile_picture: p.profile_picture,
        display_on_site: p.display_on_site,
      }));
  }, [profiles]);

  const [cols, setCols] = useState(1);
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mqlMd = window.matchMedia("(min-width: 768px)");
    const mqlLg = window.matchMedia("(min-width: 1024px)");

    const updateCols = () => setCols(mqlLg.matches ? 4 : mqlMd.matches ? 2 : 1);
    updateCols();

    const onChange = () => updateCols();

    try {
      mqlMd.addEventListener("change", onChange);
      mqlLg.addEventListener("change", onChange);
    } catch {
      mqlMd.addListener(onChange);
      mqlLg.addListener(onChange);
    }

    return () => {
      try {
        mqlMd.removeEventListener("change", onChange);
        mqlLg.removeEventListener("change", onChange);
      } catch {
        mqlMd.removeListener(onChange);
        mqlLg.removeListener(onChange);
      }
    };
  }, []);

  const animForIndex = (i: number) => {
    const col = i % cols;

    if (cols === 1) {
      return { direction: "vertical" as const, reverse: true };
    }

    if (cols === 2) {
      return {
        direction: "horizontal" as const,
        logical: false,
        reverse: col === 0,
      };
    }

    return {
      direction: "horizontal" as const,
      logical: false,
      reverse: col < 2,
    };
  };

  if (isLoading) {
    const SKELETON_COUNT = 4;

    return (
      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-6">
              <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
                <span className="inline-block h-8 w-64 rounded bg-blue-500/60 align-middle" />
              </span>
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              {t("loading")}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <div key={`leader-skeleton-${i}`} className="group h-full">
                <div
                  className="h-full rounded-xl p-6 bg-blue-700/60 border border-blue-600 backdrop-blur-sm animate-pulse flex flex-col"
                  role="status"
                  aria-label={t("loading")}
                >
                  <div className="mb-3 h-3 w-28 rounded bg-blue-500/80" />

                  <div className="relative flex-1 min-h-[200px]">
                    <div className="absolute inset-0 rounded-md bg-blue-600" />
                  </div>

                  <div className="mt-3 h-5 w-2/3 rounded bg-blue-500/80" />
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
      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-red-400">{t("error")}</p>
        </div>
      </section>
    );
  }

  if (!leaders.length) {
    return (
      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-gray-300">{t("empty")}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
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
              {t("subtitle")}
            </p>
          </AnimatedContent>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {leaders.map((leader, index) => {
            const isOpen = expanded === index;
            const anim = animForIndex(index);

            return (
              <AnimatedContent
                key={`${leader.full_name}-${index}`}
                direction={anim.direction}
                reverse={anim.reverse}
                logical={anim.direction === "horizontal" ? false : undefined}
                ease="power3.out"
                distance={300}
                duration={1.5}
                threshold={0.5}
              >
                <div className="group h-full">
                  <Card
                    variant="cosmic"
                    className="h-full"
                    ariaLabel={t("imageAlt", { name: leader.full_name })}
                  >
                    <Card.Front className="flex h-full flex-col">
                      <div className="mb-3 text-cyan-300 text-xs font-semibold tracking-wider uppercase">
                        {leader.job_title || t("member")}
                      </div>

                      {/* Image block */}
                      <div className="relative flex-1 min-h-[200px] overflow-hidden rounded-md">
                        {leader.profile_picture ? (
                          <Image
                            src={toAbsolute(leader.profile_picture)}
                            alt={t("imageAlt", { name: leader.full_name })}
                            fill
                            className="object-cover object-top"
                            sizes="(min-width:1024px) 25vw, (min-width:768px) 50vw, 100vw"
                            priority={index < 4} // first row gets priority for LCP
                          />
                        ) : (
                          <div className="absolute inset-0 bg-white/10 flex items-center justify-center text-gray-400">
                            {t("noPhoto")}
                          </div>
                        )}
                      </div>

                      <h3 className="mt-3 text-xl font-extrabold text-white tracking-tight">
                        {leader.full_name}
                      </h3>
                    </Card.Front>

                    <Card.Back>
                      <h3 className={`${stylesCard.cosTitle} text-xl mb-2`}>
                        {leader.full_name}
                      </h3>
                      <p className="text-[#00e5ff] font-semibold mb-3">
                        {leader.job_title}
                      </p>

                      {!!leader.specialty && (
                        <p className="text-gray-300 text-sm mb-3 leading-relaxed">
                          {leader.specialty}
                        </p>
                      )}

                      {!!leader.bio && (
                        <div className="mb-3">
                          <div className={isOpen ? "" : "max-h-24 overflow-hidden"}>
                            <p className="text-gray-300 text-sm leading-relaxed">
                              {leader.bio}
                            </p>
                          </div>
                        </div>
                      )}

                      {!!leader.experience && (
                        <div className="flex items-center text-gray-400 text-sm mt-auto">
                          <i className="ri-time-line w-4 h-4 flex items-center justify-center ltr:mr-2 rtl:ml-2" />
                          <span>
                            {t("experience", { years: leader.experience })}
                          </span>
                        </div>
                      )}
                    </Card.Back>
                  </Card>
                </div>
              </AnimatedContent>
            );
          })}
        </div>
      </div>
    </section>
  );
}
