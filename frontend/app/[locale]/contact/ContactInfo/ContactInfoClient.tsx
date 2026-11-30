"use client";

import { useEffect, useState } from "react";
import useOffices from "@/components/hooks/useOffices";
import type { Locale } from "@/i18n/locales";
import Button from "@/components/ui/Button";
import AnimatedContent from "@/components/ui/AnimatedContent";

function pickPrimaryOffice<
  T extends { team_members?: number; projects_completed?: number; id?: number }
>(list: T[]): T | undefined {
  if (!list.length) return undefined;
  return [...list].sort((a, b) => {
    const tm = (b.team_members ?? 0) - (a.team_members ?? 0);
    if (tm !== 0) return tm;
    const pj = (b.projects_completed ?? 0) - (a.projects_completed ?? 0);
    if (pj !== 0) return pj;
    return (b.id ?? 0) - (a.id ?? 0);
  })[0];
}

function phonesAsLines(
  phones:
    | { label: string; number: string; order: number; is_primary: boolean }[]
    | undefined
): string[] {
  if (!phones?.length) return [];
  const primary = phones.find((p) => p.is_primary);
  const rest = phones
    .filter((p) => !p.is_primary)
    .sort((a, b) => a.order - b.order || a.number.localeCompare(b.number));
  const ordered = primary ? [primary, ...rest] : rest;
  return ordered.map((p) => p.number?.trim()).filter(Boolean) as string[];
}

function emailsAsLines(
  emails:
    | { label: string; email: string; order: number; is_primary: boolean }[]
    | undefined
): string[] {
  if (!emails?.length) return [];
  const primary = emails.find((e) => e.is_primary);
  const rest = emails
    .filter((e) => !e.is_primary)
    .sort((a, b) => a.order - b.order || a.email.localeCompare(b.email));
  const ordered = primary ? [primary, ...rest] : rest;
  return ordered.map((e) => e.email?.trim()).filter(Boolean) as string[];
}

function localizeClosed(raw: string | null | undefined, closedLabel: string) {
  const s = (raw ?? "").trim();
  return s.toLowerCase() === "closed" ? closedLabel : s;
}

