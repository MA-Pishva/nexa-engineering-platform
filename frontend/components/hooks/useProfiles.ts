import { useMemo } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import type TeamProfile from "../entities/TeamProfile";
import type { Locale } from "@/i18n/locales";

export default function useProfiles(locale: Locale): UseQueryResult<TeamProfile[], Error> {
  const client = useMemo(
    () => new APIClient<TeamProfile>(`/${locale}/team/profiles/`),
    [locale]
  );

  return useQuery<TeamProfile[], Error>({
    queryKey: ["team-profiles", locale],
    queryFn: async () => {
      const data = (await client.getAll()) as unknown as TeamProfile[];
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 60,
    placeholderData: (prev) => prev
  });
}
