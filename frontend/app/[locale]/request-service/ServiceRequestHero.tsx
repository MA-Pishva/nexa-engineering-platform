import {getTranslations} from 'next-intl/server';
import Image from 'next/image';
import RequestServiceHero from '@/public/requests/RequestServiceHero.png';

export default async function ServiceRequestHero() {
  const t = await getTranslations('ServiceRequestHero');

  const title = t.rich('title_html', {
    span: (chunks) => (
      <span className="block bg-gradient-to-r from-[#3B82F6] to-[#1E3A8A] bg-clip-text text-transparent">
        {chunks}
      </span>
    ),
  });

  return (
    <section className="relative h-[100svh] overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src={RequestServiceHero}
          alt={t('imageAlt')}
          fill
          priority
          placeholder="blur"
          sizes="100vw"
          className="object-cover object-center select-none pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A202C]/50 to-[#1A202C]/30" />
      </div>

      <div className="relative z-10 h-full max-w-7xl mx-auto px-6 flex items-center justify-center text-center">
        <div>
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            {title}
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            {t('subtitle')}
          </p>
        </div>
      </div>
    </section>
  );
}
