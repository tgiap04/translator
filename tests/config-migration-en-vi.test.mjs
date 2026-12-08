// Khoa di tru: cau hinh cu (nhieu cap tuy y) -> chi con dung 2 chieu vi<->en.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/shared/config-schema.ts';

const cfg = (pairs) => ({ v: 1, max: 2000, pairs });

test('cap tuy chinh (en->ja, ja->vi) bi bo, chi con 2 chieu vi/en theo dung slot', () => {
  const out = normalizeConfig(cfg([
    { id: 'abc123', s: 'en', t: 'ja', k: 'Ctrl+Shift+KeyJ' },
    { id: 'vi2en0', s: 'vi', t: 'en', k: null, c: 1 },
    { id: 'en2vi0', s: 'en', t: 'vi', k: null, c: 2 },
    { id: 'def456', s: 'ja', t: 'vi', k: 'Ctrl+Shift+KeyK' },
  ]));
  assert.deepEqual(out.pairs, DEFAULT_CONFIG.pairs);
});

test('giu phim rieng k cua tung chieu', () => {
  const out = normalizeConfig(cfg([
    { id: 'vi2en0', s: 'vi', t: 'en', k: 'Ctrl+Shift+KeyE', c: 1 },
    { id: 'en2vi0', s: 'en', t: 'vi', k: 'Alt+Shift+KeyV', c: 2 },
  ]));
  assert.equal(out.pairs[0].k, 'Ctrl+Shift+KeyE');
  assert.equal(out.pairs[1].k, 'Alt+Shift+KeyV');
});

test('cap dong cung chieu (khong co c, id la) van duoc nhan, dung id/c chuan', () => {
  const out = normalizeConfig(cfg([{ id: 'zzz999', s: 'en', t: 'vi', k: 'Ctrl+Shift+KeyQ' }]));
  assert.deepEqual(out.pairs[1], { id: 'en2vi0', s: 'en', t: 'vi', k: 'Ctrl+Shift+KeyQ', c: 2 });
});

test('thieu mot chieu -> bu tu mac dinh, k = null', () => {
  const out = normalizeConfig(cfg([{ id: 'vi2en0', s: 'vi', t: 'en', k: 'Ctrl+Shift+KeyE', c: 1 }]));
  assert.equal(out.pairs.length, 2);
  assert.deepEqual(out.pairs[1], { id: 'en2vi0', s: 'en', t: 'vi', k: null, c: 2 });
});

test('hai cap cung chieu (du lieu ban) -> giu cap dau tien', () => {
  const out = normalizeConfig(cfg([
    { id: 'a', s: 'vi', t: 'en', k: 'Ctrl+Shift+KeyA' },
    { id: 'b', s: 'vi', t: 'en', k: 'Ctrl+Shift+KeyB', c: 1 },
  ]));
  assert.equal(out.pairs[0].k, 'Ctrl+Shift+KeyA');
});

test('thu tu luon la vi->en (slot 1) roi en->vi (slot 2)', () => {
  const out = normalizeConfig(cfg([
    { id: 'en2vi0', s: 'en', t: 'vi', k: null, c: 2 },
    { id: 'vi2en0', s: 'vi', t: 'en', k: null, c: 1 },
  ]));
  assert.deepEqual(out.pairs.map((p) => [p.s, p.t, p.c]), [['vi', 'en', 1], ['en', 'vi', 2]]);
});

test('k sai kieu -> bi bo qua, dung cap hop le ke tiep hoac k = null', () => {
  const out = normalizeConfig(cfg([{ id: 'x', s: 'vi', t: 'en', k: { rac: true } }]));
  assert.equal(out.pairs[0].k, null);
});

test('dau vao rac -> bang dung DEFAULT_CONFIG', () => {
  for (const raw of [null, undefined, 'rac', 42, { pairs: 'x' }, { pairs: [null, 1, 'a'] }]) {
    assert.deepEqual(normalizeConfig(raw), DEFAULT_CONFIG, `raw = ${JSON.stringify(raw)}`);
  }
});

test('ket qua khong dung chung tham chieu voi DEFAULT_CONFIG', () => {
  const out = normalizeConfig(null);
  out.pairs[0].k = 'Ctrl+Shift+KeyZ';
  assert.equal(DEFAULT_CONFIG.pairs[0].k, null);
});

test('cap mac dinh k=null dung truoc, cap trung chieu co phim rieng dung sau -> GIU phim rieng', () => {
  // Truoc 854ef8d, muon co phim rieng phai them cap trung chieu; cap mac dinh (k=null) luon o dau.
  const out = normalizeConfig(cfg([
    { id: 'vi2en0', s: 'vi', t: 'en', k: null, c: 1 },
    { id: 'en2vi0', s: 'en', t: 'vi', k: null, c: 2 },
    { id: 'old123', s: 'en', t: 'vi', k: 'Ctrl+Shift+KeyE' },
  ]));
  assert.equal(out.pairs[1].k, 'Ctrl+Shift+KeyE');
});
