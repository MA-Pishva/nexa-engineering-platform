import {TVError} from '@/components/ui/TVError';
import {getLocale, getTranslations} from 'next-intl/server';

export default async function NotFound() {
  const locale = await getLocale();
  const t = await getTranslations('NotFound');

  return (
    <TVError
      code="404"
      title={t('title')}
      message={t('message')}
      actionHref={`/${locale}`}     
      actionLabel={t('actionLabel')}
    />
  );
}
