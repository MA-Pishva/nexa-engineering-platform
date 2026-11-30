"use client";

import useServices from "@/components/hooks/useServices";
import type Service from "@/components/entities/Service";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/locales";
import Button from "../Button";
import Card from "@/components/ui/Card";
import AnimatedContent from "@/components/ui/AnimatedContent";
import Image from "next/image";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
const toAbsolute = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http")) return src;
  return `${apiBase.replace(/\/+$/, "")}/${src.replace(/^\/+/, "")}`;
};

export default function ServiceIntroClient({
  locale,
  labels,
}: {
  locale: Locale | string;
  labels: {
    loading: string;
    failed: string;
    empty: string;
    exploreAll: string;
    subtitle: string;
    noImage: string;
  };
}) {
  const t = useTranslations("ServiceIntro");
  const { data = [], isLoading, isError } = useServices(locale as Locale);
  const services = (data as Service[]).slice(0, 4);

  const Title = (
    <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
      {t.rich("title_html", {
        span: (chunks) => (
          <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent">
            {chunks}
          </span>
        ),
      })}
    </h2>
  );

  const AnimatedTitle = (
    <AnimatedContent
      direction="vertical"
      distance={100}
      duration={1}
      ease="power3.out"
      initialOpacity={0}
      threshold={0.25}
    >
      {Title}
    </AnimatedContent>
  );

  if (isLoading) {
    return (
      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16 text-white">
            {AnimatedTitle}
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              {labels.loading}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-blue-700 border border-blue-600 rounded-xl p-6"
              >
                <div className="w-12 h-12 mb-4 rounded-lg bg-blue-600" />
                <div className="h-5 w-2/3 mb-3 rounded bg-blue-500" />
                <div className="h-4 w-full mb-2 rounded bg-blue-500" />
                <div className="h-4 w-5/6 rounded bg-blue-500" />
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
        <div className="max-w-7xl mx-auto px-6 text-center">
          {AnimatedTitle}
          <p className="text-[#EF4444]">{labels.failed}</p>
        </div>
      </section>
    );
  }

  if (services.length === 0) {
    return (
      <section className="py-20 bg-gradient-to-b to-blue-900 from-blue-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          {AnimatedTitle}
          <p className="text-[#6C757D] mb-8">{labels.empty}</p>
          <Button variant="cta_emerald" href="/services">
            <span className="transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-sky-300">
              {labels.exploreAll}
            </span>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gradient-to-b to-blue-900 from-blue-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          {AnimatedTitle}

          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            delay={0.1}
            ease="power3.out"
            initialOpacity={0}
            threshold={0.25}
          >
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              {labels.subtitle}
            </p>
          </AnimatedContent>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, i) => {
            const slideFromLeft = i < 2;

            return (
              <AnimatedContent
                key={service.id ?? service.title}
                direction="horizontal"
                reverse={slideFromLeft}
                distance={300}
                duration={1.5}
                ease="power3.out"
                initialOpacity={0}
                animateOpacity
                scale={1}
                threshold={0.2}
                delay={i * 0.08}
              >
                <Card
                  variant="glass3d"
                  className="max-w-[340px] mx-auto transform-gpu will-change-transform"
                  innerClassName="p-6"
                >
                  <div className="w-12 h-12 flex items-center justify-center bg-gradient-to-r from-[#007BFF] to-[#0056B3] rounded-lg mb-4">
                    <i className="ri-tools-line text-white text-2xl" aria-hidden="true" />
                  </div>

                  <h3 className="text-xl font-semibold text-[#1A202C] mb-3">
                    {service.title}
                  </h3>

                  <p className="text-[#6C757D] mb-4 leading-relaxed line-clamp-3">
                    {service.description}
                  </p>

                  {service.image_url ? (
                    <div className="mb-4">
                      <div className="relative w-full h-40">
                        <Image
                          src={toAbsolute(service.image_url)}
                          alt={service.title || ""}
                          fill
                          sizes="(min-width:1024px) 20rem, (min-width:768px) 40vw, 100vw"
                          className="object-cover object-top rounded-lg"
                          priority={i < 2}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mb-4 w-full h-40 flex items-center justify-center text-[#6C757D] rounded-lg border border-[#DEE2E6] bg-[#F8F9FA]">
                      {labels.noImage}
                    </div>
                  )}

                  <ul className="space-y-2">
                    {(service.tags ?? []).slice(0, 3).map((tag) => (
                      <li
                        key={tag.id ?? tag.tag_name}
                        className="flex items-center text-sm text-black"
                      >
                        <i className="ri-check-line text-green-700 mr-2" aria-hidden="true" />
                        <span>{tag.tag_name}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              </AnimatedContent>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Button variant="cta_emerald" href="/services">
            <span className="transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-sky-400">
              {labels.exploreAll}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
