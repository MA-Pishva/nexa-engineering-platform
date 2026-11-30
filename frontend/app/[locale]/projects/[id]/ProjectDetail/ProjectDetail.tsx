import {getLocale, getTranslations} from 'next-intl/server';
import ProjectDetailClient from './ProjectDetailClient';

export default async function ProjectDetail({projectId}: {projectId: string}) {
  const locale = await getLocale();
  const t = await getTranslations('ProjectDetail');

  const labels = {
    loading: t('loading'),
    notFoundTitle: t('notFoundTitle'),
    notFoundSubtitle: t('notFoundSubtitle'),
    backToProjects: t('backToProjects'),
    labels: {
      client: t('labels.client'),
      value: t('labels.value'),
      duration: t('labels.duration'),
      location: t('labels.location'),
    },
    sections: {
      challenges: t('sections.challenges'),
      solutions: t('sections.solutions'),
      technologies: t('sections.technologies'),
      results: t('sections.results'),
    },
    cta: {
      title: t('cta.title'),
      subtitle: t('cta.subtitle'),
      button: t('cta.button'),
    },
  };

  return (
    <ProjectDetailClient
      projectId={projectId}
      locale={locale}
      labels={labels}
    />
  );
}
