import CTA from "@/components/ui/CTA";
import ProjectsIntro from "@/components/ui/ProjectsIntro";
import ServiceIntro from "@/components/ui/ServiceIntro";
import Slideshow from "@/components/ui/SlideShow";

export default function Home() {
  return (
    <div className="overflow-hidden">
      <Slideshow />
      <ServiceIntro />
      <ProjectsIntro />
      <CTA />
    </div>
  );
}
