"use client";

import dynamic from "next/dynamic";
import useOffices from "@/components/hooks/useOffices";
import type { Locale } from "@/i18n/locales";
import AnimatedContent from "@/components/ui/AnimatedContent";
import { useEffect, useState } from "react";

const CountUp = dynamic(() => import("@/components/ui/CountUp"), {
  ssr: false,
});

function getGroupSep(locale: string) {
  const parts = new Intl.NumberFormat(locale).formatToParts(1000);
  return parts.find((p) => p.type === "group")?.value ?? ",";
}

function plus(n: number | undefined, locale: string) {
  return n && n > 0 ? `${n.toLocaleString(locale)}+` : "—";
}

const SYMBOL_TO_CODE: Record<string, string> = {
  $: "USD",
};

const CODE_TO_DISPLAY: Record<string, string> = {
  USD: "$",
};

function parseInvestmentString(input?: string | null): {
  value: number | null;
  code?: string;
  display?: string;
} {
  if (!input) return { value: null };

  const s = input.trim();
  if (!s) return { value: null };

  const codeMatch = s.match(/\b([A-Z]{3})\b/);
  let code = codeMatch?.[1];

  const sym = Object.keys(SYMBOL_TO_CODE).find((sym) => s.includes(sym));
  if (!code && sym) code = SYMBOL_TO_CODE[sym];

  const numMatch = s.match(/([\d.,]+)\s*([kmbt]|million|billion|trillion)?/i);
  if (!numMatch)
    return {
      value: null,
      code,
      display: code ? CODE_TO_DISPLAY[code] ?? code : undefined,
    };

  const rawNum = numMatch[1];
  const suffix = (numMatch[2] || "").toLowerCase();

  let normalized = rawNum.replace(/,/g, "");
  const dotIdx = normalized.indexOf(".");
  if (dotIdx !== -1) {
    normalized =
      normalized.slice(0, dotIdx + 1) +
      normalized.slice(dotIdx + 1).replace(/\./g, "");
  }

  let n = Number(normalized);
  if (!isFinite(n))
    return {
      value: null,
      code,
      display: code ? CODE_TO_DISPLAY[code] ?? code : undefined,
    };

  const mult =
    suffix === "k"
      ? 1e3
      : suffix === "m"
      ? 1e6
      : suffix === "b"
      ? 1e9
      : suffix === "t"
      ? 1e12
      : suffix === "million"
      ? 1e6
      : suffix === "billion"
      ? 1e9
      : suffix === "trillion"
      ? 1e12
      : 1;

  n = Math.round(n * mult);

  const display = code ? CODE_TO_DISPLAY[code] ?? code : sym ?? undefined;
  return { value: n, code, display };
}

function NumberStat({
  ready,
  value,
  sep,
  suffix = "+",
}: {
  ready: boolean;
  value: number;
  sep: string;
  suffix?: string;
}) {
  return (
    <div className="text-3xl font-bold text-white mb-2">
      {!ready ? (
        "—"
      ) : (
        <>
          <CountUp
            key={`${value}-${sep}-${suffix}`}
            from={0}
            to={value}
            separator={sep}
            direction="up"
            duration={1.2}
            className="count-up-text"
          />
          <span>{suffix}</span>
        </>
      )}
    </div>
  );
}

function CurrencyStat({
  ready,
  investmentRaw,
  sep,
  unitLabel = "USD",
}: {
  ready: boolean;
  investmentRaw: string | "—";
  sep: string;
  unitLabel?: string;
}) {
  if (!ready) {
    return <div className="text-3xl font-bold text-white mb-2">—</div>;
  }

  const parsed = parseInvestmentString(investmentRaw);
  if (!parsed.value) {
    return (
      <div className="text-3xl font-bold text-white mb-2">
        {investmentRaw || "—"}
      </div>
    );
  }

  return (
    <div className="text-3xl font-bold text-white mb-2">
      {parsed.display && <span className="mr-1">{parsed.display} </span>}
      <CountUp
        key={`inv-${parsed.value}-${sep}-${parsed.display ?? ""}`}
        from={0}
        to={parsed.value}
        separator={sep}
        direction="up"
        duration={1.6}
        className="count-up-text"
      />{" "}
      {unitLabel}
    </div>
  );
}

