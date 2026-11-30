import {useQuery} from '@tanstack/react-query';
import APIClient from '../services/api-client';
import type State from '../entities/State';
import type {PaginatedResponse} from '../entities/PaginatedResponse';
import type {Locale} from '@/i18n/locales';

function isPaginatedResponse<T>(x: unknown): x is PaginatedResponse<T> {
  return !!x && typeof x === 'object' && 'results' in (x as any) && Array.isArray((x as any).results);
}

async function fetchAllStates(locale: Locale, countryId: number | string): Promise<State[]> {
  const endpoint = `/${locale}/company/states/?country_id=${countryId}&page_size=all`;
  const client = new APIClient<State>(endpoint);
  const res: unknown = await client.getAll();
  return Array.isArray(res) ? (res as State[]) : isPaginatedResponse<State>(res) ? res.results ?? [] : [];
}

export default function useStates(locale?: Locale, countryId?: number | string) {
  return useQuery<State[], Error>({
    queryKey: ['states', locale ?? null, countryId ?? null],
    enabled: !!locale && !!countryId,
    queryFn: () => fetchAllStates(locale as Locale, countryId as number | string),
    staleTime: 24 * 60 * 60 * 1000,
    placeholderData: (prev) => prev
  });
}
