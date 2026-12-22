export function sanitizeDigits(input?: string): string {
  if (!input) return '';
  return input.replace(/\D/g, '');
}

export function formatPhonePtBr(phone?: string): string {
  const digits = sanitizeDigits(phone);
  if (!digits) return '';
  if (digits.length === 11) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 9) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return phone ?? '';
}

export function buildWhatsAppUrl(phone?: string, greetingText?: string): string | null {
  let digits = sanitizeDigits(phone);
  if (!digits) return null;
  if (digits.length === 9 || digits.length === 8) {
    // Assume DDD 21 (Rio de Janeiro) when omitted
    digits = `21${digits}`;
  }
  if (!digits.startsWith('55') && (digits.length === 10 || digits.length === 11)) {
    digits = `55${digits}`;
  }
  const base = `https://wa.me/${digits}`;
  if (!greetingText) return base;
  return `${base}?text=${encodeURIComponent(greetingText)}`;
}

export function buildTelUrl(phone?: string): string | null {
  const digits = sanitizeDigits(phone);
  if (!digits) return null;
  return `tel:${digits}`;
}
