import ContactHero from "./ContactHero";
import ContactForm from "./ContactForm";
import ContactInfo from "./ContactInfo";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-[#0D1117] transition-colors duration-300 overflow-hidden">
      <ContactHero />
      <div className="grid lg:grid-cols-2 gap-0">
        <ContactInfo />
        <ContactForm />
      </div>
    </div>
  );
}
