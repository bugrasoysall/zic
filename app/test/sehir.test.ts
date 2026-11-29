/**
 * Doğum şehirleri ve yurt dışı saat dilimleri (cities.ts, saat-dilimi.ts, birth-girdi.ts).
 * Çalıştır: cd app && npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { birthLine, chartInput, normalizeBirth } from '../src/data/birth-girdi';
import { sehirAra, sehirEtiketi, type CityKey } from '../src/data/cities';

const ofset = (city: CityKey, date: string, time: string) => chartInput({ name: '', date, time, city }).utcOffsetMinutes;

test('yurt dışı: o tarihteki yerel saat ofseti', () => {
  assert.equal(ofset('Koln', '1994-03-14', '06:45'), 60); // kış saati (CET)
  assert.equal(ofset('NewYork', '1980-07-01', '12:00'), -240); // yaz saati (EDT)
  assert.equal(ofset('Berlin', '2021-03-28', '02:30'), 60); // yaz saatine geçişte olmayan saat: önceki ofset, saat ileri kayar
  assert.equal(ofset('Lefkosa', '2017-01-15', '12:00'), 180); // Gazimağusa dilimi 2016–2017 UTC+3
});

test('Türkiye: ofset verilmez, motor Türkiye kuralını uygular', () => {
  assert.equal(ofset('Istanbul', '1994-03-14', '06:45'), undefined);
  assert.equal(ofset('Van', '1980-07-01', '12:00'), undefined);
});

test('eski kayıtlar okunuyor ("Istanbul", "Other", eski site biçimi)', () => {
  const a = normalizeBirth({ name: 'Ada', date: '1994-03-14', time: '06:45', city: 'Istanbul' });
  assert.equal(a?.city, 'Istanbul');
  assert.equal(birthLine(a!), '14 Mart 1994, 06:45, İstanbul');
  const b = normalizeBirth({ name: 'Eski', dateV: '1990-01-01', timeV: '', city: 'Other' });
  assert.equal(b?.city, 'Other');
  assert.equal(b?.timeKnown, false);
  assert.equal(normalizeBirth({ name: 'X', date: '1990-01-01', time: '12:00', city: 'Yokyer' }), null);
});

test('şehir etiketi ve arama', () => {
  assert.equal(sehirEtiketi('Koln'), 'Köln, Almanya');
  assert.equal(sehirEtiketi('Izmir'), 'İzmir');
  assert.equal(birthLine({ name: '', date: '1994-03-14', time: '06:45', city: 'Koln' }), '14 Mart 1994, 06:45, Köln, Almanya');
  const r = sehirAra('almanya');
  assert.equal(r.turkiye.length, 0);
  assert.ok(r.dunya.includes('Koln') && r.dunya.includes('Berlin'));
  assert.deepEqual(sehirAra('34').turkiye, ['Istanbul']);
  assert.ok(sehirAra('igdir').turkiye.includes('Igdir'));
});
