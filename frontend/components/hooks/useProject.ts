import { useMemo } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import type Project from "../entities/Project";
import type { Locale } from "@/i18n/locales";

export default function useProject(
  id: number | string,
  locale: Locale
): UseQueryResult<Project, Error> {
  const client = useMemo(
    () => new APIClient<Project>(`/${locale}/projects/projects/`),
    [locale]
  );

  return useQuery<Project, Error>({
    queryKey: ["project", locale, id],
    queryFn: async () => {
      const data = await client.get(id);
      return data as Project;
    },
    enabled: !!id,
    staleTime: 1000 * 60 * 60,
    placeholderData: (prev) => prev
  });
}
