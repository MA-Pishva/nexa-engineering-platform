import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Holographic from "@/public/about/Holographic_Jet_Engine.png";
import AnimatedContent from "@/components/ui/AnimatedContent";

export default async function AboutStory() {
  const t = await getTranslations("AboutStory");
  const n = await getTranslations("Nav");

  return (
    <section className="py-20 bg-gradient-to-b from-blue-900 to-blue-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <AnimatedContent
              direction="horizontal"
              reverse
              distance={100}
              duration={1}
              initialOpacity={0}
            >
              <h2 className="text-4xl font-bold text-white mb-8">
                {t.rich("title_html", {
                  span: (chunks) => (
                    <span className="bg-gradient-to-r from-blue-200 to-blue-400 bg-clip-text text-transparent">
                      {chunks}
                    </span>
                  ),
                })}
              </h2>
            </AnimatedContent>

            <div className="space-y-6 text-gray-300 leading-relaxed">
              <AnimatedContent
                direction="horizontal"
                reverse
                distance={100}
                duration={1}
                initialOpacity={0}
                delay={0.05}
              >
                <p>{t("p1", { brand: n("brand") })}</p>
              </AnimatedContent>

              <AnimatedContent
                direction="horizontal"
                reverse
                distance={100}
                duration={1}
                initialOpacity={0}
                delay={0.1}
              >
                <p>{t("p2")}</p>
              </AnimatedContent>

              <AnimatedContent
                direction="horizontal"
                reverse
                distance={100}
                duration={1}
                initialOpacity={0}
                delay={0.15}
              >
                <p>{t("p3")}</p>
              </AnimatedContent>
            </div>
          </div>

          <AnimatedContent
            direction="horizontal"
            logical={false}
            reverse={false}
            ease="power3.out"
            distance={300}
            threshold={0.2}
            duration={1.5}
          >
            <div className="relative">
              <Image
                src={Holographic}
                alt={t("imageAlt")}
                className="w-full h-96 object-cover object-top rounded-2xl"
                placeholder="blur"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1A202C]/20 to-transparent rounded-2xl" />
            </div>
          </AnimatedContent>
        </div>
      </div>
    </section>
  );
}
