'use client';

import {useMemo} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/locales';
import useCountries from '@/components/hooks/useCountries';
import type Country from '@/components/entities/Country';

type Props = {
  valueId?: string;
  onChangeId: (id: string) => void;
  onSelectCountry?: (country: Country) => void;
  required?: boolean;
  disabled?: boolean;
};

export default function CountrySelect({
  valueId,
  onChangeId,
  onSelectCountry,
  required,
  disabled
}: Props) {
  const t = useTranslations('CountrySelect');
  const locale = useLocale() as Locale;

  const { data: countries = [], isLoading, isError } = useCountries(locale);

  const placeholderText = isLoading
    ? t('placeholder.loading')
    : isError
    ? t('placeholder.error')
    : t('placeholder.default');

  const placeholderOption = useMemo(
    () => <option value="">{placeholderText}</option>,
    [placeholderText]
  );

  const handleChange = (id: string) => {
    onChangeId(id);
    if (!id || !onSelectCountry) return;
    const c = countries.find((x) => String(x.id) === id);
    if (c) onSelectCountry(c);
  };

  return (
    <div className="w-full relative">
      <label className="block text-sm mb-2">{t('label')}</label>
      <div className="relative">
        <select
          value={valueId ?? ''}
          onChange={(e) => handleChange(e.target.value)}
          disabled={disabled || isLoading}
          required={required}
          className="w-full px-4 py-3 border rounded-lg disabled:opacity-60 bg-blue-900"
        >
          {placeholderOption}
          {countries.map((c) => (
            <option key={c.id} value={String(c.id)}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
