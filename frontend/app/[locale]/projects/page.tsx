import ProjectsHero from './ProjectsHero';
import ProjectsGrid from './ProjectsGrid';
import ProjectsStats from './ProjectsStats';


export default function ProjectsPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0D1117] transition-colors duration-300 overflow-hidden">
      <ProjectsHero />
      <ProjectsStats />
      <ProjectsGrid />
    </div>
  );
}