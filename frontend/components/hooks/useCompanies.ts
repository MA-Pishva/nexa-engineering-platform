import { useQuery } from "@tanstack/react-query";
import APIClient from "../services/api-client";
import Company from "../entities/Company";
import type { PaginatedResponse } from "../entities/PaginatedResponse";
import type { Locale } from "@/i18n/locales";

export default function useCompanies(locale?: Locale, cityId?: number | string) {
  return useQuery<Company[]>({
    queryKey: ["companies", locale ?? null, cityId ?? null],
    enabled: !!locale && !!cityId,
    queryFn: async () => {
      const client = new APIClient<Company>(`/${locale}/company/companies/?city=${cityId}`);
      const data = await client.getAll();
      if (Array.isArray(data)) return data as Company[];
      const p = data as PaginatedResponse<Company> | undefined;
      return p?.results ?? [];
    },
    staleTime: 1000 * 60 * 60,
  });
}
