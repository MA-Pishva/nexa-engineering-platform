import {getLocale, getTranslations} from 'next-intl/server';
import ContactInfoClient from './ContactInfoClient';

export default async function ContactInfo() {
  const locale = await getLocale();
  const t = await getTranslations('ContactInfo');
  const n = await getTranslations('Nav');

  const labels = {
    title: t('title'),
    intro: t('intro'),
    contact: {
      address: {
        title: t('contact.address.title'),
        info: t('contact.address.info'),
      },
      phone: {
        title: t('contact.phone.title'),
        info: t('contact.phone.info'),
      },
      email: {
        title: t('contact.email.title'),
        info: t('contact.email.info'),
      },
    },
    business: {
      title: t('business.title'),
      days: {
        weekdays: t('business.days.weekdays'),
        saturday: t('business.days.saturday'),
        sunday: t('business.days.sunday'),
      },
      hours: {
        weekdays: t('business.hours.weekdays'),
        saturday: t('business.hours.saturday'),
        closed: t('business.hours.closed'),
      },
    },
    consultation: {
      title: t('consultation.title'),
      intro: t('consultation.intro'),
      cta: n('request'),
    },
  };

  return <ContactInfoClient locale={locale} labels={labels} />;
}
