'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/locales';
import useStates from '@/components/hooks/useStates';
import type State from '@/components/entities/State';

type Props = {
  countryId?: string;
  onChangeId: (id: string) => void;
  required?: boolean;
  disabled?: boolean;
};

export default function StateSelect({ countryId, onChangeId, required, disabled }: Props) {
  const t = useTranslations('StateSelect');
  const locale = useLocale() as Locale;
  const { data: states = [], isLoading, isError } = useStates(locale, countryId);

  const [value, setValue] = useState<string>('');
  const prevCountryId = useRef<string | undefined>(undefined);

  useEffect(() => {
    if (prevCountryId.current !== countryId) {
      setValue('');
      onChangeId('');
      prevCountryId.current = countryId;
    }
  }, [countryId, onChangeId]);

  const placeholder = !countryId
    ? t('placeholder.needCountry')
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
        disabled={disabled || !countryId || isLoading}
        required={required}
        className="w-full px-4 py-3 border rounded-lg disabled:opacity-60 bg-blue-900"
      >
        {placeholderOption}
        {states.map((s: State) => (
          <option key={s.id} value={String(s.id)}>
            {s.name}
          </option>
        ))}
      </select>
    </div>
  );
}
