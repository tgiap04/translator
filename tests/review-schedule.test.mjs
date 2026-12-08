import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nextFixedTime, decideOnTick, MAX_LATE_MS } from '../src/background/review-schedule.ts';

// Gio may (local). new Date(y, m, d, h, min) la gio dia phuong — khop voi nextFixedTime.
const at = (h, m = 0, day = 9) => new Date(2026, 11, day, h, m).getTime();

test('nextFixedTime: truoc moc dau -> moc dau hom nay', () => {
  assert.equal(nextFixedTime(['09:00', '20:00'], at(7)), at(9));
});

test('nextFixedTime: giua cac moc -> moc ke tiep', () => {
  assert.equal(nextFixedTime(['09:00', '20:00'], at(12)), at(20));
});

test('nextFixedTime: dung bang moc -> moc SAU (khong ban lai ngay)', () => {
  assert.equal(nextFixedTime(['09:00', '20:00'], at(9)), at(20));
});

test('nextFixedTime: sau moc cuoi -> moc dau ngay mai', () => {
  assert.equal(nextFixedTime(['09:00', '20:00'], at(21)), at(9, 0, 10));
});

test('nextFixedTime: qua cuoi thang/nam van dung', () => {
  const now = new Date(2026, 11, 31, 22, 0).getTime();
  assert.equal(nextFixedTime(['08:30'], now), new Date(2027, 0, 1, 8, 30).getTime());
});

const base = { now: at(9), scheduledFor: at(9), snoozeUntil: 0, wordCount: 3, mode: 'at' };

test('decideOnTick: binh thuong -> open', () => {
  assert.equal(decideOnTick(base), 'open');
});

test('decideOnTick: kho rong -> skip', () => {
  assert.equal(decideOnTick({ ...base, wordCount: 0 }), 'skip');
});

test('decideOnTick: dang hoan -> skip; het hoan -> open', () => {
  assert.equal(decideOnTick({ ...base, snoozeUntil: base.now + 1 }), 'skip');
  assert.equal(decideOnTick({ ...base, snoozeUntil: base.now }), 'open');
});

test('decideOnTick: kieu at tre > 60 phut -> skip, tre 59 phut -> open', () => {
  assert.equal(MAX_LATE_MS, 60 * 60_000);
  assert.equal(decideOnTick({ ...base, now: base.scheduledFor + 61 * 60_000 }), 'skip');
  assert.equal(decideOnTick({ ...base, now: base.scheduledFor + 59 * 60_000 }), 'open');
});

test('decideOnTick: kieu every khong xet tre', () => {
  assert.equal(decideOnTick({ ...base, mode: 'every', scheduledFor: 0, now: at(23) }), 'open');
});
