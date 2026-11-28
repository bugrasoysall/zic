/**
 * Döngü illüstrasyon sistemi testleri.
 * - src/illustration/layers.ts, assets/illustrasyon/expo/*.svg ile aynı mı (npm run illustrasyon unutulmasın)
 * - 126 × 3 sahnede kimlikler benzersiz, her clipPath başvurusu kendi sahnesindeki bir kimliğe gidiyor
 * - Aynı ekranda iki sahne: kimlik çakışması yok
 * - Katman sırası BENİOKU'daki gibi
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { build } from '../scripts/build-illustrasyon.mjs';
import { sceneXml } from '../src/illustration/scene';
import { yerlesim } from '../../assets/illustrasyon/expo/yerlesim';

const req = createRequire(import.meta.url);
const SAHNELER = req('../../assets/illustrasyon/expo/sahneler.json').sahneler as Record<string, { x: number; y: number; yaricap: number }>;
const FAZLAR = ['yaklasiyor', 'zirvede', 'cozuluyor'] as const;
const ids = (xml: string) => [...xml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
const refs = (xml: string) => [...xml.matchAll(/url\(#([^)]+)\)/g)].map((m) => m[1]);

test('layers.ts, assets klasörüyle güncel', () => {
  assert.equal(fs.readFileSync(new URL('../src/illustration/layers.ts', import.meta.url), 'utf8'), build());
});

test('126 sahne: yerlesim() = sahneler.json', () => {
  assert.equal(Object.keys(SAHNELER).length, 126);
  for (const [k, v] of Object.entries(SAHNELER)) {
    const [g, grup, n] = k.split('.');
    assert.deepEqual(yerlesim(g as never, n as never, grup as never), v, k);
  }
});

test('her sahnede kimlikler benzersiz, başvurular çözülüyor', () => {
  for (const k of Object.keys(SAHNELER)) {
    const [g, grup, n] = k.split('.');
    for (const f of FAZLAR) {
      const xml = sceneXml(g as never, n as never, grup as never, f, 's1');
      const all = ids(xml);
      assert.equal(new Set(all).size, all.length, `${k} ${f}: tekrar eden kimlik`);
      for (const r of refs(xml)) assert.ok(all.includes(r), `${k} ${f}: url(#${r}) bulunamadı`);
    }
  }
});

test('aynı ekranda iki sahne: kimlik çakışması yok', () => {
  const a = sceneXml('mars', 'mars', 'kavusum', 'zirvede', 'a');
  const b = sceneXml('saturn', 'ay', 'zorlayici', 'yaklasiyor', 'b');
  const shared = ids(a).filter((x) => ids(b).includes(x));
  assert.deepEqual(shared, []);
});

test('katman sırası: faz, gezegen, manzara(arka), tepe-arka, manzara(orta), tepe-on, manzara(on)', () => {
  const pos = (xml: string, s: string) => xml.indexOf(s);
  const ay = sceneXml('saturn', 'ay', 'zorlayici', 'zirvede', 'x'); // ay = arka
  assert.ok(pos(ay, 'id="gece') < pos(ay, 'id="saturn') && pos(ay, 'id="saturn') < pos(ay, 'id="ay') && pos(ay, 'id="ay') < pos(ay, 'id="tepe-arka') && pos(ay, 'id="tepe-arka') < pos(ay, 'id="tepe-on'));
  const yuk = sceneXml('jupiter', 'yukselen', 'kavusum', 'yaklasiyor', 'x'); // yukselen = orta
  assert.ok(pos(yuk, 'id="safak') < pos(yuk, 'id="jupiter') && pos(yuk, 'id="tepe-arka') < pos(yuk, 'id="yukselen') && pos(yuk, 'id="yukselen') < pos(yuk, 'id="tepe-on'));
  const ven = sceneXml('mars', 'venus', 'zorlayici', 'cozuluyor', 'x'); // venus = on
  assert.ok(pos(ven, 'id="alacakaranlik') < pos(ven, 'id="mars') && pos(ven, 'id="tepe-on') < pos(ven, 'id="venus'));
});
