import {getLocale, getTranslations} from 'next-intl/server';
import AboutHeroClient from './AboutHeroClient';

export default async function AboutHero() {
  const locale = await getLocale();
  const t = await getTranslations('AboutHero');
  const n = await getTranslations('Nav');

  const labels = {
    subtitle: t('subtitle'),
    statsYears: t('stats.years'),
    statsEngineers: t('stats.engineers'),
    statsProjects: t('stats.projects'),
  };

  return (
    <AboutHeroClient
      locale={locale}
      brand={n('brand')}
      labels={labels}
    />
  );
}
