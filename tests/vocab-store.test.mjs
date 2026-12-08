// vocab-store tren mot chrome.storage.local gia trong bo nho (gia o ranh gioi storage).
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

let data;
globalThis.chrome = {
  storage: {
    local: {
      get: async (k) => (k === null ? { ...data } : k in data ? { [k]: data[k] } : {}),
      set: async (o) => { Object.assign(data, structuredClone(o)); },
      remove: async (k) => { delete data[k]; },
    },
    onChanged: { addListener() {}, removeListener() {} },
  },
};

const store = await import('../src/shared/vocab-store.ts');

beforeEach(() => { data = { cfg: { v: 1 }, rv: { on: true } }; });

test('luu moi: khoa chuan hoa, w dang hien thi, ok/ng = 0', async () => {
  assert.equal(await store.saveWord('  Take Off. ', 'cất cánh'), true);
  const e = data['w:take off'];
  assert.equal(e.w, 'Take Off');
  assert.equal(e.m, 'cất cánh');
  assert.deepEqual([e.ok, e.ng], [0, 0]);
  assert.equal(typeof e.at, 'number');
});

test('luu trung: cap nhat nghia, GIU at/ok/ng', async () => {
  data['w:run'] = { w: 'run', m: 'chạy', at: 123, ok: 3, ng: 2 };
  await store.saveWord('RUN', 'điều hành');
  assert.deepEqual(data['w:run'], { w: 'run', m: 'điều hành', at: 123, ok: 3, ng: 2 });
});

test('khong luu tu rong hoac nghia rong', async () => {
  assert.equal(await store.saveWord('...', 'x'), false);
  assert.equal(await store.saveWord('word', '   '), false);
  assert.deepEqual(Object.keys(data).filter((k) => k.startsWith('w:')), []);
});

test('listWords chi lay khoa w:, bo rac', async () => {
  data['w:a'] = { w: 'a', m: 'x', at: 1, ok: 0, ng: 0 };
  data['w:bad'] = 'rac';
  data.notVocab = { w: 'x', m: 'y', at: 1, ok: 0, ng: 0 }; // dung hinh dang nhung sai tien to
  const list = await store.listWords();
  assert.deepEqual(list.map((e) => e.w), ['a']);
});

test('removeWord xoa; hasWord phan anh dung', async () => {
  await store.saveWord('apple', 'táo');
  assert.equal(await store.hasWord('Apple!'), true);
  await store.removeWord('APPLE');
  assert.equal(await store.hasWord('apple'), false);
  assert.equal(data.cfg.v, 1, 'khong dung toi khoa khac');
});

test('recordResult cong dung/sai; tu da xoa KHONG bi tao lai', async () => {
  data['w:go'] = { w: 'go', m: 'đi', at: 1, ok: 0, ng: 0 };
  await store.recordResult('go', true);
  await store.recordResult('go', false);
  await store.recordResult('go', false);
  assert.deepEqual([data['w:go'].ok, data['w:go'].ng], [1, 2]);
  await store.removeWord('go');
  await store.recordResult('go', true);
  assert.equal('w:go' in data, false);
});

test('removeWord tra ve entry vua xoa (so lieu moi nhat), null neu khong co', async () => {
  data['w:sun'] = { w: 'Sun', m: 'mặt trời', at: 5, ok: 2, ng: 7 };
  assert.deepEqual(await store.removeWord('sun'), { w: 'Sun', m: 'mặt trời', at: 5, ok: 2, ng: 7 });
  assert.equal(await store.removeWord('sun'), null);
});

test('restoreEntry tra lai nguyen ven sau khi xoa', async () => {
  const e = { w: 'Sky', m: 'bầu trời', at: 99, ok: 4, ng: 1 };
  data['w:sky'] = e;
  await store.removeWord('sky');
  await store.restoreEntry(e);
  assert.deepEqual(data['w:sky'], e);
});

test('recordResult chay xen removeWord (2 cua so) -> tu da xoa KHONG song lai', async () => {
  data['w:race'] = { w: 'race', m: 'đua', at: 1, ok: 0, ng: 0 };
  // Khong await: recordResult doc xong, removeWord chen vao giua, roi recordResult moi ghi.
  await Promise.all([store.removeWord('race'), store.recordResult('race', true)]);
  assert.equal('w:race' in data, false);
});

test('saveWord chay xen recordResult -> khong mat luot dem', async () => {
  data['w:race'] = { w: 'race', m: 'đua', at: 1, ok: 0, ng: 0 };
  await Promise.all([store.recordResult('race', true), store.saveWord('race', 'cuộc đua')]);
  assert.deepEqual([data['w:race'].m, data['w:race'].ok], ['cuộc đua', 1]);
});
