/**
 * Doğum saati/tarihi seçici testi.
 * Hata: 00:50 seçilince 01:50 görünüyordu (seçici yerel saatle 2000 tarihli Date kuruyordu;
 * Türkiye 2000'de UTC+2, bugün UTC+3 — telefonun saat çarkı ile JS motoru farklı ofset uyguluyordu).
 * Kural: seçici ile uygulama arasındaki değer HİÇBİR saat diliminden etkilenmemeli.
 * Çalıştır: cd app && npm test
 */
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const ZONES = ['Europe/Istanbul', 'America/New_York', 'Asia/Kolkata', 'Pacific/Chatham'];
const run = (tz: string) =>
  JSON.parse(execFileSync(process.execPath, [new URL('./time-probe.ts', import.meta.url).pathname], { env: { ...process.env, TZ: tz } }).toString());
const results = Object.fromEntries(ZONES.map((z) => [z, run(z)]));
const base = results[ZONES[0]];

test('saat gidiş-dönüş: girilen saat aynen geri gelir (00:05, 00:50, 23:50 dahil, her 5 dk)', () => {
  for (const z of ZONES) assert.deepEqual(results[z].newRound, base.times, z);
  for (const t of ['00:05', '00:50', '23:50']) assert.ok(base.times.includes(t));
});

test('saat: seçiciye giden değer saat diliminden bağımsız', () => {
  for (const z of ZONES) assert.deepEqual(results[z].newTs, base.newTs, z);
});

test('tarih gidiş-dönüş ve saat diliminden bağımsızlık (2016 öncesi yaz/kış tarihleri)', () => {
  for (const z of ZONES) {
    assert.deepEqual(results[z].dateRound, base.dates, z);
    assert.deepEqual(results[z].dateTs, base.dateTs, z);
  }
});

test('eski yöntem saat dilimine bağlıydı (hatanın kanıtı)', () => {
  assert.notDeepEqual(results['America/New_York'].oldTs, base.oldTs);
});
