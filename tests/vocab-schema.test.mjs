import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeKey, displayWord, wordCount, shouldAutoSave, toEntry, MAX_AUTO_SAVE_WORDS,
} from '../src/shared/vocab-schema.ts';

test('normalizeKey: trim, lowercase, gop khoang trang, bo dau cau hai dau', () => {
  assert.equal(normalizeKey('  Take   Off. '), 'take off');
  assert.equal(normalizeKey('"Hello!"'), 'hello');
  assert.equal(normalizeKey('(run-up)…'), 'run-up');
  assert.equal(normalizeKey('“quoted”'), 'quoted');
  assert.equal(normalizeKey('line\nbreak\tword'), 'line break word');
});

test('normalizeKey: giu dau nhay giua tu, chuoi toan dau cau -> rong', () => {
  assert.equal(normalizeKey("Don't"), "don't");
  // Dau nhay cong (iOS/Word, trang web) phai trung voi dau nhay thang go tu ban phim.
  assert.equal(normalizeKey('Don’t'), "don't");
  assert.equal(normalizeKey('it‘s'), "it's");
  assert.equal(normalizeKey('...!?'), '');
  assert.equal(normalizeKey('   '), '');
});

test('displayWord: giu hoa/thuong goc, bo dau cau hai dau, gop khoang trang', () => {
  assert.equal(displayWord('  New   York. '), 'New York');
});

test('wordCount: bien 4/5', () => {
  assert.equal(wordCount(''), 0);
  assert.equal(wordCount('a b c d'), 4);
  assert.equal(wordCount('a b c d e'), 5);
});

test('shouldAutoSave: chi en->vi, 1..4 tu', () => {
  assert.equal(MAX_AUTO_SAVE_WORDS, 4);
  assert.equal(shouldAutoSave('take off', 'en', 'vi'), true);
  assert.equal(shouldAutoSave('one two three four', 'en', 'vi'), true);
  assert.equal(shouldAutoSave('one two three four five', 'en', 'vi'), false);
  assert.equal(shouldAutoSave('take off', 'vi', 'en'), false);
  assert.equal(shouldAutoSave('take off', 'en', 'ja'), false);
  assert.equal(shouldAutoSave('...', 'en', 'vi'), false);
});

test('toEntry: loc rac, chap nhan entry hop le', () => {
  const ok = { w: 'take off', m: 'cất cánh', at: 1, ok: 0, ng: 2 };
  assert.deepEqual(toEntry(ok), ok);
  for (const bad of [null, 'x', {}, { w: '', m: 'a', at: 1, ok: 0, ng: 0 },
    { w: 'a', m: 5, at: 1, ok: 0, ng: 0 }, { w: 'a', m: 'b', at: 'x', ok: 0, ng: 0 }]) {
    assert.equal(toEntry(bad), null, JSON.stringify(bad));
  }
});

test('toEntry: ok/ng thieu hoac am -> 0', () => {
  assert.deepEqual(toEntry({ w: 'a', m: 'b', at: 5, ok: -1 }), { w: 'a', m: 'b', at: 5, ok: 0, ng: 0 });
});
