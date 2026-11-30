import {getLocale} from 'next-intl/server';
import AboutTeamClient from './AboutTeamClient';

export default async function AboutTeam() {
  const locale = await getLocale();
  return <AboutTeamClient locale={locale} />;
}
