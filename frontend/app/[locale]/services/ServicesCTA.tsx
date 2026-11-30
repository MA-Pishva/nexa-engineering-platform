"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Button from "@/components/ui/Button";
import AnimatedContent from "@/components/ui/AnimatedContent";

export default function ServicesCTA() {
  const t = useTranslations("ServicesCTA");
  const n = useTranslations("Nav");

  const title = t.rich("title_html", {
    start: (chunks) => <span className="block">{chunks}</span>,
    span: (chunks) => (
      <span className="block bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent">
        {chunks}
      </span>
    ),
    end: (chunks) => <span className="block">{chunks}</span>,
  });

  const [isRow, setIsRow] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(min-width: 640px)");
    const update = () => setIsRow(mql.matches);
    update();
    const onChange = () => update();
    try {
      mql.addEventListener("change", onChange);
    } catch {
      mql.addListener(onChange);
    }
    return () => {
      try {
        mql.removeEventListener("change", onChange);
      } catch {
        mql.removeListener(onChange);
      }
    };
  }, []);

  const animFor = (idx: number) => ({
    direction: "horizontal" as const,
    logical: false,
    reverse: idx === 0,
  });

  return (
    <section className="py-20 relative overflow-hidden bg-gradient-to-b from-blue-900 to-blue-800">
      <div className="relative max-w-7xl mx-auto px-6 text-center">
        <AnimatedContent
          direction="vertical"
          distance={100}
          duration={1}
          initialOpacity={0}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            <span className="rtl:flex rtl:flex-col rtl:space-y-3">{title}</span>
          </h2>
        </AnimatedContent>

        <AnimatedContent
          direction="vertical"
          distance={100}
          duration={1}
          initialOpacity={0}
          delay={0.1}
        >
          <p className="text-xl text-gray-200 mb-10 max-w-3xl mx-auto">
            {t("subtitle", { brand: n("brand") })}
          </p>
        </AnimatedContent>

        <div className="flex flex-col sm:flex-row gap-6 justify-center">
          <div className="w-full sm:w-auto">
            <AnimatedContent
              {...animFor(0)}
              ease="power3.out"
              distance={300}
              threshold={0.5}
              duration={1.5}
            >
              <Button
                href="/request-service"
                variant="cta_blue"
                className="w-full sm:w-auto text-center"
              >
                <i className="ri-calendar-line ltr:mr-3 rtl:ml-3 w-3 h-3 flex items-center justify-center" />
                {t("primary")}
              </Button>
            </AnimatedContent>
          </div>

          <div className="w-full sm:w-auto">
            <AnimatedContent
              {...animFor(1)}
              ease="power3.out"
              distance={300}
              threshold={0.5}
              duration={1.5}
            >
              <Button
                variant="cta_emerald"
                href="/projects"
                className="w-full sm:w-auto"
              >
                <span className="transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-sky-300 flex flex-wrap">
                  {t("secondary")}
                  <i className="ri-eye-line ltr:ml-3 rtl:mr-3 w-6 h-6 flex items-center justify-center" />
                </span>
              </Button>
            </AnimatedContent>
          </div>
        </div>
      </div>
    </section>
  );
}
