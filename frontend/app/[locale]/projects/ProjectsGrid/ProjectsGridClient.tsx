"use client";

import { Link } from "@/i18n/navigation";
import useProjects from "@/components/hooks/useProjects";
import type Project from "@/components/entities/Project";
import { useTranslations } from "next-intl";
import type { Locale } from "@/i18n/locales";
import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import AnimatedContent from "@/components/ui/AnimatedContent";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

const PAGE_SIZE = 6;
const SECTION_ID = "projects";
const HEADER_OFFSET = 96;

const toAbsolute = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http")) return src;
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
  return `${base.replace(/\/+$/, "")}/${src.replace(/^\/+/, "")}`;
};

const getImageSrc = (images: Project["images"] | undefined): string | null => {
  if (!images?.length) return null;
  for (const it of images) {
    if (!it) continue;
    if (typeof it === "string") {
      if (it.trim()) return it;
      continue;
    }
    const candidate = it.url || (it as any).image || (it as any).src;
    if (candidate && String(candidate).trim()) return String(candidate);
  }
  return null;
};

export default function ProjectsGridClient({
  locale,
  title,
  labels,
}: {
  locale: Locale | string;
  title: ReactNode;
  labels: {
    loading: string;
    failed: string;
    empty: string;
    subtitle: string;
    noImage: string;
    viewDetails: string;
  };
}) {
  const t = useTranslations("ProjectsGrid");

  const {
    data: projects = [],
    isLoading,
    isError,
  } = useProjects(locale as Locale);

  const [cols, setCols] = useState(1);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqlLg = window.matchMedia("(min-width: 1024px)");
    const update = () => setCols(mqlLg.matches ? 2 : 1);
    update();

    const onChange = () => update();
    try {
      mqlLg.addEventListener("change", onChange);
    } catch {
      mqlLg.addListener(onChange);
    }
    return () => {
      try {
        mqlLg.removeEventListener("change", onChange);
      } catch {
        mqlLg.removeListener(onChange);
      }
    };
  }, []);

  const animForIndex = (i: number) => {
    if (cols === 1) {
      return {
        direction: "horizontal" as const,
        reverse: i % 2 == 0 ? true : false,
      };
    }
    const col = i % 2;
    return {
        direction: "horizontal" as const,
        logical: false,
        reverse: col === 0,
    };
  };

  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil((projects?.length ?? 0) / PAGE_SIZE)),
    [projects]
  );

  const parsePage = (value: string | null) => {
    const n = Number(value ?? "1");
    if (!Number.isFinite(n) || n < 1) return 1;
    return Math.min(totalPages, Math.trunc(n));
  };

  const [page, setPage] = useState<number>(() =>
    parsePage(searchParams.get("page"))
  );

  useEffect(() => {
    const next = parsePage(searchParams.get("page"));
    if (next !== page) setPage(next);
  }, [searchParams, totalPages]);

  const sectionRef = useRef<HTMLElement | null>(null);
  const shouldScrollRef = useRef(false);

  useEffect(() => {
    if (!shouldScrollRef.current) return;
    shouldScrollRef.current = false;

    const el = sectionRef.current ?? document.getElementById(SECTION_ID);
    if (!el || typeof window === "undefined") return;
    const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
    window.scrollTo({ top: y, behavior: "smooth" });
  }, [page]);

  const goToPage = (next: number) => {
    const clamped = Math.min(Math.max(1, next), totalPages);
    shouldScrollRef.current = true;
    setPage(clamped);

    const params = new URLSearchParams(searchParams.toString());
    if (clamped === 1) params.delete("page");
    else params.set("page", String(clamped));

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const start = (page - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  const pagedProjects = projects.slice(start, end);

  const getPageItems = () => {
    const items: (number | "…")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) items.push(i);
      return items;
    }
    items.push(1);
    if (page > 3) items.push("…");
    const middleStart = Math.max(2, page - 1);
    const middleEnd = Math.min(totalPages - 1, page + 1);
    for (let i = middleStart; i <= middleEnd; i++) items.push(i);
    if (page < totalPages - 2) items.push("…");
    items.push(totalPages);
    return items;
  };

  if (isLoading) {
    const SKELETON_COUNT = PAGE_SIZE;

    return (
      <section
        id={SECTION_ID}
        ref={sectionRef}
        className="py-20 bg-gradient-to-b from-blue-900 to-blue-800 scroll-mt-24"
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

          <div className="grid lg:grid-cols-2 gap-8 items-stretch">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <div key={`proj-skeleton-${i}`} className="h-full">
                <div
                  className="
                    group h-full rounded-2xl overflow-hidden flex flex-col
                    bg-blue-700/60 border border-blue-600 backdrop-blur-sm
                    animate-pulse
                  "
                  role="status"
                  aria-label={labels.loading}
                >
                  <div className="relative overflow-hidden">
                    <div className="w-full h-64 bg-blue-600" />
                    <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4">
                      <div className="h-6 w-28 rounded-full bg-blue-500/80 border border-blue-400/40" />
                    </div>
                  </div>

                  <div className="p-8 flex flex-col flex-1">
                    <div className="h-6 w-2/3 rounded bg-blue-500 mb-3" />

                    <div className="flex items-center justify-between mb-4">
                      <div className="h-4 w-40 rounded bg-blue-500/80" />
                      <div className="h-4 w-24 rounded bg-blue-500/80" />
                    </div>

                    <div className="h-4 w-full rounded bg-blue-500/70 mb-2" />
                    <div className="h-4 w-5/6 rounded bg-blue-500/70 mb-6" />

                    <div className="flex items-center justify-between mt-auto pt-2">
                      <div className="flex items-center">
                        <div className="w-4 h-4 rounded bg-blue-600 ltr:mr-2 rtl:ml-2" />
                        <div className="h-4 w-24 rounded bg-blue-500/80" />
                      </div>
                      <div className="h-4 w-24 rounded bg-blue-500/80" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError || projects.length === 0) {
    return (
      <section
        id={SECTION_ID}
        ref={sectionRef}
        className="py-20 bg-gradient-to-b from-blue-900 to-blue-800 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-6">
          <p className={isError ? "text-red-400" : "text-gray-300"}>
            {isError ? labels.failed : labels.empty}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id={SECTION_ID}
      ref={sectionRef}
      className="py-20 bg-gradient-to-b from-blue-900 to-blue-800 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <AnimatedContent
            direction="vertical"
            distance={100}
            duration={1}
            initialOpacity={0}
          >
            <h2 className="text-4xl font-bold text-white mb-6">{title}</h2>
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

        <div className="grid lg:grid-cols-2 gap-8 items-stretch">
          {pagedProjects.map((project, idxOnPage) => {
            const key = project.id ?? start + idxOnPage;
            const linkId = project.id ?? start + idxOnPage;
            const imgSrc = getImageSrc(project.images);
            const anim = animForIndex(idxOnPage);

            return (
              <AnimatedContent
                key={key}
                direction={anim.direction}
                reverse={anim.reverse}
                logical={anim.direction === "horizontal" ? false : undefined}
                ease="power3.out"
                distance={300}
                threshold={0.2}
                duration={1.5}
              >
                <div className="h-full">
                  <div
                    className="
                      group h-full rounded-2xl overflow-hidden flex flex-col
                      bg-gradient-to-br from-blue-900/80 via-blue-800/80 to-indigo-900/80
                      border border-sky-400/20
                      transition-all duration-500 transform-gpu
                      hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(2,6,23,0.6)]
                      hover:border-sky-300/40
                    "
                  >
                    <div className="relative overflow-hidden">
                      {imgSrc ? (
                        <div className="relative w-full h-64">
                          <Image
                            src={toAbsolute(imgSrc)}
                            alt={project.title || ""}
                            fill
                            className="
                              object-cover object-top
                              transition-transform duration-500 transform-gpu
                              group-hover:scale-105
                            "
                            sizes="(min-width:1024px) 50vw, 100vw"
                            priority={idxOnPage < 2}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-64 flex items-center justify-center text-blue-100/70">
                          {labels.noImage}
                        </div>
                      )}

                      <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4">
                        <span
                          className="px-3 py-1 text-white text-xs font-semibold rounded-full
                                     bg-gradient-to-r from-sky-500 to-indigo-500 border border-white/10"
                        >
                          {project.category}
                        </span>
                      </div>
                    </div>

                    <div className="p-8 flex flex-col flex-1">
                      <h3 className="text-2xl font-bold text-white mb-3">
                        {project.title}
                      </h3>

                      <div className="flex items-center justify-between mb-4 text-sm">
                        <span className="text-blue-100/90">
                          {t("client", { client: project.client })}
                        </span>
                        <span className="text-sky-300 font-semibold">
                          {project.project_value}
                        </span>
                      </div>

                      <p className="text-blue-100/80 leading-relaxed mb-6">
                        {project.description}
                      </p>

                      <div className="flex items-center justify-between mt-auto pt-2">
                        <div className="flex items-center text-blue-100/90">
                          <i className="ri-time-line w-4 h-4 ltr:mr-2 rtl:ml-2" />
                          <span className="text-sm">{project.duration}</span>
                        </div>

                        <Link
                          href={{
                            pathname: "/projects/[id]",
                            params: { id: String(linkId) },
                          }}
                          className="
                            inline-flex items-center font-semibold
                            text-sky-300 transition-all duration-300
                            group-hover:translate-x-2 group-hover:text-white
                          "
                        >
                          {labels.viewDetails}
                          <i className="ri-arrow-right-line ltr:ml-2 rtl:mr-2 w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedContent>
            );
          })}
        </div>

        <nav
          className="mt-12 flex items-center justify-center gap-2"
          role="navigation"
          aria-label="Pagination"
        >
          <button
            type="button"
            onClick={() => goToPage(1)}
            disabled={page <= 1}
            className="px-3 py-2 rounded-lg bg-white/10 text-white disabled:opacity-40 hover:bg-white/20 transition"
            aria-label="First page"
          >
            ‹‹
          </button>

          <button
            type="button"
            onClick={() => goToPage(page - 1)}
            disabled={page <= 1}
            className="px-3 py-2 rounded-lg bg-white/10 text-white disabled:opacity-40 hover:bg-white/20 transition"
            aria-label="Previous page"
          >
            ‹
          </button>

          {getPageItems().map((it, i) =>
            it === "…" ? (
              <span key={`ellipsis-${i}`} className="px-2 text-blue-200 select-none">
                …
              </span>
            ) : (
              <button
                key={`page-${it}`}
                type="button"
                onClick={() => goToPage(it as number)}
                aria-current={page === it ? "page" : undefined}
                className={`px-3 py-2 rounded-lg transition ${
                  page === it
                    ? "bg-white text-blue-900 font-semibold"
                    : "bg-white/10 text-white hover:bg-white/20"
                }`}
              >
                {it}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => goToPage(page + 1)}
            disabled={page >= totalPages}
            className="px-3 py-2 rounded-lg bg-white/10 text-white disabled:opacity-40 hover:bg-white/20 transition"
            aria-label="Next page"
          >
            ›
          </button>

          <button
            type="button"
            onClick={() => goToPage(totalPages)}
            disabled={page >= totalPages}
            className="px-3 py-2 rounded-lg bg-white/10 text-white disabled:opacity-40 hover:bg-white/20 transition"
            aria-label="Last page"
          >
            ››
          </button>
        </nav>
      </div>
    </section>
  );
}
