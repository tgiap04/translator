// Ham THUAN cho kho tu. Khong dung chrome.* — test duoc bang node --test.

/** Mot tu trong so. Ten field ngan de gon storage. */
export type VocabEntry = {
  /** tu/cum tu tieng Anh, dang hien thi */
  w: string;
  /** nghia tieng Viet (ban dich cuoi cung) */
  m: string;
  /** thoi diem luu, epoch ms */
  at: number;
  /** so lan tra loi dung */
  ok: number;
  /** so lan tra loi sai */
  ng: number;
};

/** Moi tu mot khoa: nhieu tab cung luu khong ghi de nhau. */
export const VOCAB_PREFIX = 'w:';

/** Vung chon toi da bao nhieu tu thi tu luu. Dai hon chi luu khi bam ★. */
export const MAX_AUTO_SAVE_WORDS = 4;

// Dau cau o hai dau bi bo; dau nhay/gach noi GIUA tu (don't, run-up) duoc giu.
const EDGE_PUNCT = /^[\s.,;:!?"'()[\]{}…“”‘’«»\-–—]+|[\s.,;:!?"'()[\]{}…“”‘’«»\-–—]+$/g;

/** Dang hien thi: gop khoang trang, bo dau cau hai dau, giu hoa/thuong goc. */
export function displayWord(text: string): string {
  return text.replace(/\s+/g, ' ').replace(EDGE_PUNCT, '');
}

// Dau nhay cong (‘ ’ ʼ) tu trang web/iOS -> dau nhay thang, de "don’t" trung "don't" go tu ban phim.
const CURLY_APOSTROPHE = /[‘’ʼ]/g;

/** Khoa so sanh/luu tru. Rong = khong co gi de luu. */
export function normalizeKey(text: string): string {
  return displayWord(text).replace(CURLY_APOSTROPHE, "'").toLowerCase();
}

export function wordCount(key: string): number {
  return key ? key.split(' ').length : 0;
}

export function shouldAutoSave(text: string, source: string, target: string): boolean {
  if (source !== 'en' || target !== 'vi') return false;
  const n = wordCount(normalizeKey(text));
  return n >= 1 && n <= MAX_AUTO_SAVE_WORDS;
}

function count(v: unknown): number {
  return typeof v === 'number' && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

/** Ep du lieu doc tu storage ve dung hinh dang; rac -> null. */
export function toEntry(raw: unknown): VocabEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Partial<VocabEntry>;
  if (typeof o.w !== 'string' || !o.w || typeof o.m !== 'string') return null;
  if (typeof o.at !== 'number' || !Number.isFinite(o.at)) return null;
  return { w: o.w, m: o.m, at: o.at, ok: count(o.ok), ng: count(o.ng) };
}
