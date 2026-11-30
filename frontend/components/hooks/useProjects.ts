import { useMemo } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import type Project from "../entities/Project";
import type { Locale } from "@/i18n/locales";

export default function useProjects(locale: Locale): UseQueryResult<Project[], Error> {
  const client = useMemo(
    () => new APIClient<Project>(`/${locale}/projects/projects/`),
    [locale]
  );

  return useQuery<Project[], Error>({
    queryKey: ["projects", locale],
    queryFn: async () => {
      const data = (await client.getAll()) as unknown as Project[];
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 60,
    placeholderData: (prev) => prev
  });
}
