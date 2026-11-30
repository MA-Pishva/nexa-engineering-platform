"use client";

import { Link } from "@/i18n/navigation";
import useProject from "@/components/hooks/useProject";
import { ProjectImage } from "@/components/entities/Project";
import type { Locale } from "@/i18n/locales";
import Image from "next/image";
import Button from "@/components/ui/Button";
import AnimatedContent from "@/components/ui/AnimatedContent";
import { ProjectDetailsPageSkeleton } from "./ProjectDetailsPageSkeleton";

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

export default function ProjectDetailClient({
  projectId,
  locale,
  labels,
}: {
  projectId: string;
  locale: Locale | string;
  labels: {
    loading: string;
    notFoundTitle: string;
    notFoundSubtitle: string;
    backToProjects: string;
    labels: {
      client: string;
      value: string;
      duration: string;
      location: string;
    };
    sections: {
      challenges: string;
      solutions: string;
      technologies: string;
      results: string;
    };
    cta: { title: string; subtitle: string; button: string };
  };
}) {
  const {
    data: project,
    isLoading,
    isError,
  } = useProject(projectId, locale as Locale);

if (isLoading) {
  return <ProjectDetailsPageSkeleton labels={labels}  />;
}


  if (isError || !project) {
    return (
      <div className="min-h-screen bg-[#0D1117] flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">
            {labels.notFoundTitle}
          </h1>
          <p className="text-gray-400 mb-8">{labels.notFoundSubtitle}</p>
          <Link
            href="/projects"
            className="px-6 py-3 bg-[#3B82F6] text-white font-semibold rounded-lg hover:shadow-lg transition-all duration-300 cursor-pointer whitespace-nowrap"
          >
            {labels.backToProjects}
          </Link>
        </div>
      </div>
    );
  }

  const heroImage = imageUrlFrom(project.images?.[0]);

  return (
    <div className="min-h-screen bg-[#0D1117] transition-colors duration-300">
      <section className="relative w-full h-[100svh] overflow-hidden">
        <div className="absolute inset-0">
          {heroImage ? (
            <Image
              src={heroImage}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center h-auto w-auto"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-blue-900 to-indigo-900" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0D1117]/90 to-[#0D1117]/70" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 h-full flex items-center">
          <div className="max-w-4xl pt-24 pb-16">
            {!!project.category && (
              <span className="px-3 py-1 bg-[#3B82F6] text-white text-sm font-semibold rounded-full mb-4 inline-block">
                {project.category}
              </span>
            )}

            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {project.title}
            </h1>

            {!!project.description && (
              <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-8 leading-relaxed">
                {project.description}
              </p>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <div className="text-sm text-gray-400 mb-1">
                  {labels.labels.client}
                </div>
                <div className="text-white font-semibold">{project.client}</div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">
                  {labels.labels.value}
                </div>
                <div className="text-[#3B82F6] font-semibold">
                  {project.project_value ?? "—"}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">
                  {labels.labels.duration}
                </div>
                <div className="text-white font-semibold">
                  {project.duration}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400 mb-1">
                  {labels.labels.location}
                </div>
                <div className="text-white font-semibold">
                  {project.location}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 mb-20">
            <AnimatedContent
              direction="horizontal"
              logical={false}
              reverse={true}
              ease="power3.out"
              distance={300}
              threshold={0.2}
              duration={1.5}
            >
              <div className="block">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
                  {labels.sections.challenges}
                </h2>
                <ul className="space-y-4">
                  {(project.challenges ?? []).map((c) => (
                    <li key={c.id} className="flex items-start">
                      <i className="ri-alert-line w-5 h-5 flex items-center justify-center text-red-500 mt-1 ltr:mr-3 rtl:ml-3 flex-shrink-0" />
                      <span className="text-sm sm:text-base text-gray-300">
                        {c.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </AnimatedContent>

            <AnimatedContent
              direction="horizontal"
              logical={false}
              reverse={false}
              ease="power3.out"
              distance={300}
              threshold={0.2}
              duration={1.5}
            >
              <div className="block">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
                  {labels.sections.solutions}
                </h2>
                <ul className="space-y-4">
                  {(project.solutions ?? []).map((s) => (
                    <li key={s.id} className="flex items-start">
                      <i className="ri-check-line w-5 h-5 flex items-center justify-center text-green-500 mt-1 ltr:mr-3 rtl:ml-3 flex-shrink-0" />
                      <span className="text-sm sm:text-base text-gray-300">
                        {s.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </AnimatedContent>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <AnimatedContent
              direction="horizontal"
              logical={false}
              reverse={true}
              ease="power3.out"
              distance={300}
              threshold={0.2}
              duration={1.5}
            >
              <div className="block">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
                  {labels.sections.technologies}
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  {(project.technologies ?? []).map((tech) => (
                    <div
                      key={tech.id}
                      className="px-4 py-2 bg-sky-500 rounded-lg text-white text-sm font-medium transition-colors duration-300"
                    >
                      {tech.name}
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedContent>

            <AnimatedContent
              direction="horizontal"
              logical={false}
              reverse={false}
              ease="power3.out"
              distance={300}
              threshold={0.2}
              duration={1.5}
            >
              <div className="block">
                <h2 className="text-2xl md:text-3xl font-bold text-white mb-6">
                  {labels.sections.results}
                </h2>
                <ul className="space-y-4">
                  {(project.results ?? []).map((r) => (
                    <li key={r.id} className="flex items-start">
                      <i className="ri-trophy-line w-5 h-5 flex items-center justify-center text-[#3B82F6] mt-1 ltr:mr-3 rtl:ml-3 flex-shrink-0" />
                      <span className="text-sm sm:text-base text-gray-300">
                        {r.description}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </AnimatedContent>
          </div>

          <div className="text-center mt-20">
            <AnimatedContent
              direction="vertical"
              distance={100}
              duration={1}
              initialOpacity={0}
            >
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
                {labels.cta.title}
              </h3>
            </AnimatedContent>

            <AnimatedContent
              direction="vertical"
              distance={100}
              duration={1}
              initialOpacity={0}
              delay={0.1}
            >
              <p className="text-sm sm:text-base text-gray-300 mb-8 max-w-2xl mx-auto">
                {labels.cta.subtitle}
              </p>
            </AnimatedContent>

            <Button
              href="/request-service"
              variant="cta_blue"
              className="max-w-full text-center"
            >
              <i className="ri-calendar-line ltr:mr-3 rtl:ml-3 w-3 h-3 flex items-center justify-center" />
              {labels.cta.button}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
