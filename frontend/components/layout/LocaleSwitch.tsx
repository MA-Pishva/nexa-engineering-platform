'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {useParams} from 'next/navigation';

type KnownParams = { id?: string }; 

export default function LocaleSwitch({className}: {className?: string}) {
  const locale = useLocale();
  const t = useTranslations('Nav');
  const pathname = usePathname();
  const params = useParams<KnownParams>();
  const nextLocale = locale === 'en' ? 'fa' : 'en';

  const href =
    pathname === '/projects/[id]'
      ? ({ pathname: '/projects/[id]', params: { id: String(params?.id ?? '') } } as const)
      : ({ pathname } as const);

  return (
    <Link href={href} locale={nextLocale} className={className} prefetch>
      {t('switchTo')}
    </Link>
  );
}
