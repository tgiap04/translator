// Boc chrome.storage.local cho kho tu. KHONG dung storage.sync: 100 KB, vai tram tu la day.
// Moi tu mot khoa `w:<normalizeKey>` — hai tab luu hai tu cung luc khong ghi de nhau
// (mot mang chung se mat tu khi doc-sua-ghi chong nhau).
import { VOCAB_PREFIX, displayWord, normalizeKey, toEntry, type VocabEntry } from './vocab-schema.ts';

function keyOf(text: string): string | null {
  const k = normalizeKey(text);
  return k ? VOCAB_PREFIX + k : null;
}

/**
 * Doc-sua-ghi tren MOT khoa phai chay noi tiep, ke ca giua cac trang cua extension
 * (options + cua so on cung origin -> Web Locks dung chung). Khong co thi removeWord chen
 * giua recordResult se lam tu "song lai". Content script o origin cua trang nen lock chi
 * noi tiep trong trang do — chap nhan: no chi luu tu, cua so hep hon nhieu.
 */
function withKeyLock<T>(key: string, job: () => Promise<T>): Promise<T> {
  const locks = (globalThis.navigator as Navigator | undefined)?.locks;
  return locks ? (locks.request(`vocab:${key}`, job) as Promise<T>) : job();
}

async function readEntry(key: string): Promise<VocabEntry | null> {
  const got = await chrome.storage.local.get(key);
  return toEntry(got?.[key]);
}

/** Luu hoac cap nhat nghia. Giu at/ok/ng cua ban da co. Tra ve false neu khong co gi de luu. */
export async function saveWord(text: string, meaning: string): Promise<boolean> {
  const key = keyOf(text);
  const m = meaning.trim();
  if (!key || !m) return false;
  return withKeyLock(key, async () => {
    const prev = await readEntry(key);
    const entry: VocabEntry = prev
      ? { ...prev, m }
      : { w: displayWord(text), m, at: Date.now(), ok: 0, ng: 0 };
    await chrome.storage.local.set({ [key]: entry });
    return true;
  });
}

/** Xoa han. Tra ve entry vua xoa (de hoan tac dung so lieu moi nhat), null neu khong co. */
export async function removeWord(text: string): Promise<VocabEntry | null> {
  const key = keyOf(text);
  if (!key) return null;
  return withKeyLock(key, async () => {
    const prev = await readEntry(key);
    await chrome.storage.local.remove(key);
    return prev;
  });
}

/** Hoan tac xoa: ghi lai nguyen ven entry (ca at/ok/ng). */
export async function restoreEntry(entry: VocabEntry): Promise<void> {
  const key = keyOf(entry.w);
  if (key) await withKeyLock(key, () => chrome.storage.local.set({ [key]: entry }));
}

export async function hasWord(text: string): Promise<boolean> {
  const key = keyOf(text);
  return key ? (await readEntry(key)) !== null : false;
}

export async function listWords(): Promise<VocabEntry[]> {
  const all = await chrome.storage.local.get(null);
  const out: VocabEntry[] = [];
  for (const [k, v] of Object.entries(all ?? {})) {
    if (!k.startsWith(VOCAB_PREFIX)) continue;
    const e = toEntry(v);
    if (e) out.push(e);
  }
  return out;
}

/** Ghi ket qua mot cau hoi. Tu da bi xoa (✓ da nho) -> KHONG tao lai. */
export async function recordResult(text: string, correct: boolean): Promise<void> {
  const key = keyOf(text);
  if (!key) return;
  await withKeyLock(key, async () => {
    const prev = await readEntry(key);
    if (!prev) return;
    const next = correct ? { ...prev, ok: prev.ok + 1 } : { ...prev, ng: prev.ng + 1 };
    await chrome.storage.local.set({ [key]: next });
  });
}

/** Bao khi kho tu doi (them/xoa/sua). Tra ve ham huy dang ky. */
export function onVocabChanged(cb: () => void): () => void {
  const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string): void => {
    if (area !== 'local') return;
    if (Object.keys(changes).some((k) => k.startsWith(VOCAB_PREFIX))) cb();
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
