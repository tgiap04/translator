// Ham THUAN quyet dinh lich nhac on. Gio co dinh tinh theo gio MAY (local time).

/** Alarm kieu 'at' bi lo (Chrome tat) qua muc nay thi bo qua luot — mo may 15:00 khong bat bai on 9:00. */
export const MAX_LATE_MS = 60 * 60_000;

/** Moc HH:MM ke tiep SAU `now` (bang moc thi lay moc sau). Qua moc cuoi -> moc dau ngay mai. */
export function nextFixedTime(at: readonly string[], now: number): number {
  const base = new Date(now);
  for (let dayOffset = 0; dayOffset <= 1; dayOffset++) {
    for (const hhmm of at) {
      const [h, m] = hhmm.split(':').map(Number);
      const t = new Date(base.getFullYear(), base.getMonth(), base.getDate() + dayOffset, h, m).getTime();
      if (t > now) return t;
    }
  }
  // `at` rong — normalizeReview khong bao gio de xay ra, nhung khong de alarm ban lien tuc.
  return now + 24 * 60 * 60_000;
}

export type TickInput = {
  now: number;
  /** thoi diem alarm le ra phai ban (kieu 'at'); kieu 'every' bo qua */
  scheduledFor: number;
  /** dang hoan toi luc nay (epoch ms); 0 = khong hoan */
  snoozeUntil: number;
  wordCount: number;
  mode: 'every' | 'at';
};

export function decideOnTick(x: TickInput): 'open' | 'skip' {
  if (x.wordCount <= 0) return 'skip';
  if (x.now < x.snoozeUntil) return 'skip';
  if (x.mode === 'at' && x.now - x.scheduledFor > MAX_LATE_MS) return 'skip';
  return 'open';
}
