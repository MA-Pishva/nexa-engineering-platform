import { getTranslations } from "next-intl/server";
import Button from "./Button";
import AnimatedContent from "@/components/ui/AnimatedContent";

export default async function CTA() {
  const t = await getTranslations("CTA");

  return (
    <section className="py-40 bg-blue-800">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <AnimatedContent
          direction="vertical"
          distance={100}
          duration={1}
          initialOpacity={0}
        >
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            {t.rich("title_html", {
              span: (chunks) => (
                <span className="bg-gradient-to-r from-sky-300 via-cyan-200 to-indigo-200 bg-clip-text text-transparent">
                  {chunks}
                </span>
              ),
            })}
          </h2>
        </AnimatedContent>

        <AnimatedContent
          direction="vertical"
          distance={100}
          duration={1}
          initialOpacity={0}
          delay={0.1} 
          threshold={0.5}
        >
          <p className="text-xl text-blue-100 mb-8 leading-relaxed">
            {t("subtitle")}
          </p>
        </AnimatedContent>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <AnimatedContent
            direction="horizontal"
            reverse
            distance={300}
            duration={1.5}
            ease="power3.out"
            initialOpacity={0}
            animateOpacity
            threshold={0.5}
          >
            <Button
              variant="cta_emerald"
              href="/contact"
              className="transform-gpu"
            >
              <span className="transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-sky-300">
                <i className="ri-phone-line ltr:mr-2 rtl:ml-2" />
                {t("primary")}
              </span>
            </Button>
          </AnimatedContent>

          <AnimatedContent
            direction="horizontal"
            reverse={false}
            distance={300}
            duration={1.5}
            ease="power3.out"
            initialOpacity={0}
            animateOpacity
            threshold={0.5}
          >
            <Button
              href="/request-service"
              variant="cta_blue"
              className="max-w-full text-center transform-gpu"
            >
              <i className="ri-calendar-line ltr:mr-3 rtl:ml-3 w-3 h-3 flex items-center justify-center" />
              {t("secondary")}
            </Button>
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}
