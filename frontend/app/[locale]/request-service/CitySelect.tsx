'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/locales';
import useCities from '@/components/hooks/useCities';
import type City from '@/components/entities/City';

type Props = {
  stateId?: string;
  onChangeId: (id: string) => void;
  required?: boolean;
  disabled?: boolean;
};

export default function CitySelect({ stateId, onChangeId, required, disabled }: Props) {
  const t = useTranslations('CitySelect');
  const locale = useLocale() as Locale;
  const { data: cities = [], isLoading, isError } = useCities(locale, stateId);

  const [value, setValue] = useState<string>('');
  const prevStateId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (prevStateId.current !== stateId) {
      setValue('');
      onChangeId('');
      prevStateId.current = stateId;
    }
  }, [stateId, onChangeId]);

  const placeholder = !stateId
    ? t('placeholder.needState')
    : isLoading
    ? t('placeholder.loading')
    : isError
    ? t('placeholder.error')
    : t('placeholder.default');

  const placeholderOption = useMemo(() => <option value="">{placeholder}</option>, [placeholder]);

  return (
    <div className="w-full">
      <label className="block text-sm mb-2">{t('label')}</label>
      <select
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onChangeId(e.target.value);
        }}
        disabled={disabled || !stateId || isLoading}
        required={required}
        className="w-full px-4 py-3 border rounded-lg disabled:opacity-60 bg-blue-900"
      >
        {placeholderOption}
        {cities.map((c: City) => (
          <option key={c.id} value={String(c.id)}>
            {c.name}
          </option>
        ))}
      </select>
    </div>
  );
}
