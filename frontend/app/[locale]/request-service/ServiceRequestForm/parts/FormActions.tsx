'use client';
export default function FormActions({
  current, onPrev, onNext, submitting, canSubmit, labels
}: {
  current: number;
  onPrev: () => void;
  onNext: () => void;
  submitting: boolean;
  canSubmit: boolean;
  labels: {previous:string; next:string; submitting:string; submitRequest:string};
}) {
  return (
    <div className="flex justify-between mt-8">
      {current > 1 && (
        <button type="button" onClick={onPrev} disabled={submitting}
          className="px-6 py-3 bg-gradient-to-r from-[#007BFF] to-[#0056B3] text-white rounded-lg">
          {labels.previous}
        </button>
      )}
      {current < 4 ? (
        <button type="button" onClick={onNext} disabled={submitting}
          className="px-6 py-3 bg-gradient-to-r from-[#007BFF] to-[#0056B3] text-white rounded-lg ltr:ml-auto rtl:mr-auto">
          {labels.next}
        </button>
      ) : (
        <button type="submit" disabled={!canSubmit}
          className="px-8 py-3 bg-gradient-to-r from-[#007BFF] to-[#0056B3] text-white rounded-lg disabled:opacity-50 ltr:ml-auto rtl:mr-auto">
          {submitting ? labels.submitting : labels.submitRequest}
        </button>
      )}
    </div>
  );
}
