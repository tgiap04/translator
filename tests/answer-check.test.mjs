import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isTypedCorrect } from '../src/review/answer-check.ts';

test('dung: hoa/thuong, khoang trang thua, dau cau hai dau', () => {
  assert.equal(isTypedCorrect('Take Off', 'take off'), true);
  assert.equal(isTypedCorrect('  take   off. ', 'Take off'), true);
  assert.equal(isTypedCorrect("don't", "Don't"), true);
});

test('sai: sai chinh ta, thieu tu, rong', () => {
  assert.equal(isTypedCorrect('tak off', 'take off'), false);
  assert.equal(isTypedCorrect('take', 'take off'), false);
  assert.equal(isTypedCorrect('', 'take off'), false);
  assert.equal(isTypedCorrect('...', '...'), false);
});
