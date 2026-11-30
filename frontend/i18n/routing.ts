import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'fa'],
  defaultLocale: 'en',
  localePrefix: 'always',
  pathnames: {
    '/': '/',
    '/projects': '/projects',
    '/projects/[id]': '/projects/[id]', 
    '/about': '/about',
    '/services': '/services',
    '/contact': '/contact',
    '/request-service': '/request-service'
  }
});
