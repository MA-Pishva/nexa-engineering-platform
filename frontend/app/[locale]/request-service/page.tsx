import ServiceRequestHero from "./ServiceRequestHero";
import ServiceRequestForm from "./ServiceRequestForm";

export default function RequestServicePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-900 to-blue-800 overflow-hidden">
      <ServiceRequestHero />
      <ServiceRequestForm />
    </div>
  );
}
