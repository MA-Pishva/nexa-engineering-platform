import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import Tag from "../entities/Tag";
import type { Locale } from "@/i18n/locales";

export default function useTags(locale: Locale = "en") {
  return useQuery({
    queryKey: ["tags", locale],
    queryFn: () => new APIClient<Tag>(`/${locale}/services/tags/`).getAll(),
    staleTime: 1000 * 60 * 60,
  });
}
