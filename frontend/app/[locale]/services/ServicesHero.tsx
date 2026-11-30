import { getTranslations } from "next-intl/server";
import Image from "next/image";
import ServicesHeroIMG from "@/public/services/Services_Hero.jpg";

export default async function ServicesHero() {
  const t = await getTranslations("ServicesHero");

  const title = t.rich("title_html", {
    span: (chunks) => (
      <span className="block bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A] bg-clip-text text-transparent">
        {chunks}
      </span>
    ),
  });

  return (
    <section className="relative min-h-[100dvh] overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={ServicesHeroIMG}
          alt="Service Hero Image"                
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-center"
        />
      </div>

      <div className="absolute inset-0 bg-gradient-to-r from-[#1A202C]/70 to-[#1A202C]/50" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 min-h-[100dvh] flex items-center">
        <div className="max-w-3xl">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            {title}
          </h1>
          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            {t("subtitle")}
          </p>
        </div>
      </div>
    </section>
  );
}
