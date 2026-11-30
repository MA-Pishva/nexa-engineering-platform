'use client';
import React from 'react';
import CountrySelect from '../../CountrySelect';
import StateSelect from '../../StateSelect';
import CitySelect from '../../CitySelect';
import PhoneCodeSelect from '../../PhoneCodeSelect';
import type Country from '@/components/entities/Country';

export default function StepCompany({
  labels, values, onChange, onCountrySelected, phoneErrKey, onPhoneCodeChange
}: {
  labels: {
    section:string; companyName:string; companyEmail:string; phoneNumber:string;
    phoneHint:string; websiteOptional:string; address:string;
    invalidPhoneCode:string; invalidPhoneDigits:string;
  };
  values: any;
  onChange: React.ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>;
  onCountrySelected: (c: Country)=>void;
  phoneErrKey: null | 'invalidPhoneCode' | 'invalidPhoneDigits';
  onPhoneCodeChange: (code:string)=>void;
}) {
  const hintId = 'company-phone-hint';
  const errorId = 'company-phone-error';

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold mb-2">{labels.section}</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CountrySelect
          valueId={values.countryId}
          onChangeId={(id)=>onChange({target:{name:'countryId', value:id}} as any)}
          onSelectCountry={onCountrySelected}
          required
        />
        <StateSelect
          countryId={values.countryId}
          onChangeId={(id)=>onChange({target:{name:'stateId', value:id}} as any)}
          required
          disabled={!values.countryId}
        />
        <CitySelect
          stateId={values.stateId}
          onChangeId={(id)=>onChange({target:{name:'cityId', value:id}} as any)}
          required
          disabled={!values.stateId}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-2">{labels.companyName}</label>
          <input
            name="company_name"
            value={values.company_name}
            onChange={onChange}
            required
            className="w-full px-4 py-3 border rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm mb-2">{labels.companyEmail}</label>
          <input
            type="email"
            dir="ltr"
            name="company_email"
            value={values.company_email}
            onChange={onChange}
            required
            className="w-full px-4 py-3 border rounded-lg"
          />
        </div>

        {/* Phone row: 50/50 split between code and digits */}
        <div className="md:col-span-2">
          <label className="block text-sm mb-2">{labels.phoneNumber}</label>

          {/* Always stack on xs; split 50/50 from sm+ */}
          <div dir="ltr" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <PhoneCodeSelect
              labelSrOnly
              valueCode={values.phoneCode}
              onChangeCode={onPhoneCodeChange}
              required
              className="w-full"     
            />

            <input
              name="phoneDigits"
              value={values.phoneDigits}
              onChange={onChange}
              placeholder="123-456-7890"
              inputMode="numeric"
              dir="ltr"
              className={`w-full px-4 py-3 border rounded-lg ${phoneErrKey ? 'border-red-500' : ''}`}
              aria-invalid={!!phoneErrKey}
              aria-describedby={`${hintId}${phoneErrKey ? ` ${errorId}` : ''}`}
              required
            />
          </div>

          <p id={hintId} className="mt-1 text-xs text-[#6C757D]">{labels.phoneHint}</p>
          {phoneErrKey && (
            <p id={errorId} className="mt-2 text-sm text-red-600">
              {phoneErrKey === 'invalidPhoneCode' ? labels.invalidPhoneCode : labels.invalidPhoneDigits}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-2">{labels.websiteOptional}</label>
          <input
            type="url"
            dir="ltr"
            name="company_website"
            value={values.company_website}
            onChange={onChange}
            className="w-full px-4 py-3 border rounded-lg"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm mb-2">{labels.address}</label>
          <input
            name="company_address"
            value={values.company_address}
            onChange={onChange}
            required
            className="w-full px-4 py-3 border rounded-lg"
          />
        </div>
      </div>
    </div>
  );
}
