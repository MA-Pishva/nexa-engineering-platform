import { useMemo } from 'react';
import { useQuery, UseQueryResult } from '@tanstack/react-query';
import APIClient from '../services/api-client';
import type Service from '../entities/Service';
import type Tag from '../entities/Tag';
import type { PaginatedResponse } from '../entities/PaginatedResponse';
import type { Locale } from '@/i18n/locales';


function dedupeTags(tags: Tag[] | undefined): Tag[] {
  if (!tags || tags.length === 0) return [];
  const map = new Map<string | number, Tag>();
  for (const tag of tags) {
    const k = (tag.id ?? tag.tag_name) as string | number;
    if (!map.has(k)) map.set(k, tag);
  }
  return Array.from(map.values());
}

function dedupeServices(services: Service[]): Service[] {
  const map = new Map<string | number, Service>();
  for (const s of services) {
    const k = (s as any).id ?? s.title;
    if (!map.has(k)) {
      const tags = dedupeTags((s as any).tags as Tag[] | undefined);
      map.set(k, { ...s, tags } as Service);
    }
  }
  const arr = Array.from(map.values());
  arr.sort((a: any, b: any) => {
    const ai = a?.id ?? 0;
    const bi = b?.id ?? 0;
    return Number(ai) - Number(bi);
  });
  return arr;
}

export default function useServices(locale: Locale): UseQueryResult<Service[], Error> {
  const client = useMemo(
    () => new APIClient<Service>(`/${locale}/services/services/`),
    [locale]
  );

  return useQuery<Service[], Error>({
    queryKey: ['services', locale],
    queryFn: async () => {
      const data = await client.getAll();
      const arr = Array.isArray(data)
        ? (data as Service[])
        : ((data as PaginatedResponse<Service> | undefined)?.results ?? []);
      return arr;
    },
    select: (data) => dedupeServices(data ?? []),
    staleTime: 1000 * 60 * 60,
    placeholderData: (prev) => prev
  });
}
