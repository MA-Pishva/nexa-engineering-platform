import { getLocale, getTranslations } from "next-intl/server";
import ServiceIntroClient from "./ServiceIntroClient";

export default async function ServiceIntro() {
  const t = await getTranslations("ServiceIntro");
  const locale = await getLocale();

  const labels = {
    loading: t("loading"),
    failed: t("failed"),
    empty: t("empty"),
    exploreAll: t("exploreAll"),
    subtitle: t("subtitle"),
    noImage: t("noImage"),
  };

  return <ServiceIntroClient locale={locale} labels={labels} />;
}