export default function ContactInfoClient({
  locale,
  labels,
}: {
  locale: Locale | string;
  labels: {
    title: string;
    intro: string;
    contact: {
      address: { title: string; info: string };
      phone: { title: string; info: string };
      email: { title: string; info: string };
    };
    business: {
      title: string;
      days: { weekdays: string; saturday: string; sunday: string };
      hours: { weekdays: string; saturday: string; closed: string };
    };
    consultation: { title: string; intro: string; cta: string };
  };
}) {
  const { data, isLoading, isError } = useOffices(locale as Locale, {
    pageSize: 100,
  });
  const offices = data?.results ?? [];
  const office = pickPrimaryOffice(offices);

  const addressText = !office
    ? labels.contact.address.info
    : [office.address, office.city?.name].filter(Boolean).join(", ");

  const phoneLines = phonesAsLines(office?.phones);
  const emailLines = emailsAsLines(office?.emails);

  const groupedHours = office?.grouped_hours?.length
    ? office.grouped_hours.map((g) => ({
        day: g.days,
        hours: localizeClosed(g.hours as any, labels.business.hours.closed),
      }))
    : [
        {
          day: labels.business.days.weekdays,
          hours: labels.business.hours.weekdays,
        },
        {
          day: labels.business.days.saturday,
          hours: labels.business.hours.saturday,
        },
        {
          day: labels.business.days.sunday,
          hours: labels.business.hours.closed,
        },
      ];

  const [isRTL, setIsRTL] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const dir =
      document.documentElement.getAttribute("dir") ||
      getComputedStyle(document.documentElement).direction ||
      "ltr";
    setIsRTL(dir === "rtl");
  }, []);
  const fromLeftProps = {
    direction: "horizontal" as const,
    logical: false,
    reverse: true,
    ease: "power3.out",
    distance: 300,
    threshold: 0.2,
    duration: 1.5,
  };

  if (isLoading) {
    return (
      <section
        className="py-16 lg:py-20 bg-gradient-to-b from-blue-900 to-blue-800 transition-colors duration-300 overflow-x-clip"
        role="status"
        aria-live="polite"
        aria-busy="true"
      >
        <div className="max-w-2xl mx-auto px-6">
          <div className="mb-12 animate-pulse">
            <div className="h-8 w-44 bg-blue-500 rounded mb-6" />
            <div className="space-y-3">
              <div className="h-4 w-full bg-blue-500/80 rounded" />
              <div className="h-4 w-5/6 bg-blue-500/70 rounded" />
            </div>
          </div>

          <div className="flex items-start gap-4 animate-pulse">
            <div className="w-12 h-12 bg-gradient-to-r from-[#2563EB]/80 to-[#1D4ED8]/80 rounded-lg flex-shrink-0" />
            <div className="flex-1">
              <div className="h-5 w-40 bg-blue-500 rounded mb-2" />
              <div className="space-y-2">
                <div className="h-4 w-4/5 bg-blue-500/80 rounded" />
                <div className="h-4 w-3/5 bg-blue-500/70 rounded" />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4 mt-8 animate-pulse">
            <div className="w-12 h-12 bg-gradient-to-r from-[#2563EB]/80 to-[#1D4ED8]/80 rounded-lg flex-shrink-0" />
            <div className="flex-1">
              <div className="h-5 w-36 bg-blue-500 rounded mb-2" />
              <div className="space-y-2">
                <div className="h-4 w-40 bg-blue-500/80 rounded" />
                <div className="h-4 w-32 bg-blue-500/70 rounded" />
              </div>
            </div>
          </div>

          <div className="flex items-start gap-4 mt-8 animate-pulse">
            <div className="w-12 h-12 bg-gradient-to-r from-[#2563EB]/80 to-[#1D4ED8]/80 rounded-lg flex-shrink-0" />
            <div className="flex-1">
              <div className="h-5 w-36 bg-blue-500 rounded mb-2" />
              <div className="space-y-2">
                <div className="h-4 w-3/4 bg-blue-500/80 rounded" />
                <div className="h-4 w-2/3 bg-blue-500/70 rounded" />
              </div>
            </div>
          </div>

          <div className="mb-12 mt-8 p-6 bg-sky-500 rounded-xl">
            <div className="animate-pulse">
              <div className="h-5 w-48 bg-sky-400 rounded mb-4" />
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex justify-between items-center">
                    <span className="h-4 w-24 bg-sky-400 rounded" />
                    <span className="h-4 w-32 bg-sky-300 rounded" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-sky-500 rounded-xl p-6">
            <div className="animate-pulse">
              <div className="h-5 w-56 bg-sky-400 rounded mb-4" />
              <div className="h-4 w-5/6 bg-sky-300 rounded mb-4" />
              <div className="h-12 w-52 bg-[#2563EB]/90 rounded-lg" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 lg:py-20 bg-gradient-to-b from-blue-900 to-blue-800 transition-colors duration-300 overflow-x-clip">
      <div className="max-w-2xl mx-auto px-6">
        <div className="mb-12">
          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            initialOpacity={0}
          >
            <h2 className="text-3xl font-bold text-white mb-6 transition-colors duration-300">
              {labels.title}
            </h2>
          </AnimatedContent>

          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            initialOpacity={0}
            delay={0.1}
          >
            <p className="text-slate-200 leading-relaxed transition-colors duration-300">
              {labels.intro}
            </p>
          </AnimatedContent>
        </div>

        <AnimatedContent {...fromLeftProps}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] rounded-lg flex-shrink-0 transition-colors duration-300">
              <i className="ri-map-pin-line text-white text-xl" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-2 transition-colors duration-300">
                {labels.contact.address.title}
              </h3>

              {isLoading ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 w-5/6 bg-blue-500/80 rounded" />
                  <div className="h-4 w-2/3 bg-blue-500/70 rounded" />
                  <div className="h-4 w-1/2 bg-blue-500/60 rounded" />
                </div>
              ) : isError ? (
                <p className="text-slate-200 whitespace-pre-line transition-colors duration-300">
                  {labels.contact.address.info}
                </p>
              ) : (
                <p className="text-slate-200 whitespace-pre-line transition-colors duration-300">
                  {addressText}
                </p>
              )}
            </div>
          </div>
        </AnimatedContent>

        <AnimatedContent {...fromLeftProps}>
          <div className="flex items-start gap-4 mt-8">
            <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] rounded-lg flex-shrink-0 transition-colors duration-300">
              <i className="ri-phone-line text-white text-xl" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-2 transition-colors duration-300">
                {labels.contact.phone.title}
              </h3>

              {isLoading ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 w-40 bg-blue-500/80 rounded" />
                  <div className="h-4 w-28 bg-blue-500/70 rounded" />
                </div>
              ) : isError ? (
                <p className="text-slate-200 transition-colors duration-300">
                  {labels.contact.phone.info}
                </p>
              ) : phoneLines.length ? (
                <div className="space-y-1">
                  {phoneLines.map((line, idx) => (
                    <div
                      key={idx}
                      dir="ltr"
                      className="text-slate-200 font-mono"
                    >
                      {line}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600 transition-colors duration-300">
                  {labels.contact.phone.info}
                </p>
              )}
            </div>
          </div>
        </AnimatedContent>

        <AnimatedContent {...fromLeftProps}>
          <div className="flex items-start gap-4 mt-8">
            <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] rounded-lg flex-shrink-0 transition-colors duration-300">
              <i className="ri-mail-line text-white text-xl" />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-2 transition-colors duration-300">
                {labels.contact.email.title}
              </h3>

              {isLoading ? (
                <div className="space-y-2 animate-pulse">
                  <div className="h-4 w-56 bg-blue-500/80 rounded" />
                  <div className="h-4 w-40 bg-blue-500/70 rounded" />
                </div>
              ) : isError ? (
                <p className="text-slate-200 transition-colors duration-300">
                  {labels.contact.email.info}
                </p>
              ) : emailLines.length ? (
                <div className="space-y-1">
                  {emailLines.map((line, idx) => (
                    <div key={idx} dir="ltr" className="text-slate-200">
                      {line}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-slate-600 transition-colors duration-300">
                  {labels.contact.email.info}
                </p>
              )}
            </div>
          </div>
        </AnimatedContent>

        <AnimatedContent {...fromLeftProps}>
          <div className="mb-12 mt-8 p-6 bg-sky-500 rounded-xl transition-colors duration-300">
            <h3 className="text-slate-900 font-semibold text-lg mb-4 transition-colors duration-300">
              {labels.business.title}
            </h3>
            <div className="space-y-3">
              {groupedHours.map((schedule, index) => (
                <div key={index} className="flex justify-between items-center">
                  <span className="text-slate-800 transition-colors duration-300">
                    {schedule.day}
                  </span>
                  <span className="text-slate-900 font-medium transition-colors duration-300">
                    {schedule.hours}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </AnimatedContent>

        <AnimatedContent {...fromLeftProps}>
          <div className="bg-sky-500 rounded-xl p-6 transition-colors duration-300">
            <h3 className="text-slate-900 font-semibold text-lg mb-4 transition-colors duration-300">
              {labels.consultation.title}
            </h3>
            <p className="text-slate-800 mb-4 transition-colors duration-300">
              {labels.consultation.intro}
            </p>
            <Button
              href="/request-service"
              variant="cta_blue"
              className="max-w-full text-center"
            >
              <i className="ri-calendar-line ltr:mr-3 rtl:ml-3 w-3 h-3 flex items-center justify-center" />
              {labels.consultation.cta}
            </Button>
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
