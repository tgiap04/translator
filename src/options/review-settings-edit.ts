// Ham THUAN cho cac o bam trong the "On tap": bat/tat mot gio, mot moc hoan.
import { parseTimes } from '../shared/review-settings-schema.ts';

/**
 * Bat/tat mot moc HH:MM. Giu it nhat 1 moc (lich gio co dinh rong la vo nghia) va toi da `max`.
 * Gio sai dinh dang -> khong doi gi.
 */
export function toggleTime(at: readonly string[], time: string, max: number): string[] {
  const [valid] = parseTimes(time);
  if (!valid) return [...at];
  if (at.includes(valid)) return at.length > 1 ? at.filter((t) => t !== valid) : [...at];
  if (at.length >= max) return [...at];
  return [...at, valid].sort();
}

/** Bat/tat mot so phut trong danh sach (moc "nhac lai sau"). Giu it nhat 1 moc. */
export function toggleNumber(list: readonly number[], n: number): number[] {
  if (list.includes(n)) return list.length > 1 ? list.filter((x) => x !== n) : [...list];
  return [...list, n].sort((a, b) => a - b);
}

export function hourLabel(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}
