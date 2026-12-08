// Cai dat on tap. Khoa RIENG `rv` trong storage.sync — khong nhet vao `cfg`
// (contract cfg dong bang). Ham THUAN, test duoc bang node --test.

export type ReviewSettings = {
  /** bat/tat nhac on */
  on: boolean;
  /** 'every' = moi N phut; 'at' = vao cac gio co dinh trong ngay */
  mode: 'every' | 'at';
  /** so phut giua hai lan nhac (mode every) */
  every: number;
  /** gio co dinh 'HH:MM', gio may, da sap xep (mode at) */
  at: string[];
  /** so tu moi luot on */
  n: number;
  /** cac moc "nhac lai sau" (phut) de chon trong cua so on */
  snooze: number[];
};

export const REVIEW_KEY = 'rv';

export const LIMITS = {
  everyMin: 5,
  everyMax: 1440,
  nMin: 1,
  nMax: 50,
  atMax: 12,
  snoozeMax: 1440,
} as const;

export const DEFAULT_REVIEW: ReviewSettings = {
  on: true,
  mode: 'every',
  every: 60,
  at: ['09:00', '20:00'],
  n: 10,
  snooze: [5, 15, 30, 60],
};

function clampInt(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.min(max, Math.max(min, Math.round(v)));
}

/** '9:5' khong hop le; '9:05' -> '09:05'; gio 0..23, phut 0..59. */
function toHHMM(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const m = /^(\d{1,2}):(\d{2})$/.exec(v.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h > 23 || min > 59) return null;
  return `${String(h).padStart(2, '0')}:${m[2]}`;
}

function normalizeTimes(v: unknown): string[] {
  if (!Array.isArray(v)) return [...DEFAULT_REVIEW.at];
  const times = [...new Set(v.map(toHHMM).filter((t): t is string => t !== null))].sort();
  return times.length ? times.slice(0, LIMITS.atMax) : [...DEFAULT_REVIEW.at];
}

function normalizeSnooze(v: unknown): number[] {
  if (!Array.isArray(v)) return [...DEFAULT_REVIEW.snooze];
  const mins = v.filter(
    (x): x is number => typeof x === 'number' && Number.isInteger(x) && x >= 1 && x <= LIMITS.snoozeMax,
  );
  const out = [...new Set(mins)].sort((a, b) => a - b);
  return out.length ? out : [...DEFAULT_REVIEW.snooze];
}

export function normalizeReview(raw: unknown): ReviewSettings {
  const o = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Partial<ReviewSettings>) : {};
  return {
    on: typeof o.on === 'boolean' ? o.on : DEFAULT_REVIEW.on,
    mode: o.mode === 'at' ? 'at' : 'every',
    every: clampInt(o.every, LIMITS.everyMin, LIMITS.everyMax, DEFAULT_REVIEW.every),
    at: normalizeTimes(o.at),
    n: clampInt(o.n, LIMITS.nMin, LIMITS.nMax, DEFAULT_REVIEW.n),
    snooze: normalizeSnooze(o.snooze),
  };
}

/** Chuoi nguoi dung go ('9:00, 14:30 20:00') -> danh sach HH:MM hop le. */
export function parseTimes(text: string): string[] {
  return text
    .split(/[\s,;]+/)
    .map(toHHMM)
    .filter((t): t is string => t !== null);
}

/**
 * Doc o nhap so. O trong / chu -> giu `fallback`: Number('') la 0, se bi kep ve muc toi thieu
 * (xoa o "moi N phut" thanh nhac moi 5 phut, dong bo sang moi may).
 */
export function numberField(text: string, fallback: number): number {
  const t = text.trim();
  if (!t) return fallback;
  const n = Number(t);
  return Number.isFinite(n) ? n : fallback;
}
