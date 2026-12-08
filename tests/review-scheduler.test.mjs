// review-scheduler tren chrome gia (alarms, storage, windows) — gia o ranh gioi API trinh duyet.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

let local, sync, session, alarms, windows, created, nextWinId;
const area = (getStore) => ({
  get: async (k) => { const s = getStore(); return k === null ? { ...s } : k in s ? { [k]: s[k] } : {}; },
  set: async (o) => { Object.assign(getStore(), structuredClone(o)); },
  remove: async (k) => { delete getStore()[k]; },
});
globalThis.chrome = {
  storage: {
    local: area(() => local), sync: area(() => sync), session: area(() => session),
    onChanged: { addListener() {}, removeListener() {} },
  },
  alarms: {
    create: async (name, info) => { alarms[name] = info; },
    clear: async (name) => { delete alarms[name]; return true; },
    get: async (name) => alarms[name],
  },
  windows: {
    create: null, // dat trong beforeEach
    update: async (id) => { if (!windows.has(id)) throw new Error('No window'); return { id }; },
  },
  runtime: { getURL: (p) => `chrome-extension://x/${p}` },
};

const { applySchedule, ensureSchedule, handleAlarm, TICK_ALARM } = await import('../src/background/review-scheduler.ts');
const { SNOOZE_ALARM } = await import('../src/shared/review-snooze.ts');
const { DEFAULT_REVIEW } = await import('../src/shared/review-settings-schema.ts');

const WORD = { 'w:go': { w: 'go', m: 'đi', at: 1, ok: 0, ng: 0 } };

const createWindow = async (opts) => { const id = nextWinId++; windows.add(id); created.push(opts); return { id }; };

beforeEach(() => {
  globalThis.chrome.windows.create = createWindow;
  local = { ...WORD }; sync = {}; session = {}; alarms = {}; windows = new Set(); created = []; nextWinId = 1;
});

test('applySchedule every: alarm lap lai dung chu ky', async () => {
  await applySchedule({ ...DEFAULT_REVIEW, mode: 'every', every: 30 });
  assert.deepEqual(alarms[TICK_ALARM], { delayInMinutes: 30, periodInMinutes: 30 });
});

test('applySchedule at: alarm mot lan o moc tuong lai', async () => {
  await applySchedule({ ...DEFAULT_REVIEW, mode: 'at', at: ['00:00', '12:00'] });
  assert.ok(alarms[TICK_ALARM].when > Date.now());
  assert.equal(alarms[TICK_ALARM].periodInMinutes, undefined);
});

test('applySchedule tat -> khong con alarm', async () => {
  alarms[TICK_ALARM] = { periodInMinutes: 5 };
  await applySchedule({ ...DEFAULT_REVIEW, on: false });
  assert.equal(TICK_ALARM in alarms, false);
});

test('tick binh thuong -> mo DUNG MOT cua so popup review.html', async () => {
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 1);
  assert.equal(created[0].type, 'popup');
  assert.match(created[0].url, /review\.html$/);
});

test('tick khi cua so dang mo -> focus, KHONG mo them', async () => {
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 1);
});

test('cua so da dong -> lan sau mo moi', async () => {
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  windows.clear();
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 2);
});

test('kho rong -> khong mo', async () => {
  local = {};
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 0);
});

test('dang hoan -> tick bo qua; het hoan (alarm snooze) -> mo va xoa moc hoan', async () => {
  local.rvSnooze = Date.now() + 10 * 60_000;
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 0);
  await handleAlarm({ name: SNOOZE_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 1);
  assert.equal('rvSnooze' in local, false);
});

test('tat nhac -> tick khong mo', async () => {
  sync.rv = { ...DEFAULT_REVIEW, on: false };
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 0);
});

test('kieu at tre qua 60 phut: bo luot nhung VAN dat moc ke tiep', async () => {
  sync.rv = { ...DEFAULT_REVIEW, mode: 'at', at: ['09:00'] };
  await handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() - 2 * 60 * 60_000 });
  assert.equal(created.length, 0);
  assert.ok(alarms[TICK_ALARM].when > Date.now());
});

test('windows.create nem loi (khong con cua so Chrome) -> khong nem ra ngoai', async () => {
  globalThis.chrome.windows.create = async () => { throw new Error('No browser window'); };
  await assert.doesNotReject(handleAlarm({ name: TICK_ALARM, scheduledTime: Date.now() }));
});

test('alarm la -> bo qua', async () => {
  await handleAlarm({ name: 'other', scheduledTime: Date.now() });
  assert.equal(created.length, 0);
});

test('tat nhac: alarm hoan da dat cung KHONG mo cua so', async () => {
  sync.rv = { ...DEFAULT_REVIEW, on: false };
  local.rvSnooze = Date.now() - 1;
  await handleAlarm({ name: SNOOZE_ALARM, scheduledTime: Date.now() });
  assert.equal(created.length, 0);
  assert.equal('rvSnooze' in local, false, 'moc hoan cu phai bi xoa');
});

test('applySchedule tat -> xoa ca alarm hoan lan moc hoan', async () => {
  alarms[SNOOZE_ALARM] = { delayInMinutes: 15 };
  local.rvSnooze = Date.now() + 15 * 60_000;
  await applySchedule({ ...DEFAULT_REVIEW, on: false });
  assert.equal(SNOOZE_ALARM in alarms, false);
  assert.equal('rvSnooze' in local, false);
});

test('ensureSchedule (mo Chrome): alarm dang co thi GIU NGUYEN, khong dat lai', async () => {
  const existing = { scheduledTime: 123, periodInMinutes: 60 };
  alarms[TICK_ALARM] = existing;
  await ensureSchedule();
  assert.equal(alarms[TICK_ALARM], existing);
});

test('ensureSchedule: chua co alarm thi dat theo cai dat', async () => {
  sync.rv = { ...DEFAULT_REVIEW, mode: 'every', every: 20 };
  await ensureSchedule();
  assert.deepEqual(alarms[TICK_ALARM], { delayInMinutes: 20, periodInMinutes: 20 });
});
