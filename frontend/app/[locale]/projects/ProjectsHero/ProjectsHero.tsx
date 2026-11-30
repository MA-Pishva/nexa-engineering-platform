import {getLocale, getTranslations} from 'next-intl/server';
import ProjectsHeroClient from './ProjectsHeroClient';
import HeroProjects from '@/public/projects/HeroProjects.jpg';

export default async function ProjectsHero() {
  const locale = await getLocale();
  const t = await getTranslations('ProjectsHero');

  const title = t.rich('title_html', {
    span: (chunks) => (
      <span className="block bg-gradient-to-r from-[#007BFF] dark:from-[#3B82F6] to-[#0056B3] dark:to-[#1E3A8A] bg-clip-text text-transparent">
        {chunks}
      </span>
    ),
  });

  const labels = {
    subtitle: t('subtitle'),
    stats: {
      completed: t('stats.completed'),
      satisfaction: t('stats.satisfaction'),
      industries: t('stats.industries'),
    },
  };

  return (
    <ProjectsHeroClient
      locale={locale}
      title={title}
      labels={labels}
      heroSrc={HeroProjects.src}
    />
  );
}
