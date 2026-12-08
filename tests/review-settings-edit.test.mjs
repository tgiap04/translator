import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toggleTime, toggleNumber, hourLabel } from '../src/options/review-settings-edit.ts';

test('toggleTime: them giu thu tu, bo trung; bam lai thi bo', () => {
  assert.deepEqual(toggleTime(['20:00'], '09:00', 12), ['09:00', '20:00']);
  assert.deepEqual(toggleTime(['09:00', '20:00'], '09:00', 12), ['20:00']);
});

test('toggleTime: khong bo duoc moc cuoi cung (lich gio co dinh phai co it nhat 1 moc)', () => {
  assert.deepEqual(toggleTime(['09:00'], '09:00', 12), ['09:00']);
});

test('toggleTime: da du max thi khong them nua, nhung van bo duoc', () => {
  const full = Array.from({ length: 12 }, (_, i) => `${String(i).padStart(2, '0')}:00`);
  assert.deepEqual(toggleTime(full, '20:00', 12), full);
  assert.equal(toggleTime(full, '05:00', 12).length, 11);
});

test('toggleTime: gio khong hop le bi bo qua', () => {
  assert.deepEqual(toggleTime(['09:00'], '25:00', 12), ['09:00']);
  assert.deepEqual(toggleTime(['09:00'], '', 12), ['09:00']);
});

test('toggleNumber: them/bo, sap xep, khong bo phan tu cuoi', () => {
  assert.deepEqual(toggleNumber([15, 60], 5), [5, 15, 60]);
  assert.deepEqual(toggleNumber([5, 15], 5), [15]);
  assert.deepEqual(toggleNumber([15], 15), [15]);
});

test('hourLabel', () => {
  assert.equal(hourLabel(0), '00:00');
  assert.equal(hourLabel(9), '09:00');
  assert.equal(hourLabel(23), '23:00');
});
