import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickWeighted, buildQuiz, weightOf } from '../src/review/quiz-builder.ts';

/** RNG co dinh (mulberry32) — test lap lai duoc. */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const E = (w, m, ok = 0, ng = 0) => ({ w, m, at: 1, ok, ng });
const SIX = [E('go', 'đi'), E('run', 'chạy'), E('eat', 'ăn'), E('sleep', 'ngủ'), E('read', 'đọc'), E('sky', 'bầu trời')];

test('weightOf: sai nhieu nang hon, dung nhieu nhe hon, toi thieu > 0', () => {
  assert.equal(weightOf(E('a', 'b')), 1);
  assert.ok(weightOf(E('a', 'b', 0, 3)) > weightOf(E('a', 'b', 0, 1)));
  assert.ok(weightOf(E('a', 'b', 5, 1)) < weightOf(E('a', 'b', 0, 1)));
  assert.ok(weightOf(E('a', 'b', 100, 0)) > 0);
});

test('pickWeighted: khong trung, dung so luong', () => {
  const out = pickWeighted(SIX, 4, seeded(1));
  assert.equal(out.length, 4);
  assert.equal(new Set(out.map((e) => e.w)).size, 4);
});

test('pickWeighted: n > so tu -> tra het; kho rong -> []', () => {
  assert.equal(pickWeighted(SIX, 50, seeded(2)).length, 6);
  assert.deepEqual(pickWeighted([], 5, seeded(3)), []);
  assert.deepEqual(pickWeighted(SIX, 0, seeded(3)), []);
});

test('pickWeighted: tu sai nhieu duoc chon nhieu hon ro ret', () => {
  const pool = [E('hard', 'khó', 0, 6), ...SIX];
  const rng = seeded(42);
  let hard = 0;
  for (let i = 0; i < 1000; i++) if (pickWeighted(pool, 1, rng)[0].w === 'hard') hard++;
  // trong so 13 / tong 19 ~ 68%; ngau nhien deu chi ~14%
  assert.ok(hard > 550, `hard = ${hard}`);
});

test('buildQuiz: < 4 nghia khac nhau -> toan cau go', () => {
  const few = [E('a', 'x'), E('b', 'y'), E('c', 'z'), E('d', 'X ')];
  const q = buildQuiz(few, 4, seeded(5));
  assert.equal(q.length, 4);
  assert.ok(q.every((x) => x.kind === 'type'));
});

test('buildQuiz: du nghia -> co ca hai kieu qua nhieu lan', () => {
  const kinds = new Set();
  const rng = seeded(7);
  for (let i = 0; i < 20; i++) for (const q of buildQuiz(SIX, 6, rng)) kinds.add(q.kind);
  assert.deepEqual([...kinds].sort(), ['choice', 'type']);
});

test('buildQuiz: cau chon co dung 4 lua chon khac nhau, dung 1 dap an tai answer', () => {
  const rng = seeded(9);
  let checked = 0;
  for (let i = 0; i < 20; i++) {
    for (const q of buildQuiz(SIX, 6, rng)) {
      if (q.kind !== 'choice') continue;
      checked++;
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options.map((o) => o.toLowerCase())).size, 4);
      assert.equal(q.options[q.answer], q.entry.m);
      assert.equal(q.options.filter((o) => o === q.entry.m).length, 1);
    }
  }
  assert.ok(checked > 0);
});

test('buildQuiz: nghia trung giua hai tu khong thanh nhieu cho nhau', () => {
  const pool = [E('big', 'to'), E('large', 'to'), E('a', 'p'), E('b', 'q'), E('c', 'r')];
  const rng = seeded(11);
  for (let i = 0; i < 50; i++) {
    for (const q of buildQuiz(pool, 5, rng)) {
      if (q.kind !== 'choice') continue;
      const dup = q.options.filter((o) => o.trim().toLowerCase() === q.entry.m.trim().toLowerCase());
      assert.equal(dup.length, 1, JSON.stringify(q));
    }
  }
});
