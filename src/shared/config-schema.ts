// CONTRACT — dong bang sau phase 02. Doi hinh dang = breaking change, phai bao.
// 2026-12: thu ve chi 2 chieu vi<->en (shape khong doi, gia tri bi thu hep).
// Nguon: phase-03 § Architecture "Schema chrome.storage.sync".

/** Mot cap ngon ngu gan voi mot to hop phim. Ten field viet tat co chu dich (quota storage.sync). */
export type LangPair = {
  /** 6 ky tu, crypto.randomUUID().slice(0,6) */
  id: string;
  /** sourceLanguage, BCP-47 */
  s: string;
  /** targetLanguage, BCP-47 */
  t: string;
  /** hotkey canonical ('Ctrl+Shift+KeyE'); null = di qua chrome.commands */
  k: string | null;
  /** rang buoc vao command slot 1|2; vang mat = cap dong */
  c?: 1 | 2;
};

export type AppConfig = {
  /** version schema, cho migrate */
  v: 1;
  /**
   * Dung 2 cap, thu tu co dinh: [vi->en (slot 1), en->vi (slot 2)].
   * Shape giu nguyen tu ban nhieu cap — chi thu hep gia tri, nen v van la 1.
   */
  pairs: LangPair[];
  /** nguong ky tu toi da (phase 05) */
  max: number;
};

export const STORAGE_KEY = 'cfg';

/** Hai chieu dich duy nhat. id/c la gia tri chuan, dung lai khi di tru tu cap cu. */
export const DIRECTIONS: ReadonlyArray<{ id: string; s: string; t: string; c: 1 | 2 }> = [
  { id: 'vi2en0', s: 'vi', t: 'en', c: 1 },
  { id: 'en2vi0', s: 'en', t: 'vi', c: 2 },
];

export const DEFAULT_CONFIG: AppConfig = {
  v: 1,
  max: 2000,
  pairs: DIRECTIONS.map((d) => ({ id: d.id, s: d.s, t: d.t, k: null, c: d.c })),
};

function isValidPair(p: unknown): p is LangPair {
  if (!p || typeof p !== 'object') return false;
  const o = p as Partial<LangPair>;
  return (
    typeof o.s === 'string' &&
    typeof o.t === 'string' &&
    // k phai la string hoac null: format(pair.k) o options page se hong
    // neu lot mot object rac qua day.
    (o.k === null || typeof o.k === 'string')
  );
}

/**
 * Ep du lieu doc tu storage ve dung hinh dang. Storage co the chua rac tu ban cu.
 * Di tru: ban cu cho them cap tuy y — o day chi giu phim rieng (k) cua cap dau tien
 * CO phim khop moi chieu vi/en, moi cap khac bi bo. Thieu chieu nao thi bu mac dinh.
 */
export function normalizeConfig(raw: unknown): AppConfig {
  const o = raw && typeof raw === 'object' ? (raw as Partial<AppConfig>) : {};
  const stored = Array.isArray(o.pairs) ? o.pairs.filter(isValidPair) : [];
  const pairs = DIRECTIONS.map((d) => {
    const same = stored.filter((p) => p.s === d.s && p.t === d.t);
    // Uu tien cap CO phim rieng: ban truoc 854ef8d, muon phim rieng phai them cap trung chieu
    // sau cap mac dinh (k=null) — lay cap dau tien la mat phim cua nguoi dung.
    const found = same.find((p) => p.k !== null) ?? same[0];
    return { id: d.id, s: d.s, t: d.t, k: found?.k ?? null, c: d.c };
  });
  const max = typeof o.max === 'number' && o.max > 0 ? o.max : DEFAULT_CONFIG.max;
  return { v: 1, pairs, max };
}
