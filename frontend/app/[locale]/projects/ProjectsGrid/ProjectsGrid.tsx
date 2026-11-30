import { getLocale, getTranslations } from "next-intl/server";
import ProjectsGridClient from "./ProjectsGridClient";

export default async function ProjectsGrid() {
  const locale = await getLocale();
  const t = await getTranslations("ProjectsGrid");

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
    viewDetails: t("viewDetails"),
  };

  return <ProjectsGridClient locale={locale} title={title} labels={labels} />;
}
