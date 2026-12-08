// Dat va xu ly alarm nhac on. Logic quyet dinh nam o review-schedule.ts (ham thuan).
// MV3: KHONG giu state trong bien — moi lan doc lai tu storage.
import type { ReviewSettings } from '../shared/review-settings-schema.ts';
import { getReview } from '../shared/review-settings-store.ts';
import { openReviewWindow } from '../shared/review-window-opener.ts';
import { SNOOZE_ALARM, cancelSnooze, clearSnooze, getSnoozeUntil } from '../shared/review-snooze.ts';
import { listWords } from '../shared/vocab-store.ts';
import { decideOnTick, nextFixedTime } from './review-schedule.ts';

export const TICK_ALARM = 'review-tick';

/** Xoa alarm cu roi dat lai theo cai dat. Goi khi cai/cap nhat va khi doi cai dat. */
export async function applySchedule(s: ReviewSettings): Promise<void> {
  await chrome.alarms.clear(TICK_ALARM);
  if (!s.on) {
    // Tat nhac la tat HET — ke ca loi nhac hoan dang cho.
    await cancelSnooze();
    return;
  }
  if (s.mode === 'every') {
    await chrome.alarms.create(TICK_ALARM, { delayInMinutes: s.every, periodInMinutes: s.every });
  } else {
    await chrome.alarms.create(TICK_ALARM, { when: nextFixedTime(s.at, Date.now()) });
  }
}

/**
 * Mo Chrome: chi dat lich khi CHUA co alarm. Dat lai vo dieu kien se xoa mat alarm 'at'
 * da qua gio ma Chrome sap ban bu (luat "tre <= 60 phut van mo" se khong con dung).
 */
export async function ensureSchedule(): Promise<void> {
  if (await chrome.alarms.get(TICK_ALARM)) return;
  await applySchedule(await getReview());
}

async function openIfWords(): Promise<void> {
  if ((await listWords()).length > 0) await openReviewWindow();
}

export async function handleAlarm(alarm: chrome.alarms.Alarm): Promise<void> {
  try {
    if (alarm.name === SNOOZE_ALARM) {
      await clearSnooze();
      // Het hoan: mo bat ke lich dinh ky — tru khi nguoi dung da tat nhac trong luc hoan.
      if ((await getReview()).on) await openIfWords();
      return;
    }
    if (alarm.name !== TICK_ALARM) return;

    const s = await getReview();
    if (!s.on) return;
    // Kieu 'at' la alarm mot lan: dat moc ke tiep TRUOC khi quyet dinh, ke ca khi bo qua luot nay.
    if (s.mode === 'at') await applySchedule(s);

    const decision = decideOnTick({
      now: Date.now(),
      scheduledFor: alarm.scheduledTime,
      snoozeUntil: await getSnoozeUntil(),
      wordCount: (await listWords()).length,
      mode: s.mode,
    });
    if (decision === 'open') await openReviewWindow();
  } catch (err) {
    // windows.create that bai khi khong con cua so Chrome nao (macOS chay nen) -> bo luot nay.
    console.warn('[HT] review alarm bo qua:', err);
  }
}
