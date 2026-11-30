import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { ComponentProps } from "react";
import FooterBrand from "./FooterBrand";
import FooterSection from "./FooterSection";
import FooterBottom from "./FooterBottom";
import FooterServices from "./FooterServices";

type Href = ComponentProps<typeof Link>["href"];
type Item = { href: Href; label: string };

export default async function Footer() {
  const tNav = await getTranslations("Nav");
  const t = await getTranslations("Footer");

  const year = new Date().getFullYear();
  const brand = tNav("brand");

  const company = [
    { href: "/about" as const, label: tNav("about") },
    { href: "/projects" as const, label: tNav("projects") },
    { href: "/contact" as const, label: t("company.items.contactUs") },
    { href: "/request-service" as const, label: tNav("request") },
  ] satisfies ReadonlyArray<Item>;

  return (
    <footer className="bg-gradient-to-b to-blue-900 from-blue-800 text-white pt-10 pb-5">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8">
          <div className="col-span-1 md:col-span-2">
            <FooterBrand
              brand={brand}
              logoAlt={tNav("logoAlt")}
              description={t("description")}
              whatsappLabel={t("social.whatsapp")}
            />
          </div>

          <FooterServices title={t("services.title")} />
          <FooterSection title={t("company.title")} items={company} />
        </div>

        <div
          className="border-t border-white/10 mt-10 pt-6 pb-10 "
          style={{ paddingBottom: "max(env(safe-area-inset-bottom), 1rem)" }}
        >
          <FooterBottom copyright={t("copyright", { year, brand })} />
        </div>
      </div>
    </footer>
  );
}
