import Image from "next/image";
import "./whatsapp-btn.css"

export default function FooterBrand({
  brand,
  logoAlt,
  description,
  whatsappLabel, 
}: {
  brand: string;
  logoAlt: string;
  description: string;
  whatsappLabel: string; 
}) {
  return (
    <>
      <div className="flex items-center gap-3 mb-4">
        <Image
          src="/logo.png"
          alt={logoAlt}
          width={60}
          height={60}
          className="object-contain w-[60px] h-[60px]"
          priority
        />
        <span className="text-xl font-bold text-white">{brand}</span>
      </div>

      <p className="text-blue-100 max-w-md mb-6 leading-relaxed">{description}</p>

      <div className="footer-socials">
        <a
          href="https://wa.me/989173045314"
          aria-label="WhatsApp"
          target="_blank"
          rel="noopener noreferrer"
          className="Btn whatsapp"
        >
          <i className="ri-whatsapp-fill icon" aria-hidden />
          <span className="text">{whatsappLabel}</span>
        </a>
      </div>
    </>
  );
}