export default function ProjectsStatsClient({
  locale,
  labels,
}: {
  locale: Locale | string;
  labels: {
    totalInvestment: string;
    countries: string;
    teamMembers: string;
    yearsExperience: string;
  };
}) {
  const { data, isLoading, isError } = useOffices(locale as Locale, {
    pageSize: 100,
  });
  const ready = !isLoading && !isError;
  const sep = getGroupSep(String(locale));

  const offices = data?.results ?? [];

  const totalInvestment =
    offices.find((o) => (o.total_investment || "").trim().length > 0)
      ?.total_investment ?? "—";

  const totalCountries = offices.length
    ? Math.max(...offices.map((o) => o.countries ?? 0))
    : 0;
  const totalTeam = offices.reduce((a, o) => a + (o.team_members ?? 0), 0);
  const yearsExp = offices.length
    ? Math.max(...offices.map((o) => o.years_experience ?? 0))
    : 0;

  const countriesVal = ready ? totalCountries : 0;
  const teamVal = ready ? totalTeam : 0;
  const yearsVal = ready ? yearsExp : 0;
  const unitLabel = String(locale).startsWith("fa") ? "دلار آمریکا" : "USD";

  const [cols, setCols] = useState(1);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqlMd = window.matchMedia("(min-width: 768px)");
    const update = () => setCols(mqlMd.matches ? 4 : 1);
    update();

    const onChange = () => update();
    try {
      mqlMd.addEventListener("change", onChange);
    } catch {
      mqlMd.addListener(onChange);
    }
    return () => {
      try {
        mqlMd.removeEventListener("change", onChange);
      } catch {
        mqlMd.removeListener(onChange);
      }
    };
  }, []);

  const animFor = (idx: number) => {
    if (cols === 1) {
      const fromLeft = idx % 2 === 0;
      return {
        direction: "horizontal" as const,
        logical: false,
        reverse: fromLeft,
      };
    }
    const col = idx % 4;
    const fromLeft = col < 2;
    return {
      direction: "horizontal" as const,
      logical: false,
      reverse: fromLeft,
    };
  };

  return (
    <section className="py-30 bg-gradient-to-b to-blue-900 from-blue-800 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="text-center group">
            <AnimatedContent
              {...animFor(0)}
              ease="power3.out"
              distance={400}
              threshold={0.25}
              duration={1.5}
            >
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A] rounded-2xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <i
                  className="ri-money-dollar-circle-line text-2xl text-white"
                  aria-hidden="true"
                />
              </div>
            </AnimatedContent>
            <CurrencyStat
              ready={ready}
              investmentRaw={totalInvestment}
              sep={sep}
              unitLabel={unitLabel}
            />

            <div className="text-gray-400">{labels.totalInvestment}</div>
          </div>

          <div className="text-center group">
            <AnimatedContent
              {...animFor(1)}
              ease="power3.out"
              distance={300}
              threshold={0.25}
              duration={1.5}
            >
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A] rounded-2xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <i
                  className="ri-global-line text-2xl text-white"
                  aria-hidden="true"
                />
              </div>
            </AnimatedContent>
            <NumberStat ready={ready} value={countriesVal} sep={sep} />
            <div className="text-gray-400">{labels.countries}</div>
          </div>

          <div className="text-center group">
            <AnimatedContent
              {...animFor(2)}
              ease="power3.out"
              distance={300}
              threshold={0.25}
              duration={1.5}
            >
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A] rounded-2xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <i
                  className="ri-team-line text-2xl text-white"
                  aria-hidden="true"
                />
              </div>
            </AnimatedContent>
            <NumberStat ready={ready} value={teamVal} sep={sep} />
            <div className="text-gray-400">{labels.teamMembers}</div>
          </div>

          <div className="text-center group">
            <AnimatedContent
              {...animFor(3)}
              ease="power3.out"
              distance={300}
              threshold={0.25}
              duration={1.5}
            >
              <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A] rounded-2xl mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">
                <i
                  className="ri-award-line text-2xl text-white"
                  aria-hidden="true"
                />
              </div>
            </AnimatedContent>
            <NumberStat ready={ready} value={yearsVal} sep={sep} />
            <div className="text-gray-400">{labels.yearsExperience}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
