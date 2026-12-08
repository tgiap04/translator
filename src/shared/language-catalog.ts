// Du lieu tinh: ten hien thi cho 2 ngon ngu extension ho tro. KHONG luu vao storage —
// config chi giu ma ('vi', 'en').

const NAMES: Readonly<Record<string, string>> = {
  en: 'Tiếng Anh',
  vi: 'Tiếng Việt',
};

/** Tra ten hien thi tu ma BCP-47. Ma la khong nhan dien -> tra chinh ma do (fail-safe). */
export function languageName(code: string): string {
  return NAMES[code] ?? code;
}
