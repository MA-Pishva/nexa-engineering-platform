"use client";

import { useLocale } from "next-intl";
import FooterSection from "./FooterSection";
import { Link } from "@/i18n/navigation";
import useServices from "@/components/hooks/useServices"; 
import type { Locale } from "@/i18n/locales";
import type { ComponentProps } from "react";

type Href = ComponentProps<typeof Link>["href"];

function serviceHref(svc: any): Href {
  return "/services";
}

export default function FooterServices({ title }: { title: string }) {
  const locale = useLocale() as Locale;
  const { data, isLoading, isError } = useServices(locale);

  if (isLoading) {
    return (
      <div>
        <h4 className="text-lg font-semibold text-white mb-4">{title}</h4>
        <ul className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <li key={i}>
              <div className="h-4 w-40 rounded bg-white/10 animate-pulse" />
            </li>
          ))}
        </ul>
      </div>
    );
  }

  if (isError || !data || data.length === 0) {
    return (
      <FooterSection
        title={title}
        items={[{ href: "/services" as Href, label: "All services" }]}
      />
    );
  }

  const items = data.slice(0, 4).map((svc: any) => ({
    href: serviceHref(svc),
    label: String(svc?.title ?? "Service"),
  }));

  return <FooterSection title={title} items={items} />;
}
