/**
 * Kullanıcı adı kuralları (data/kullanici-adi.ts) ve kayıtta korunması (normalizeBirth).
 * Çalıştır: cd app && npm test
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBirth } from '../src/data/birth-girdi';
import { kullaniciAdiHatasi, kullaniciAdiOner, kullaniciAdiYaz } from '../src/data/kullanici-adi';

test('addan öneri ve yazarken temizleme', () => {
  assert.equal(kullaniciAdiOner('Deniz Kaya'), 'deniz.kaya');
  assert.equal(kullaniciAdiOner('Işıl Öztürk'), 'isil.ozturk');
  assert.equal(kullaniciAdiOner('Al'), '');
  assert.equal(kullaniciAdiYaz('@Buğra  Soysal!'), 'bugra.soysal');
  assert.equal(kullaniciAdiYaz('a'.repeat(30)).length, 20);
});

test('biçim denetimi', () => {
  assert.equal(kullaniciAdiHatasi('deniz.k'), null);
  assert.ok(kullaniciAdiHatasi(''));
  assert.ok(kullaniciAdiHatasi('ab'));
  assert.ok(kullaniciAdiHatasi('.deniz'));
  assert.ok(kullaniciAdiHatasi('zic'));
});

test('kayıtta kullanıcı adı korunur, eski kayıtlar bozulmaz', () => {
  const b = normalizeBirth({ name: 'Deniz', kullaniciAdi: 'deniz.k', date: '1994-03-14', time: '06:45', city: 'Istanbul' });
  assert.equal(b?.kullaniciAdi, 'deniz.k');
  const eski = normalizeBirth({ name: 'Deniz', date: '1994-03-14', time: '06:45', city: 'Istanbul' });
  assert.equal(eski && 'kullaniciAdi' in eski, false);
});
