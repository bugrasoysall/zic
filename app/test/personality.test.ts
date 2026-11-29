/**
 * Kişilik katmanları: content/kisilik.tr.json ile eşleme.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { personalitySections, type PersonalityLibrary } from '../src/data/personality';

const req = createRequire(import.meta.url);
const LIB = req('../../content/kisilik.tr.json') as PersonalityLibrary;
const SIGNS = Object.values(LIB.burclar);

// Testte yalnızca katmanların okuduğu alanları içeren sahte harita
const chartFor = (sun: string, moon = 'Ay-yok', asc = 'Asc-yok', timeKnown = true) =>
  ({
    bodies: Object.fromEntries(['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'].map((k) => [k, { sign: k === 'sun' ? sun : k === 'moon' ? moon : 'yok' }])),
    angles: { asc: { sign: asc } },
    timeKnown,
  }) as never;

test('Güneş, Ay, Yükselen: 12 burcun her biri kendi metnini birebir getiriyor (0.2.0)', () => {
  for (const katman of ['ay', 'yukselen']) {
    for (const [key, name] of Object.entries(LIB.burclar)) {
      const s = personalitySections(LIB, chartFor('Koç', name, name));
      const l = s.find((x) => x.katman === katman);
      assert.ok(l && l.kind === 'text', `${katman}.${key}`);
      assert.deepEqual(l.text, LIB.metinler[`${katman}.${key}`]);
    }
  }
  for (const [key, name] of Object.entries(LIB.burclar)) {
    const s = personalitySections(LIB, chartFor(name));
    const sun = s.find((x) => x.katman === 'gunes');
    assert.ok(sun && sun.kind === 'text', name);
    assert.deepEqual(sun.text, LIB.metinler[`gunes.${key}`]);
    assert.equal(sun.ad, 'Güneş');
    assert.equal(sun.soru, LIB.katmanlar.gunes.soru);
  }
  assert.equal(SIGNS.length, 12);
});

test('metni olmayan katmanlar gizleniyor, hata yok', () => {
  const s = personalitySections(LIB, chartFor('Koç', 'Boğa', 'İkizler'));
  for (const x of s) assert.ok(Object.keys(LIB.metinler).some((k) => k.startsWith(`${x.katman}.`)));
});

test('sıra "sira" alanına göre', () => {
  const lib: PersonalityLibrary = {
    ...LIB,
    metinler: { ...LIB.metinler, 'ay.boga': LIB.metinler['gunes.boga'], 'yukselen.ikizler': LIB.metinler['gunes.ikizler'] },
  };
  const order = personalitySections(lib, chartFor('Koç', 'Boğa', 'İkizler')).map((x) => x.katman);
  assert.deepEqual(order, ['gunes', 'ay', 'yukselen']);
});

test('doğum saati yoksa Yükselen yerine "saat gerekiyor" satırı', () => {
  const lib: PersonalityLibrary = { ...LIB, metinler: { ...LIB.metinler, 'yukselen.ikizler': LIB.metinler['gunes.ikizler'] } };
  const s = personalitySections(lib, chartFor('Koç', 'Ay-yok', 'İkizler', false));
  const y = s.find((x) => x.katman === 'yukselen');
  assert.equal(y?.kind, 'needsTime');
  // Kütüphanede Yükselen metni hiç yoksa satır da çıkmaz
  const noAsc: PersonalityLibrary = { ...LIB, metinler: Object.fromEntries(Object.entries(LIB.metinler).filter(([k]) => !k.startsWith('yukselen.'))) };
  assert.equal(personalitySections(noAsc, chartFor('Koç', 'Ay-yok', 'İkizler', false)).some((x) => x.katman === 'yukselen'), false);
});

test('1.0.0: 8 katman × 12 burç birebir, doğru sırada ve öbekte', () => {
  const katmanlar = ['gunes', 'ay', 'yukselen', 'merkur', 'venus', 'mars', 'jupiter', 'saturn'];
  const keyOf = { sun: 'gunes', moon: 'ay', mercury: 'merkur', venus: 'venus', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn' } as const;
  for (const [key, name] of Object.entries(LIB.burclar)) {
    // Her gezegen aynı burçta olan sahte harita
    const chart = {
      bodies: Object.fromEntries(Object.keys(keyOf).map((k) => [k, { sign: name }])),
      angles: { asc: { sign: name } },
      timeKnown: true,
    } as never;
    const s = personalitySections(LIB, chart);
    assert.deepEqual(s.map((x) => x.katman), katmanlar, name);
    for (const x of s) {
      assert.equal(x.kind, 'text');
      if (x.kind === 'text') assert.deepEqual(x.text, LIB.metinler[`${x.katman}.${key}`]);
    }
    assert.deepEqual(s.map((x) => x.tier), ['ana', 'ana', 'ana', 'kisisel', 'kisisel', 'kisisel', 'sosyal', 'sosyal']);
  }
  assert.equal(Object.keys(LIB.metinler).length, 96);
});
