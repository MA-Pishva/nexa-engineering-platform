
import AboutHero from './AboutHero';
import AboutStory from './AboutStory';
import AboutTeam from './AboutTeam';
import AboutValues from './AboutValues';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0D1117] overflow-hidden">
      <AboutHero />
      <AboutStory />
      <AboutValues />
      <AboutTeam />
    </div>
  );
}
