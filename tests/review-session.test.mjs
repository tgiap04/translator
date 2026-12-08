import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSession, current, answer, next, dropCurrent, isDone } from '../src/review/review-session.ts';

const Q = (w) => ({ kind: 'type', entry: { w, m: w + '-vi', at: 1, ok: 0, ng: 0 } });

test('di het cac cau, dem dung/da tra loi', () => {
  let s = createSession([Q('a'), Q('b')]);
  assert.equal(current(s).entry.w, 'a');
  s = next(answer(s, true));
  assert.equal(current(s).entry.w, 'b');
  s = next(answer(s, false));
  assert.equal(isDone(s), true);
  assert.equal(current(s), null);
  assert.deepEqual([s.correct, s.answered, s.questions.length], [1, 2, 2]);
});

test('✓ bo cau hien tai, giam tong, cau sau len thay', () => {
  let s = createSession([Q('a'), Q('b'), Q('c')]);
  s = dropCurrent(s);
  assert.equal(s.questions.length, 2);
  assert.equal(current(s).entry.w, 'b');
  assert.equal(s.answered, 0);
});

test('✓ sau khi da tra loi: giu diem da tinh', () => {
  let s = createSession([Q('a'), Q('b')]);
  s = dropCurrent(answer(s, true));
  assert.deepEqual([s.correct, s.answered], [1, 1]);
  assert.equal(current(s).entry.w, 'b');
});

test('✓ cau cuoi -> xong', () => {
  let s = createSession([Q('a')]);
  s = dropCurrent(s);
  assert.equal(isDone(s), true);
});

test('phien rong -> xong ngay', () => {
  assert.equal(isDone(createSession([])), true);
});

test('ham thuan: khong sua state cu', () => {
  const s0 = createSession([Q('a'), Q('b')]);
  next(answer(s0, true));
  dropCurrent(s0);
  assert.deepEqual([s0.index, s0.correct, s0.questions.length], [0, 0, 2]);
});
