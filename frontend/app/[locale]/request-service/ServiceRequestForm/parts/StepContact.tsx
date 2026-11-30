'use client';
import React from 'react';

export default function StepContact({
  labels, values, onChange
}: {
  labels: {firstName:string; lastName:string; jobTitle:string};
  values: {firstName:string; lastName:string; jobTitle:string};
  onChange: React.ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm mb-2">{labels.firstName}</label>
          <input name="firstName" value={values.firstName} onChange={onChange} required className="w-full px-4 py-3 border rounded-lg" />
        </div>
        <div>
          <label className="block text-sm mb-2">{labels.lastName}</label>
          <input name="lastName" value={values.lastName} onChange={onChange} required className="w-full px-4 py-3 border rounded-lg" />
        </div>
      </div>
      <div>
        <label className="block text-sm mb-2">{labels.jobTitle}</label>
        <input name="jobTitle" value={values.jobTitle} onChange={onChange} required className="w-full px-4 py-3 border rounded-lg" />
      </div>
    </div>
  );
}
