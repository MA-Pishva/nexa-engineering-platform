import {getLocale, getTranslations} from 'next-intl/server';
import AboutValuesClient from './AboutValuesClient';

export default async function AboutValues() {
  const locale = await getLocale();
  const t = await getTranslations('AboutValues');

  const title = t.rich('title_html', {
    span: (chunks) => <span className="text-[#3B82F6]">{chunks}</span>
  });

  const labels = {
    loading: t('loading'),
    error: t('error'),
    empty: t('empty'),
    subtitle: t('subtitle')
  };

  return <AboutValuesClient locale={locale} title={title} labels={labels} />;
}
