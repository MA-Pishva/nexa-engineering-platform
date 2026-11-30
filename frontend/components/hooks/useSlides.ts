import { useMemo } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import type Slide from "../entities/Slide";
import type { Locale } from "@/i18n/locales";

export default function useSlides(locale: Locale): UseQueryResult<Slide[], Error> {
  const client = useMemo(
    () => new APIClient<Slide>(`/${locale}/core/slides/`),
    [locale]
  );

  return useQuery<Slide[], Error>({
    queryKey: ["slides", locale],
    queryFn: async () => {
      const data = (await client.getAll()) as unknown as Slide[];
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 60, // 1h
    placeholderData: (prev) => prev
  });
}
