import { getTranslations } from "next-intl/server";
import Image from "next/image";
import HeroContact from "@/public/contact/HeroContactUs.png";

export default async function ContactHero() {
  const t = await getTranslations("ContactHero");

  return (
    <section className="relative h-[100svh] overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src={HeroContact}
          alt={t("imageAlt")}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-center select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A202C]/30 to-[#1A202C]/10" />
      </div>

      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 text-center flex flex-col items-center justify-center">
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight transition-colors duration-300">
          {t.rich("title_html", {
            span: (chunks) => (
              <span className="block ltr:block rtl:inline rtl:whitespace-nowrap bg-gradient-to-r from-[#3882F6] to-[#2563EB] bg-clip-text text-transparent">
                {chunks}
              </span>
            ),
          })}
        </h1>
        <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto transition-colors duration-300">
          {t("subtitle")}
        </p>
      </div>
    </section>
  );
}
