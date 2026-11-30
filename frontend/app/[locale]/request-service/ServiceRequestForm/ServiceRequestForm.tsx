import {getLocale, getTranslations} from 'next-intl/server';
import ServiceRequestFormClient from './ServiceRequestFormClient';

export default async function ServiceRequestForm() {
  const locale = await getLocale();
  const t = await getTranslations('ServiceRequestForm');

  const labels = {
    title: t('title'),
    steps: { previous: t('previous'), next: t('next'), submitting: t('submitting'), submitRequest: t('submitRequest') },
    contact: {
      firstName: t('firstName'),
      lastName: t('lastName'),
      jobTitle: t('jobTitle'),
    },
    company: {
      section: t('sectionCompany'),
      companyName: t('companyName'),
      companyEmail: t('companyEmail'),
      phoneNumber: t('phoneNumber'),
      phoneHint: t('phoneHint'),
      websiteOptional: t('websiteOptional'),
      address: t('address'),
      invalidPhoneCode: t('invalidPhoneCode'),
      invalidPhoneDigits: t('invalidPhoneDigits')
    },
    service: {
      section: t('sectionServiceRequired'),
      label: t('serviceLabel'),
      loading: t('loadingServices'),
      failed: t('failedLoadServices'),
      select: t('selectService')
    },
    description: {
      section: t('sectionProjectDescription'),
      placeholder: t('projectPlaceholder'),
      charCountTemplate: t('charCount', {count: '{count}', max: '{max}'}) 
    },
    errors: {
      selectCity: t('errorSelectCity'),
      selectService: t('errorSelectService'),
      generic: t('errorMessage')
    },
    successMessage: t('successMessage')
  };

  return <ServiceRequestFormClient locale={locale} labels={labels} />;
}
