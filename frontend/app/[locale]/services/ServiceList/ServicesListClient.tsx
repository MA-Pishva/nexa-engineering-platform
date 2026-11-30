"use client";

import { useMemo, ReactNode, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import useServices from "@/components/hooks/useServices";
import type Service from "@/components/entities/Service";
import type { Locale } from "@/i18n/locales";
import Card from "@/components/ui/Card";
import Image from "next/image";
import AnimatedContent from "@/components/ui/AnimatedContent";

const PAGE_SIZE = 6;
const SECTION_ID = "services";
const HEADER_OFFSET = 96; 

const toAbsolute = (src?: string) => {
  if (!src) return "";
  if (src.startsWith("http")) return src;
  const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";
  return `${base.replace(/\/+$/, "")}/${src.replace(/^\/+/, "")}`;
};

function uniqueById<T extends { id?: number | string; title?: string }>(
  items: T[]
) {
  const map = new Map<string | number, T>();
  for (const it of items) {
    const k = (it.id ?? it.title) as string | number | undefined;
    if (k != null && !map.has(k)) map.set(k, it);
    if (k == null) map.set(Symbol().toString(), it as T);
  }
  return Array.from(map.values());
}

function dedupeTags<T extends { id?: number | string; tag_name?: string }>(
  tags: T[] = []
) {
  const map = new Map<string | number, T>();
  for (const t of tags) {
    const k = (t.id ?? t.tag_name) as string | number | undefined;
    if (k != null && !map.has(k)) map.set(k, t);
  }
  return Array.from(map.values());
}

export default function ServicesListClient({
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
  };
}) {
  const {
    data: services = [],
    isLoading,
    isError,
  } = useServices(locale as Locale);

  const uniqueServices = useMemo(
    () => uniqueById<Service>(services),
    [services]
  );

  const [cols, setCols] = useState(1);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mqlLg = window.matchMedia("(min-width: 1024px)");

    const update = () => setCols(mqlLg.matches ? 2 : 1);
    update();

    const handler = () => update();
    try {
      mqlLg.addEventListener("change", handler);
    } catch {
      mqlLg.addListener(handler);
    }
    return () => {
      try {
        mqlLg.removeEventListener("change", handler);
      } catch {
        mqlLg.removeListener(handler);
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
    () => Math.max(1, Math.ceil((uniqueServices?.length ?? 0) / PAGE_SIZE)),
    [uniqueServices]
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
  const pagedServices = uniqueServices.slice(start, end);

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
    return (
      <section
        id={SECTION_ID}
        ref={sectionRef}
        className="py-20 bg-gradient-to-b from-blue-900 to-blue-800 scroll-mt-24"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <p className="text-xl text-blue-100">{labels.loading}</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {Array.from({ length: PAGE_SIZE }).map((_, i) => (
              <div
                key={`svc-skeleton-${i}`}
                className="animate-pulse bg-blue-700 border border-blue-600 rounded-xl p-6 h-full flex flex-col"
                role="status"
                aria-label={labels.loading}
              >
                <div className="mb-6">
                  <div className="w-full h-48 rounded-xl bg-blue-600" />
                </div>

                <div className="h-6 w-3/4 mb-4 rounded bg-blue-500" />
                <div className="h-4 w-full mb-2 rounded bg-blue-500" />
                <div className="h-4 w-5/6 mb-6 rounded bg-blue-500" />
                <div className="grid grid-cols-2 gap-3 mt-auto pt-2">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <div
                      key={`svc-skeleton-${i}-tag-${j}`}
                      className="flex items-center"
                    >
                      <div className="h-4 w-4 rounded bg-blue-600 mr-2" />
                      <div className="h-4 w-24 rounded bg-blue-500" />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (isError || uniqueServices.length === 0) {
    return (
      <section
        id={SECTION_ID}
        ref={sectionRef}
        className="py-20 bg-gradient-to-b to-blue-900 from-blue-800 scroll-mt-24"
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
      className="py-20 bg-gradient-to-b to-blue-900 from-blue-800 scroll-mt-24"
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

        <div className="grid lg:grid-cols-2 gap-12">
          {pagedServices.map((service, index) => {
            const svcId =
              (service as any).id ?? (service as any).title ?? start + index;
            const tags = dedupeTags((service as any).tags ?? []);
            const anim = animForIndex(index);

            return (
              <AnimatedContent
                key={`svc-${svcId}`}
                direction={anim.direction}
                reverse={anim.reverse}
                logical={anim.direction === "horizontal" ? false : undefined}
                ease="power3.out"
                distance={300}
                threshold={0.2}
                duration={1.5}
              >
                <Card
                  variant="glass3d"
                  className="h-full"
                  innerClassName="p-6 flex flex-col md:h-140 sm:h-180"
                >
                  <div className="mb-6">
                    {service.image_url ? (
                      <div className="relative w-full h-48 rounded-xl overflow-hidden">
                        <Image
                          src={toAbsolute(service.image_url)}
                          alt={service.title || ""}
                          fill
                          className="object-cover object-left"
                          sizes="(min-width:1024px) 40rem, 100vw"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-48 rounded-xl bg-white/10 flex items-center justify-center text-gray-400">
                        {labels.noImage}
                      </div>
                    )}
                  </div>

                  <h3 className="text-2xl font-bold text-[#1A202C] mb-4">
                    {service.title}
                  </h3>

                  <p className="text-[#6C757D] leading-relaxed mb-6 flex-1">
                    {service.description}
                  </p>

                  <div className="ltr:pl-4 rtl:pr-4 pb-2 grid grid-cols-2 gap-3 mt-auto pt-2">
                    {tags.map((tag: any, idx: number) => (
                      <div
                        key={`svc-${svcId}-tag-${tag.id ?? tag.tag_name ?? idx}`}
                        className="flex items-center text-sm text-slate-700"
                      >
                        <i
                          className="ri-check-line text-green-700 ltr:mr-2 rtl:ml-2"
                          aria-hidden
                        />
                        <span>{tag.tag_name}</span>
                      </div>
                    ))}
                  </div>
                </Card>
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
