import { useMemo } from "react";
import { useQuery, keepPreviousData, UseQueryResult } from "@tanstack/react-query";
import APIClient from "@/components/services/api-client";
import type { Locale } from "@/i18n/locales";
import Office, { Paginated } from "@/components/entities/Office";

export type OfficesQuery = {
  cityId?: number;
  stateId?: number;
  countryId?: number;
  q?: string;
  page?: number;
  pageSize?: number;
};

type OfficesResponse = Paginated<Office>;

export default function useOffices(
  locale: Locale,
  query: OfficesQuery = {}
): UseQueryResult<OfficesResponse, Error> {
  const client = useMemo(
    () => new APIClient<OfficesResponse, unknown>(`/${locale}/company/offices/`),
    [locale]
  );

  return useQuery<OfficesResponse, Error, OfficesResponse>({
    queryKey: ["offices", locale, query] as const,
    queryFn: async (): Promise<OfficesResponse> => {
      const params: Record<string, any> = { lang: locale };
      if (query.q) params.q = query.q;
      if (query.cityId) params.city_id = query.cityId;
      if (query.stateId) params.state_id = query.stateId;
      if (query.countryId) params.country_id = query.countryId;
      if (query.page) params.page = query.page;
      if (query.pageSize) params.page_size = query.pageSize;

      const res: any = await client.getAll({ params });

      if (Array.isArray(res)) {
        return {
          results: res as Office[],
          count: res.length,
          next: null,
          previous: null,
        };
      }
      return res as OfficesResponse;
    },

    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });
}
