import { getLocale, getTranslations } from "next-intl/server";
import ServicesListClient from "./ServicesListClient";

export default async function ServicesList() {
  const locale = await getLocale();
  const t = await getTranslations("ServicesList");

  const title = t.rich("title_html", {
    span: (chunks) => (
      <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent">
        {chunks}
      </span>
    ),
  });

  const labels = {
    loading: t("loading"),
    failed: t("failed"),
    empty: t("empty"),
    subtitle: t("subtitle"),
    noImage: t("noImage"),
  };

  return <ServicesListClient locale={locale} title={title} labels={labels} />;
}
