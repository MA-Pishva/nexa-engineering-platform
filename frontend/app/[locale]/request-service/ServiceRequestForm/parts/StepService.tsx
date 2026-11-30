'use client';
import React from 'react';
import type Service from '@/components/entities/Service';

export default function StepService({
  labels, services, loading, error, value, onChange
}: {
  labels: {section:string; label:string; loading:string; failed:string; select:string};
  services: Service[];
  loading: boolean;
  error: boolean;
  value: string;
  onChange: React.ChangeEventHandler<HTMLSelectElement>;
}) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold mb-2">{labels.section}</h3>
      <div>
        <label className="block text-sm mb-2">{labels.label}</label>
        <select
          name="serviceId"
          value={value}
          onChange={onChange}
          required
          disabled={loading || error}
          className="w-full px-4 py-3 border rounded-lg disabled:opacity-60 bg-blue-900"
        >
          <option value="">{loading ? labels.loading : error ? labels.failed : labels.select}</option>
          {services.map(s => (
            <option key={s.id} value={String(s.id)}>{s.title}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
