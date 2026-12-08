import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterVocab } from '../src/options/vocab-list-filter.ts';

const E = (w, m, at) => ({ w, m, at, ok: 0, ng: 0 });
const ALL = [E('run', 'chạy', 1), E('Take off', 'cất cánh', 3), E('sky', 'bầu trời', 2)];

test('truy van rong -> tat ca, moi nhat truoc', () => {
  const r = filterVocab(ALL, '', 200);
  assert.deepEqual(r.items.map((e) => e.w), ['Take off', 'sky', 'run']);
  assert.equal(r.total, 3);
});

test('khop theo tu va theo nghia, khong phan biet hoa/thuong, bo khoang trang hai dau', () => {
  assert.deepEqual(filterVocab(ALL, ' TAKE ', 200).items.map((e) => e.w), ['Take off']);
  assert.deepEqual(filterVocab(ALL, 'Bầu', 200).items.map((e) => e.w), ['sky']);
  assert.deepEqual(filterVocab(ALL, 'zzz', 200).items, []);
});

test('cat theo limit nhung total la so khop that', () => {
  const r = filterVocab(ALL, '', 2);
  assert.equal(r.items.length, 2);
  assert.equal(r.total, 3);
});

test('khong sua mang dau vao', () => {
  const copy = ALL.map((e) => e.w);
  filterVocab(ALL, '', 200);
  assert.deepEqual(ALL.map((e) => e.w), copy);
});
