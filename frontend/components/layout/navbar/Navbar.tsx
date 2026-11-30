import {getTranslations, getLocale} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import type {ComponentProps} from 'react';
import NavbarClient from './NavbarClient';

type Href = ComponentProps<typeof Link>['href'];
type NavItem = { name: string; href: Href };

export default async function Navbar() {
  const t = await getTranslations('Nav');
  const locale = await getLocale();

  const navItems = [
    { name: t('home'),     href: '/' as const },
    { name: t('about'),    href: '/about' as const },
    { name: t('services'), href: '/services' as const },
    { name: t('projects'), href: '/projects' as const },
    { name: t('contact'),  href: '/contact' as const }
  ] satisfies ReadonlyArray<NavItem>;

  return (
    <NavbarClient
      locale={locale}
      brand={t('brand')}
      logoAlt={t('logoAlt')}
      labels={{
        toggleMenu: t('toggleMenu'),
        toggleTheme: t('toggleTheme'),
        switchTo: t('switchTo'),
        request: t('request')
      }}
      navItems={navItems}
      requestHref={'/request-service' as const}
    />
  );
}
