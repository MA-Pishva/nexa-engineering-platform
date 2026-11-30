import {useQuery} from '@tanstack/react-query';
import APIClient from '../services/api-client';
import type City from '../entities/City';
import type {PaginatedResponse} from '../entities/PaginatedResponse';
import type {Locale} from '@/i18n/locales';

function isPaginatedResponse<T>(x: unknown): x is PaginatedResponse<T> {
  return !!x && typeof x === 'object' && 'results' in (x as any) && Array.isArray((x as any).results);
}

async function fetchAllCities(locale: Locale, stateId: number | string): Promise<City[]> {
  const endpoint = `/${locale}/company/cities/?state_id=${stateId}&page_size=all`;
  const client = new APIClient<City>(endpoint);
  const res: unknown = await client.getAll();
  return Array.isArray(res) ? (res as City[]) : isPaginatedResponse<City>(res) ? res.results ?? [] : [];
}

export default function useCities(locale?: Locale, stateId?: number | string) {
  return useQuery<City[], Error>({
    queryKey: ['cities', locale ?? null, stateId ?? null],
    enabled: !!locale && !!stateId,
    queryFn: () => fetchAllCities(locale as Locale, stateId as number | string),
    staleTime: 24 * 60 * 60 * 1000,
    placeholderData: (prev) => prev
  });
}
