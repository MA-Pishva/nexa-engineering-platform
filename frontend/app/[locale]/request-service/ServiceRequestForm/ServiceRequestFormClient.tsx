'use client';

import {useRef, useState, FormEvent} from 'react';
import type {Locale} from '@/i18n/locales';
import useServices from '@/components/hooks/useServices';
import useServiceRequest, {ServiceRequestCreatePayload, CompanyCreatePayload} from '@/components/hooks/useServiceRequest';
import type Country from '@/components/entities/Country';
import type Service from '@/components/entities/Service';
import StepsIndicator from './parts/StepsIndicator';
import StepContact from './parts/StepContact';
import StepCompany from './parts/StepCompany';
import StepService from './parts/StepService';
import StepDescription from './parts/StepDescription';
import FormActions from './parts/FormActions';
import StatusAlerts from './parts/StatusAlerts';
import {normalizeAndFormatDigits, validatePhone, toIntOrNaN} from './utils/phone';
import AnimatedContent from '@/components/ui/AnimatedContent';

type Labels = ReturnType<typeof buildLabelsShape>;
function buildLabelsShape() { return {} as any; }

export default function ServiceRequestFormClient({
  locale,
  labels
}: {
  locale: Locale | string;
  labels: {
    title: string;
    steps: { previous: string; next: string; submitting: string; submitRequest: string };
    contact: { firstName: string; lastName: string; jobTitle: string };
    company: {
      section: string; companyName: string; companyEmail: string; phoneNumber: string;
      phoneHint: string; websiteOptional: string; address: string;
      invalidPhoneCode: string; invalidPhoneDigits: string;
    };
    service: { section: string; label: string; loading: string; failed: string; select: string };
    description: { section: string; placeholder: string; charCountTemplate: string };
    errors: { selectCity: string; selectService: string; generic: string };
    successMessage: string;
  };
}) {
  const submittingRef = useRef(false);
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', jobTitle: '',
    countryId: '', stateId: '', cityId: '',
    company_name: '', company_address: '', company_email: '', company_website: '',
    phoneCode: '', phoneDigits: '',
    serviceId: '', message: ''
  });

  const [phoneErrKey, setPhoneErrKey] = useState<null | 'invalidPhoneCode' | 'invalidPhoneDigits'>(null);
  const [phoneCodeTouched, setPhoneCodeTouched] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {data: services = [], isLoading: servicesLoading, isError: servicesError} = useServices(locale as Locale);
  const { mutateAsync: createServiceRequest, isPending: creatingRequest } = useServiceRequest(locale as Locale);
  const isSubmitting = creatingRequest;

  const onField: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> = (e) => {
    const {name, value} = e.target;

    if (name === 'countryId') {
      setFormData(p => ({...p, countryId: value, stateId: '', cityId: ''}));
      return;
    }
    if (name === 'stateId') {
      setFormData(p => ({...p, stateId: value, cityId: ''}));
      return;
    }
    if (name === 'phoneDigits') {
      const formatted = normalizeAndFormatDigits(value);
      setFormData(p => ({...p, phoneDigits: formatted}));
      setPhoneErrKey(formatted.length === 0 || /^\d{3}-\d{3}-\d{4}$/.test(formatted) ? null : 'invalidPhoneDigits');
      return;
    }
    setFormData(p => ({...p, [name]: value}));
  };

  const onCountrySelected = (country: Country) => {
    setFormData(p => ({
      ...p,
      countryId: String(country.id),
      stateId: '',
      cityId: '',
      phoneCode: phoneCodeTouched
        ? p.phoneCode
        : country.phone_code
          ? country.phone_code.startsWith('+') ? country.phone_code : `+${country.phone_code}`
          : p.phoneCode
    }));
  };

  const submit: React.FormEventHandler<HTMLFormElement> = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;

    setSubmitStatus('idle');
    setSubmitError(null);

    const cityIdNum = toIntOrNaN(formData.cityId);
    const serviceIdNum = toIntOrNaN(formData.serviceId);

    if (!Number.isFinite(cityIdNum) || cityIdNum <= 0) {
      setSubmitStatus('error'); setSubmitError(labels.errors.selectCity); submittingRef.current = false; return;
    }
    if (!Number.isFinite(serviceIdNum) || serviceIdNum <= 0) {
      setCurrentStep(3); setSubmitStatus('error'); setSubmitError(labels.errors.selectService); submittingRef.current = false; return;
    }

    const v = validatePhone(formData.phoneCode.trim(), formData.phoneDigits.trim());
    if (!v.ok) {
      setCurrentStep(2);
      setPhoneErrKey(v.message);
      setSubmitStatus('error');
      setSubmitError(v.message === 'invalidPhoneCode' ? labels.company.invalidPhoneCode : labels.company.invalidPhoneDigits);
      submittingRef.current = false;
      return;
    }

    try {
      const company: CompanyCreatePayload = {
        name: formData.company_name.trim(),
        city: cityIdNum,
        address: formData.company_address.trim(),
        phone_number: `${formData.phoneCode.trim()}: ${formData.phoneDigits.trim()}`,
        email: formData.company_email.trim(),
        ...(formData.company_website.trim() ? {website: formData.company_website.trim()} : {})
      };
      const payload: ServiceRequestCreatePayload = {
        company,
        service: serviceIdNum,
        contact_full_name: `${formData.firstName} ${formData.lastName}`.trim(),
        contact_job_title: formData.jobTitle.trim(),
        details: formData.message.trim()
      };

      await createServiceRequest(payload);

      setSubmitStatus('success');
      setFormData({
        firstName: '', lastName: '', jobTitle: '',
        countryId: '', stateId: '', cityId: '',
        company_name: '', company_address: '', company_email: '', company_website: '',
        phoneCode: '', phoneDigits: '',
        serviceId: '', message: ''
      });
      setPhoneErrKey(null);
      setPhoneCodeTouched(false);
      setCurrentStep(1);
    } catch (err) {
      setSubmitStatus('error');
      setSubmitError(err instanceof Error ? err.message : labels.errors.generic);
    } finally {
      submittingRef.current = false;
    }
  };

  const canSubmit = !!formData.cityId && !!formData.serviceId && !isSubmitting;

  return (
    <section className="py-16 lg:py-20 bg-gradient-to-b from-blue-900 to-blue-800 overflow-x-clip">
      <div className="w-full px-4 sm:px-6 lg:px-40">
        <AnimatedContent
          direction="vertical"
          reverse={false}           
          ease="power3.out"
          distance={300}
          threshold={0.25}
          duration={1.5}
        >
          <div className="w-full bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 shadow-md text-white">
            <h2 className="text-3xl font-bold mb-8">{labels.title}</h2>

            <StepsIndicator total={4} current={currentStep} />

            <form onSubmit={submit}>
              {currentStep === 1 && (
                <StepContact
                  labels={labels.contact}
                  values={formData}
                  onChange={onField}
                />
              )}

              {currentStep === 2 && (
                <StepCompany
                  labels={labels.company}
                  values={formData}
                  onChange={onField}
                  onCountrySelected={onCountrySelected}
                  phoneErrKey={phoneErrKey}
                  onPhoneCodeChange={(code) => { setPhoneCodeTouched(true); setFormData(p => ({...p, phoneCode: code})); setPhoneErrKey(null); }}
                />
              )}

              {currentStep === 3 && (
                <StepService
                  labels={labels.service}
                  services={services as Service[]}
                  loading={servicesLoading}
                  error={servicesError}
                  value={formData.serviceId}
                  onChange={onField}
                />
              )}

              {currentStep === 4 && (
                <StepDescription
                  labels={labels.description}
                  value={formData.message}
                  onChange={onField}
                  max={1000}
                />
              )}

              <FormActions
                current={currentStep}
                onPrev={() => setCurrentStep(p => p - 1)}
                onNext={() => setCurrentStep(p => p + 1)}
                submitting={isSubmitting}
                canSubmit={canSubmit}
                labels={labels.steps}
              />
            </form>

            <StatusAlerts
              status={submitStatus}
              successText={labels.successMessage}
              errorText={labels.errors.generic}
              errorDetail={submitError}
            />
          </div>
        </AnimatedContent>
      </div>
    </section>
  );
}
