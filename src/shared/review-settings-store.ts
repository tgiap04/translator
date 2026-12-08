// Boc chrome.storage.sync cho cai dat on tap (khoa `rv`). Cung mau voi config-store.ts.
import { DEFAULT_REVIEW, REVIEW_KEY, normalizeReview, type ReviewSettings } from './review-settings-schema.ts';

export async function getReview(): Promise<ReviewSettings> {
  try {
    const got = await chrome.storage.sync.get(REVIEW_KEY);
    return normalizeReview(got?.[REVIEW_KEY]);
  } catch {
    return structuredClone(DEFAULT_REVIEW);
  }
}

export async function setReview(s: ReviewSettings): Promise<void> {
  await chrome.storage.sync.set({ [REVIEW_KEY]: normalizeReview(s) });
}

/** Tra ve ham huy dang ky. */
export function onReviewChanged(cb: (s: ReviewSettings) => void): () => void {
  const listener = (changes: Record<string, chrome.storage.StorageChange>, area: string): void => {
    if (area !== 'sync' || !(REVIEW_KEY in changes)) return;
    cb(normalizeReview(changes[REVIEW_KEY]?.newValue));
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
