export function toIntOrNaN(v: string) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? n : NaN;
}

const phoneCodeRe = /^\+?\d{1,4}$/;
const phoneDigitsRe = /^\d{3}-\d{3}-\d{4}$/;

export function normalizeAndFormatDigits(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  const p1 = digits.slice(0, 3);
  const p2 = digits.slice(3, 6);
  const p3 = digits.slice(6, 10);
  if (digits.length <= 3) return p1;
  if (digits.length <= 6) return `${p1}-${p2}`;
  return `${p1}-${p2}-${p3}`;
}

export function validatePhone(phoneCode: string, digits: string):
  | {ok: true}
  | {ok: false; message: 'invalidPhoneCode' | 'invalidPhoneDigits'} {
  if (!phoneCode || !phoneCodeRe.test(phoneCode.trim())) {
    return {ok: false, message: 'invalidPhoneCode'};
  }
  if (!phoneDigitsRe.test(digits)) {
    return {ok: false, message: 'invalidPhoneDigits'};
  }
  return {ok: true};
}
