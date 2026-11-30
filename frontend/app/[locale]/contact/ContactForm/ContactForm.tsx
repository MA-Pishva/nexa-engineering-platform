import { getLocale, getTranslations } from "next-intl/server";
import ContactFormClient from "./ContactFormClient";

export default async function ContactForm() {
  const locale = await getLocale();
  const t = await getTranslations("ContactForm");

  const labels = {
    title: t("title"),
    labels: {
      name: t("labels.name"),
      email: t("labels.email"),
      message: t("labels.message"),
    },
    placeholders: {
      name: t("placeholders.name"),
      email: t("placeholders.email"),
      message: t("placeholders.message"),
    },
    submit: t("submit"),
    sending: t("sending"),
    success: t("success"),
    fallbackError: t("fallbackError"),
    invalidEmail: t("errors.invalidEmail"),
  };

  return <ContactFormClient locale={locale} labels={labels} />;
}
