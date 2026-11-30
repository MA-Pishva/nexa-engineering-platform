import { useMemo } from "react";
import { useQuery, UseQueryResult } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import CompanyValue from "../entities/CompanyValue";
import type { Locale } from "@/i18n/locales";

export default function useCompanyValues(locale: Locale): UseQueryResult<CompanyValue[], Error> {
  const client = useMemo(
    () => new APIClient<CompanyValue>(`/${locale}/core/company-values/`),
    [locale]
  );

  return useQuery<CompanyValue[], Error>({
    queryKey: ["company-values", locale],
    queryFn: async () => {
      const data = (await client.getAll()) as unknown as CompanyValue[];
      return Array.isArray(data) ? data : [];
    },
    staleTime: 1000 * 60 * 60,
    placeholderData: (prev) => prev
  });
}
