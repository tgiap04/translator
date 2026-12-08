// vocab-saver: quyet dinh tu luu / ★, tren storage gia trong bo nho.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

let data;
let failNext = false;
const guard = () => { if (failNext) { failNext = false; throw new Error('quota'); } };
globalThis.chrome = { storage: { local: {
  get: async (k) => { guard(); return k === null ? { ...data } : k in data ? { [k]: data[k] } : {}; },
  set: async (o) => { guard(); Object.assign(data, structuredClone(o)); },
  remove: async (k) => { guard(); delete data[k]; },
} } };

const { createVocabSaver } = await import('../src/content/vocab-saver.ts');
const flush = () => new Promise((r) => setTimeout(r, 0));

function fakeTooltip() {
  const calls = [];
  return { calls, setSaved: (s, m) => calls.push([s, m.source, m.target, m.sourceText]) };
}

beforeEach(() => { data = {}; failNext = false; });

test('en->vi cum ngan: tu luu va bao ★ saved', async () => {
  const t = fakeTooltip();
  createVocabSaver(t).afterTranslate('take off', 'cất cánh', 'en', 'vi');
  await flush();
  assert.equal(data['w:take off'].m, 'cất cánh');
  assert.deepEqual(t.calls, [['saved', 'en', 'vi', 'take off']]);
});

test('en->vi cau dai: KHONG tu luu, ★ unsaved', async () => {
  const t = fakeTooltip();
  createVocabSaver(t).afterTranslate('this is a long sentence', 'x', 'en', 'vi');
  await flush();
  assert.deepEqual(Object.keys(data), []);
  assert.deepEqual(t.calls.map((c) => c[0]), ['unsaved']);
});

test('cau dai da luu tay tu truoc -> ★ saved', async () => {
  data['w:this is a long sentence'] = { w: 'this is a long sentence', m: 'x', at: 1, ok: 0, ng: 0 };
  const t = fakeTooltip();
  createVocabSaver(t).afterTranslate('this is a long sentence', 'x', 'en', 'vi');
  await flush();
  assert.deepEqual(t.calls.map((c) => c[0]), ['saved']);
});

test('vi->en: khong dung toi kho, khong dung toi ★', async () => {
  const t = fakeTooltip();
  createVocabSaver(t).afterTranslate('xin chào', 'hello', 'vi', 'en');
  await flush();
  assert.deepEqual(Object.keys(data), []);
  assert.deepEqual(t.calls, []);
});

test('toggle: chua luu -> luu; da luu -> xoa', async () => {
  const t = fakeTooltip();
  const s = createVocabSaver(t);
  s.toggle('a long phrase to keep here', 'nghĩa', false);
  await flush();
  assert.ok(data['w:a long phrase to keep here']);
  s.toggle('a long phrase to keep here', 'nghĩa', true);
  await flush();
  assert.equal('w:a long phrase to keep here' in data, false);
  assert.deepEqual(t.calls.map((c) => c[0]), ['saved', 'unsaved']);
});

test('storage loi khi tu luu -> ★ ve chua luu (cho bam lai), khong nem ra ngoai', async () => {
  const t = fakeTooltip();
  failNext = true;
  createVocabSaver(t).afterTranslate('run', 'chạy', 'en', 'vi');
  await flush();
  assert.deepEqual(t.calls.map((c) => c[0]), ['unsaved']);
});

test('tab an danh: khong tu luu, khong hien ★, toggle khong ghi', async () => {
  const t = fakeTooltip();
  const s = createVocabSaver(t, { incognito: true });
  s.afterTranslate('take off', 'cất cánh', 'en', 'vi');
  s.toggle('take off', 'cất cánh', false);
  await flush();
  assert.deepEqual(Object.keys(data), []);
  assert.deepEqual(t.calls.map((c) => c[0]), ['hidden', 'hidden']);
});

test('ban dich trung y nguyen ban goc (text khong phai tieng Anh) -> khong tu luu', async () => {
  const t = fakeTooltip();
  createVocabSaver(t).afterTranslate('xin chào', 'Xin chào', 'en', 'vi');
  await flush();
  assert.deepEqual(Object.keys(data), []);
  assert.deepEqual(t.calls.map((c) => c[0]), ['unsaved']);
});

test('storage loi khi toggle -> giu nguyen trang thai cu', async () => {
  const t = fakeTooltip();
  failNext = true;
  createVocabSaver(t).toggle('run', 'chạy', true);
  await flush();
  assert.deepEqual(t.calls.map((c) => c[0]), ['saved']);
});
