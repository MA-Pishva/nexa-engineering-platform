import ServicesHero from './ServicesHero';
import ServicesList from './ServiceList';
import ServicesCTA from './ServicesCTA';

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0D1117] overflow-hidden">
      <ServicesHero />
      <ServicesList />
      <ServicesCTA />
    </div>
  );
}
