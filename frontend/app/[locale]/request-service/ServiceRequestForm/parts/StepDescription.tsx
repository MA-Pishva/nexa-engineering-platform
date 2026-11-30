'use client';
import React from 'react';

function format(template:string, vars:Record<string,string|number>) {
  return template.replace(/\{(\w+)\}/g, (_,k)=> String(vars[k] ?? ''));
}

export default function StepDescription({
  labels, value, onChange, max
}: {
  labels: {section:string; placeholder:string; charCountTemplate:string};
  value: string;
  onChange: React.ChangeEventHandler<HTMLTextAreaElement>;
  max: number;
}) {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold mb-2">{labels.section}</h3>
      <textarea
        name="message"
        value={value}
        onChange={onChange}
        rows={8}
        maxLength={max}
        required
        className="w-full px-4 py-3 border rounded-lg"
        placeholder={labels.placeholder}
      />
      <p className="text-xs text-[#6C757D]">
        {format(labels.charCountTemplate, {count: value.length, max})}
      </p>
    </div>
  );
}
