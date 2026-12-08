// Ham THUAN dung cau hoi on tap. Nhan `rng` tu ngoai -> test lap lai duoc.
import type { VocabEntry } from '../shared/vocab-schema.ts';

export type Question =
  /** hien nghia tieng Viet, go tu tieng Anh */
  | { kind: 'type'; entry: VocabEntry }
  /** hien tu tieng Anh, chon 1 trong 4 nghia */
  | { kind: 'choice'; entry: VocabEntry; options: string[]; answer: number };

export const CHOICE_COUNT = 4;

/** Tu sai nhieu ra nhieu hon; dung nhieu thi nhe di. Luon > 0 nen tu nao cung con co hoi. */
export function weightOf(e: VocabEntry): number {
  return 1 + (2 * e.ng) / (1 + e.ok);
}

/** Chon n tu KHONG lap, xac suat ti le voi weightOf. */
export function pickWeighted(all: readonly VocabEntry[], n: number, rng: () => number): VocabEntry[] {
  const pool = [...all];
  const out: VocabEntry[] = [];
  while (out.length < n && pool.length > 0) {
    const total = pool.reduce((sum, e) => sum + weightOf(e), 0);
    let r = rng() * total;
    let i = 0;
    for (; i < pool.length - 1; i++) {
      r -= weightOf(pool[i]!);
      if (r < 0) break;
    }
    out.push(pool.splice(i, 1)[0]!);
  }
  return out;
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const meaningKey = (m: string): string => m.trim().toLowerCase();

/** Moi nghia khac nhau mot ban (khoa khong phan biet hoa/thuong), giu dang hien thi dau tien. */
function distinctMeanings(all: readonly VocabEntry[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const e of all) {
    const k = meaningKey(e.m);
    if (k && !map.has(k)) map.set(k, e.m);
  }
  return map;
}

function choiceFor(entry: VocabEntry, meanings: Map<string, string>, rng: () => number): Question {
  const own = meaningKey(entry.m);
  const others = [...meanings].filter(([k]) => k !== own).map(([, v]) => v);
  const options = shuffle([entry.m, ...shuffle(others, rng).slice(0, CHOICE_COUNT - 1)], rng);
  return { kind: 'choice', entry, options, answer: options.indexOf(entry.m) };
}

/**
 * Dung n cau. Moi cau chon ngau nhien kieu go/chon; kieu chon chi khi kho co du
 * CHOICE_COUNT nghia khac nhau, khong thi luon la kieu go.
 */
export function buildQuiz(all: readonly VocabEntry[], n: number, rng: () => number): Question[] {
  const meanings = distinctMeanings(all);
  const canChoose = meanings.size >= CHOICE_COUNT;
  return pickWeighted(all, n, rng).map((entry) =>
    canChoose && rng() < 0.5 ? choiceFor(entry, meanings, rng) : { kind: 'type', entry },
  );
}
