// Ham THUAN loc so tu cho the "So tu" trong options.
import type { VocabEntry } from '../shared/vocab-schema.ts';

export type FilterResult = { items: VocabEntry[]; total: number };

/** Khop theo tu hoac nghia (khong phan biet hoa/thuong), moi luu truoc, cat `limit` dong. */
export function filterVocab(all: readonly VocabEntry[], query: string, limit: number): FilterResult {
  const q = query.trim().toLowerCase();
  const matched = q
    ? all.filter((e) => e.w.toLowerCase().includes(q) || e.m.toLowerCase().includes(q))
    : [...all];
  matched.sort((a, b) => b.at - a.at);
  return { items: matched.slice(0, limit), total: matched.length };
}
