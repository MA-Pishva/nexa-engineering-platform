import {useQuery} from '@tanstack/react-query';
import APIClient from '../services/api-client';
import type Country from '../entities/Country';
import type {PaginatedResponse} from '../entities/PaginatedResponse';
import type {Locale} from '@/i18n/locales';

function isPaginatedResponse<T>(x: unknown): x is PaginatedResponse<T> {
  return !!x && typeof x === 'object' && 'results' in (x as any) && Array.isArray((x as any).results);
}

async function fetchAllCountries(locale: Locale): Promise<Country[]> {
  const endpoint = `/${locale}/company/countries/?page_size=all`;
  console.log('GET', endpoint);
  const client = new APIClient<Country>(endpoint);
  const res: unknown = await client.getAll();
  return Array.isArray(res) ? (res as Country[]) : isPaginatedResponse<Country>(res) ? res.results ?? [] : [];
}

export default function useCountries(locale?: Locale) {
  return useQuery<Country[], Error>({
    queryKey: ['countries', locale ?? null],
    enabled: !!locale,                       
    queryFn: () => fetchAllCountries(locale as Locale),
    staleTime: 24 * 60 * 60 * 1000,
    placeholderData: (prev) => prev
  });
}
