"use client";

import { Link } from "@/i18n/navigation";
import useProjects from "@/components/hooks/useProjects";
import Project, { ProjectImage } from "@/components/entities/Project";
import type { Locale } from "@/i18n/locales";
import Button from "../Button";
import Card from "../Card";
import AnimatedContent from "@/components/ui/AnimatedContent";
import Image from "next/image";

const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

const toAbsolute = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http")) return src;
  return `${apiBase.replace(/\/+$/, "")}/${src.replace(/^\/+/, "")}`;
};

const imageUrlFrom = (img?: ProjectImage): string => {
  if (!img) return "";
  if (typeof img === "string") return toAbsolute(img);
  return toAbsolute(
    (img as any).url ?? (img as any).image ?? (img as any).src ?? ""
  );
};

const techLabel = (t: any) => (typeof t === "string" ? t : t?.name ?? "");

export default function ProjectIntroClient({
  locale,
  labels,
}: {
  locale: Locale | string;
  labels: {
    featured: string;
    projects: string;
    loading: string;
    failed: string;
    empty: string;
    viewAll: string;
    subtitle: string;
    noImage: string;
    viewItemBase: string;
  };
}) {
  const { data = [], isLoading, isError } = useProjects(locale as Locale);

  const projects = (data as Project[])
    .filter((p: any) => ("is_featured" in p ? !!(p as any).is_featured : true))
    .slice(0, 3);

  if (isLoading) {
    return (
      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              {labels.featured}{" "}
              <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
                {labels.projects}
              </span>
            </h2>
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              {labels.loading}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse bg-blue-700 border border-blue-600 rounded-xl overflow-hidden"
              >
                <div className="h-48 bg-blue-600" />
                <div className="p-6">
                  <div className="h-4 w-24 mb-3 bg-blue-500 rounded" />
                  <div className="h-6 w-3/4 mb-2 bg-blue-500 rounded" />
                  <div className="h-4 w-full mb-2 bg-blue-500 rounded" />
                  <div className="h-4 w-5/6 bg-blue-500 rounded" />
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
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {labels.featured}{" "}
            <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
              {labels.projects}
            </span>
          </h2>
          <p className="text-red-300">{labels.failed}</p>
        </div>
      </section>
    );
  }

  if (projects.length === 0) {
    return (
      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {labels.featured}{" "}
            <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
              {labels.projects}
            </span>
          </h2>
          <p className="text-blue-100 mb-8">{labels.empty}</p>
          <Button variant="cta_emerald" href="/projects">
            <span className="transition-all duration-500 group-hover:translate-x-1.5">
              {labels.viewAll}
            </span>
          </Button>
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
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              {labels.featured}{" "}
              <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent">
                {labels.projects}
              </span>
            </h2>
          </AnimatedContent>

          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            initialOpacity={0}
            delay={0.1}
          >
            <p className="text-xl text-blue-100 max-w-3xl mx-auto">
              {labels.subtitle}
            </p>
          </AnimatedContent>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, i) => {
            const cover = imageUrlFrom(project.images?.[0]);
            const id = (project as any).id;

            const anim =
              i === 0
                ? { direction: "horizontal" as const, reverse: true }
                : i === 1
                ? { direction: "vertical" as const, reverse: false }
                : { direction: "horizontal" as const, reverse: false };

            return (
              <AnimatedContent
                key={id ?? project.title}
                {...anim}
                distance={300}
                duration={1.5}
                ease="power3.out"
                initialOpacity={0}
                animateOpacity
                scale={1}
                threshold={0.2}
                delay={i * 0.08}
              >
                <Card variant="glow" innerClassName="p-0 transform-gpu">
                  <div className="relative w-full h-48 sm:h-56 lg:h-60 overflow-hidden rounded-xl ring-1 ring-white/15 transition">
                    {id != null ? (
                      <Link
                        href={{
                          pathname: "/projects/[id]",
                          params: { id: String(id) },
                        }}
                        aria-label={`${labels.viewItemBase}: ${project.title}`}
                        className="block h-full"
                      >
                        {cover ? (
                          <div className="relative h-full">
                            <Image
                              src={cover}
                              alt={project.title || ""}
                              fill
                              className="object-cover object-top transition-transform duration-300 hover:scale-105"
                              sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                              priority={i < 2}
                            />
                          </div>
                        ) : (
                          <div className="absolute inset-0 flex items-center justify-center text-blue-100">
                            {labels.noImage}
                          </div>
                        )}
                      </Link>
                    ) : cover ? (
                      <div className="relative h-full">
                        <Image
                          src={cover}
                          alt={project.title || ""}
                          fill
                          className="object-cover object-top transition-transform duration-300 hover:scale-105"
                          sizes="(min-width:1024px) 33vw, (min-width:768px) 50vw, 100vw"
                          priority={i < 2}
                        />
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-blue-100">
                        {labels.noImage}
                      </div>
                    )}
                  </div>

                  <div className="flex min-h-[300px] flex-col p-6">
                    <div className="flex flex-col">
                      <h3 className="text-xl font-semibold text-white mb-2">
                        {project.title}{" "}
                        {id != null && (
                          <Link
                            href={{
                              pathname: "/projects/[id]",
                              params: { id: String(id) },
                            }}
                            aria-label={`${labels.viewItemBase}: ${project.title}`}
                          >
                            <span className="group inline-flex items-center align-middle text-blue-200 hover:text-white transition-colors rounded-full px-1.5 py-1">
                              <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-5 w-5 transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:-translate-y-px group-hover:scale-110"
                              >
                                <path d="M5 12h12" />
                                <path d="M12 5l7 7-7 7" />
                              </svg>
                            </span>
                          </Link>
                        )}
                      </h3>

                      <p className="text-blue-100 text-sm leading-relaxed line-clamp-3 mb-6">
                        {(project as any).description}
                      </p>
                    </div>

                    <div className="flex-1" />

                    <div className="flex flex-wrap-reverse gap-2">
                      {((project as any).technologies ?? [])
                        .slice(0, 3)
                        .map((tch: any, idx: number) => {
                          const label = techLabel(tch);
                          if (!label) return null;
                          const key =
                            typeof tch === "string"
                              ? `${label}-${idx}`
                              : (tch as any).id ?? `${label}-${idx}`;
                          return (
                            <span
                              key={key}
                              className="px-3 py-1 bg-blue-900 text-blue-100 text-xs rounded-full border border-blue-900"
                            >
                              {label}
                            </span>
                          );
                        })}
                    </div>
                  </div>
                </Card>
              </AnimatedContent>
            );
          })}
        </div>

        <div className="text-center mt-12">
          <Button variant="cta_emerald" href="/projects">
            <span className="transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-sky-400">
              {labels.viewAll}
            </span>
          </Button>
        </div>
      </div>
    </section>
  );
}
