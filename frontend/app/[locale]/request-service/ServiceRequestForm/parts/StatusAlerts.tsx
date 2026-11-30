'use client';
export default function StatusAlerts({
  status, successText, errorText, errorDetail
}: {
  status: 'idle'|'success'|'error';
  successText: string;
  errorText: string;
  errorDetail?: string|null;
}) {
  if (status === 'success') {
    return (
      <div className="mt-6 p-4 bg-green-50 border rounded-lg">
        <p className="text-green-700 font-semibold">{successText}</p>
      </div>
    );
  }
  if (status === 'error') {
    return (
      <div className="mt-6 p-4 bg-red-50 border rounded-lg">
        <p className="text-red-700 font-semibold">{errorText}</p>
        {errorDetail ? <p className="text-sm text-red-600 mt-1">{errorDetail}</p> : null}
      </div>
    );
  }
  return null;
}
