// "Nhac lai sau X phut". Moc hoan luu trong storage.local de alarm dinh ky biet ma nhuong.
export const SNOOZE_ALARM = 'review-snooze';
const SNOOZE_KEY = 'rvSnooze';

export async function snoozeReview(minutes: number): Promise<void> {
  const until = Date.now() + minutes * 60_000;
  await chrome.storage.local.set({ [SNOOZE_KEY]: until });
  await chrome.alarms.create(SNOOZE_ALARM, { delayInMinutes: minutes });
}

export async function getSnoozeUntil(): Promise<number> {
  const got = await chrome.storage.local.get(SNOOZE_KEY);
  const v = got?.[SNOOZE_KEY];
  return typeof v === 'number' ? v : 0;
}

export async function clearSnooze(): Promise<void> {
  await chrome.storage.local.remove(SNOOZE_KEY);
}

/** Huy hoan hoan toan: ca alarm lan moc. Dung khi nguoi dung tat nhac on. */
export async function cancelSnooze(): Promise<void> {
  await chrome.alarms.clear(SNOOZE_ALARM);
  await clearSnooze();
}
