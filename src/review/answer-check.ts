// Cham cau go lai: so sanh sau chuan hoa (hoa/thuong, khoang trang, dau cau hai dau).
import { normalizeKey } from '../shared/vocab-schema.ts';

export function isTypedCorrect(input: string, word: string): boolean {
  const k = normalizeKey(input);
  return k !== '' && k === normalizeKey(word);
}
