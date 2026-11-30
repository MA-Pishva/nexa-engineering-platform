import {getLocale, getTranslations} from 'next-intl/server';
import ProjectsStatsClient from './ProjectsStatsClient';

export default async function ProjectsStats() {
  const locale = await getLocale();
  const t = await getTranslations('ProjectsStats');

  const labels = {
    totalInvestment: t('labels.totalInvestment'),
    countries: t('labels.countries'),
    teamMembers: t('labels.teamMembers'),
    yearsExperience: t('labels.yearsExperience'),
  };

  return <ProjectsStatsClient locale={locale} labels={labels} />;
}
