// Dieu phoi man on (khong DOM): thu tu ghi, xoa han, hoan tac, hoan nhac.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createReviewController } from '../src/review/review-controller.ts';

const E = (w) => ({ w, m: w + '-vi', at: 1, ok: 0, ng: 0 });
const Q = (w) => ({ kind: 'type', entry: E(w) });

function deferred() { let resolve, reject; const p = new Promise((r, j) => { resolve = r; reject = j; }); return { p, resolve, reject }; }

function fakeDeps(over = {}) {
  const log = [];
  return {
    log,
    recordResult: async (w, ok) => { log.push(['record', w, ok]); },
    removeWord: async (w) => { log.push(['remove', w]); return { ...E(w), ok: 7 }; },
    restoreEntry: async (e) => { log.push(['restore', e]); },
    snooze: async (min) => { log.push(['snooze', min]); },
    ...over,
  };
}

test('submit chi tinh MOT lan cho moi cau', () => {
  const c = createReviewController([Q('a')], fakeDeps());
  assert.equal(c.submit(true), true);
  assert.equal(c.submit(false), false);
  assert.deepEqual([c.session.correct, c.session.answered], [1, 1]);
});

test('✓ sau khi tra loi: xoa CHO ghi ket qua xong (khong de tu song lai)', async () => {
  const slow = deferred();
  const deps = fakeDeps({ recordResult: async (w, ok) => { await slow.p; deps.log.push(['record', w, ok]); } });
  const c = createReviewController([Q('a'), Q('b')], deps);
  c.submit(true);
  const removed = c.master();
  assert.equal(c.current().entry.w, 'b', 'cau sau len ngay, khong cho storage');
  slow.resolve();
  await removed;
  assert.deepEqual(deps.log.map((x) => x[0]), ['record', 'remove']);
});

test('✓ tra ve entry vua xoa (so lieu moi nhat), hoan tac ghi lai dung entry do', async () => {
  const deps = fakeDeps();
  const c = createReviewController([Q('a')], deps);
  const removed = await c.master();
  assert.equal(removed.ok, 7);
  await c.undo(removed);
  assert.deepEqual(deps.log.at(-1), ['restore', removed]);
});

test('✓ that bai -> promise reject de UI bao loi; hang ghi van chay tiep', async () => {
  const deps = fakeDeps({ removeWord: async () => { throw new Error('quota'); } });
  const c = createReviewController([Q('a'), Q('b')], deps);
  await assert.rejects(c.master());
  c.submit(true);
  await c.flush();
  assert.deepEqual(deps.log, [['record', 'b', true]]);
});

test('hoan nhac cho het hang ghi roi moi dat nhac', async () => {
  const slow = deferred();
  const deps = fakeDeps({ recordResult: async (w, ok) => { await slow.p; deps.log.push(['record', w, ok]); } });
  const c = createReviewController([Q('a')], deps);
  c.submit(false);
  const p = c.snooze(15);
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(deps.log, [], 'chua duoc dat nhac khi ghi chua xong');
  slow.resolve();
  await p;
  assert.deepEqual(deps.log, [['record', 'a', false], ['snooze', 15]]);
});

test('hoan nhac that bai -> reject (UI khong duoc dong cua so)', async () => {
  const c = createReviewController([Q('a')], fakeDeps({ snooze: async () => { throw new Error('x'); } }));
  await assert.rejects(c.snooze(5));
});

test('flush cho ca ghi loi ma khong reject (dong cua so an toan)', async () => {
  const c = createReviewController([Q('a')], fakeDeps({ recordResult: async () => { throw new Error('x'); } }));
  c.submit(true);
  await assert.doesNotReject(c.flush());
});

test('reset: phien moi, trang thai tra loi ve dau', () => {
  const c = createReviewController([Q('a')], fakeDeps());
  c.submit(true);
  c.next();
  assert.equal(c.isDone(), true);
  c.reset([Q('x'), Q('y')]);
  assert.equal(c.isDone(), false);
  assert.equal(c.current().entry.w, 'x');
  assert.equal(c.submit(true), true);
});
