'use client';

import {useMemo} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/locales';
import useCountries from '@/components/hooks/useCountries';
import type Country from '@/components/entities/Country';

type Props = {
  valueCode?: string; 
  onChangeCode: (code: string) => void;
  required?: boolean;
  disabled?: boolean;
  label?: string;        
  placeholder?: string;  
  labelSrOnly?: boolean;
  className?: string;
};

function normalizePlus(code?: string | null) {
  if (!code) return '';
  const digits = String(code).replace(/[^\d+]/g, '').replace(/^(\d)/, '+$1');
  return digits.startsWith('+') ? digits : `+${digits}`;
}

export default function PhoneCodeSelect({
  valueCode,
  onChangeCode,
  required,
  disabled,
  label,
  placeholder,
  labelSrOnly = false,
  className = ''
}: Props) {
  const t = useTranslations('PhoneCodeSelect');
  const locale = useLocale() as Locale;
  const { data: countries = [], isLoading, isError } = useCountries(locale);

  const collator = useMemo(
    () => new Intl.Collator(locale, { sensitivity: 'base' }),
    [locale]
  );

  const options = useMemo(() => {
    const rows = (countries as Country[])
      .map((c) => ({
        id: c.id,
        name: c.name,
        code: normalizePlus(c.phone_code),
      }))
      .filter((r) => !!r.code);

    rows.sort((a, b) => collator.compare(a.name, b.name));

    return rows.map((r) => ({
      key: String(r.id),
      value: r.code,                        
      label: `${r.name} — ${r.code}`,       
    }));
  }, [countries, collator]);

  const effectiveLabel = label ?? t('label');
  const placeholderLabel =
    isLoading ? t('placeholder.loading') :
    isError   ? t('placeholder.error')   :
    (placeholder ?? t('placeholder.default'));

  const normalizedValue = normalizePlus(valueCode);

  return (
    <div className={className}>
      <label className={labelSrOnly ? 'sr-only' : 'block text-sm mb-2'}>
        {effectiveLabel}
      </label>
      <div className="relative">
        <select
          value={normalizedValue}
          onChange={(e) => onChangeCode(e.target.value)}
          disabled={disabled || isLoading || isError}
          required={required}
          className="w-full px-4 py-3 border rounded-lg disabled:opacity-60 bg-blue-900 text-white"
        >
          <option value="" disabled>
            {placeholderLabel}
          </option>
          {options.map((opt) => (
            <option key={opt.key} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
