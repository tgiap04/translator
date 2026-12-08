import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeReview, DEFAULT_REVIEW, parseTimes } from '../src/shared/review-settings-schema.ts';

test('rac -> mac dinh', () => {
  for (const raw of [null, undefined, 'x', 3, []]) assert.deepEqual(normalizeReview(raw), DEFAULT_REVIEW);
});

test('mac dinh hop ly', () => {
  assert.deepEqual(DEFAULT_REVIEW, {
    on: true, mode: 'every', every: 60, at: ['09:00', '20:00'], n: 10, snooze: [5, 15, 30, 60],
  });
});

test('every kep 5..1440, lam tron', () => {
  assert.equal(normalizeReview({ every: 4 }).every, 5);
  assert.equal(normalizeReview({ every: 5 }).every, 5);
  assert.equal(normalizeReview({ every: 1440 }).every, 1440);
  assert.equal(normalizeReview({ every: 1441 }).every, 1440);
  assert.equal(normalizeReview({ every: 'x' }).every, 60);
  assert.equal(normalizeReview({ every: 12.6 }).every, 13);
});

test('n kep 1..50', () => {
  assert.equal(normalizeReview({ n: 0 }).n, 1);
  assert.equal(normalizeReview({ n: 51 }).n, 50);
  assert.equal(normalizeReview({ n: 7 }).n, 7);
});

test('mode la -> every; on phai la boolean', () => {
  assert.equal(normalizeReview({ mode: 'weird' }).mode, 'every');
  assert.equal(normalizeReview({ mode: 'at' }).mode, 'at');
  assert.equal(normalizeReview({ on: false }).on, false);
  assert.equal(normalizeReview({ on: 'no' }).on, true);
});

test('at: loc gio sai, chuan hoa HH:MM, sap xep, bo trung, toi da 12', () => {
  assert.deepEqual(normalizeReview({ at: ['20:00', '9:05', '25:00', '09:60', 'x', '20:00', 7] }).at,
    ['09:05', '20:00']);
  assert.deepEqual(normalizeReview({ at: [] }).at, DEFAULT_REVIEW.at);
  assert.deepEqual(normalizeReview({ at: ['bad'] }).at, DEFAULT_REVIEW.at);
  const many = Array.from({ length: 20 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
  assert.equal(normalizeReview({ at: many }).at.length, 12);
});

test('snooze: so phut nguyen 1..1440, sap xep, bo trung; rong -> mac dinh', () => {
  assert.deepEqual(normalizeReview({ snooze: [30, 5, 0, 5, 2000, 'x'] }).snooze, [5, 30]);
  assert.deepEqual(normalizeReview({ snooze: [] }).snooze, DEFAULT_REVIEW.snooze);
});

test('parseTimes: chuoi nguoi dung go "9:00, 14:30 20:00"', () => {
  assert.deepEqual(parseTimes('9:00, 14:30 20:00'), ['09:00', '14:30', '20:00']);
  assert.deepEqual(parseTimes(''), []);
});

test('ket qua khong dung chung mang voi DEFAULT_REVIEW', () => {
  const out = normalizeReview(null);
  out.at.push('23:00');
  assert.equal(DEFAULT_REVIEW.at.length, 2);
});

test('numberField: o trong / khong phai so -> giu gia tri cu (khong thanh 0 roi bi kep ve min)', async () => {
  const { numberField } = await import('../src/shared/review-settings-schema.ts');
  assert.equal(numberField('', 60), 60);
  assert.equal(numberField('   ', 60), 60);
  assert.equal(numberField('abc', 60), 60);
  assert.equal(numberField('30', 60), 30);
  assert.equal(numberField('0', 60), 0, 'so 0 that la y nguoi dung — de normalizeReview kep');
});
