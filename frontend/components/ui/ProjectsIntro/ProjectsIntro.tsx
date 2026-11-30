import { getTranslations, getLocale } from "next-intl/server";
import NavbarClient from "./ProjectIntroClient";

export default async function ProjectIntro() {
  const t = await getTranslations("ProjectIntro");
  const locale = await getLocale();

  const labels = {
    featured: t("featured"),
    projects: t("projects"),
    loading: t("loading"),
    failed: t("failed"),
    empty: t("empty"),
    viewAll: t("viewAll"),
    subtitle: t("subtitle"),
    noImage: t("noImage"),
    viewItemBase: t("viewItemBase"),
  };

  return <NavbarClient locale={locale} labels={labels} />;
}
