// Zodia motoru doğrulama testi (çevrimdışı). Kullanım: node engine/test/verify.js
const E = require('../zodia-engine.js');
const A = require('../../vendor/astronomy.browser.min.js');
const H = require('./fixtures/horizons.json');
let fails = 0;
const ok = (cond, msg) => { if (!cond) { fails++; console.log('  ✗ ' + msg); } };
const d360 = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const jdToDate = jd => new Date((jd - 2440587.5) * 864e5);

// 1) Gezegen konumları — NASA JPL Horizons ile karşılaştırma
console.log('1) Gezegen boylamları vs NASA JPL Horizons (' + H.jdUT.length + ' rastgele an, 1930–2030)');
for (const k of Object.keys(H.bodies)) {
  let max = 0;
  H.jdUT.forEach((jd, i) => { max = Math.max(max, d360(E.longitude(k, jdToDate(jd)), H.bodies[k][i])); });
  const arcsec = max * 3600;
  console.log('   ' + k.padEnd(8) + ' en büyük fark: ' + arcsec.toFixed(1) + '"');
  ok(arcsec < 60, k + ' 1 yay dakikasından fazla sapıyor');
}

// 2) Retro — hız işaretinin bilinen retro dönemleriyle uyumu (yayınlanmış takvimler)
console.log('2) Retro (Rx) kontrolleri');
const rx = [['mercury', '2023-12-20', true], ['mercury', '2024-01-10', false], ['mercury', '2024-04-10', true],
  ['venus', '2023-08-01', true], ['venus', '2023-10-01', false], ['mars', '2022-12-01', true], ['mars', '2023-02-01', false],
  ['jupiter', '1994-03-14', true], ['saturn', '2026-11-28', true], ['saturn', '2026-04-01', false]];
rx.forEach(([k, d, exp]) => ok((E.speed(k, new Date(d + 'T12:00:00Z')) < 0) === exp, `${k} ${d} retro=${exp} bekleniyordu`));
console.log('   ' + rx.length + ' kontrol');

// 3) Türkiye saat dilimi (tarihe göre)
console.log('3) Türkiye saat dilimi');
const tz = [[[1975, 1, 15, 10, 0], 120], [[1975, 7, 15, 10, 0], 180], [[1980, 1, 15, 10, 0], 180], [[1983, 8, 15, 10, 0], 240],
  [[1990, 1, 15, 10, 0], 120], [[1990, 7, 15, 10, 0], 180], [[1994, 3, 14, 6, 45], 120], [[2010, 12, 1, 10, 0], 120],
  [[2015, 11, 1, 10, 0], 180], [[2017, 1, 15, 10, 0], 180], [[2025, 12, 1, 10, 0], 180]];
tz.forEach(([l, exp]) => { const o = E.turkeyLocalToUtc(...l).offsetMinutes; ok(o === exp, `${l.join('-')} için UTC+${exp / 60} bekleniyordu, ${o / 60} çıktı`); });
console.log('   ' + tz.length + ' kontrol (ör. 1980 kışı +3, 1983 yazı +4, 2015 Kasım uzatması +3)');

// 4) Yükselen / MC / Placidus — Astronomy Engine'in ufuk dönüşümüyle bağımsız geometrik kontrol
console.log('4) Yükselen, MC ve Placidus evleri (bağımsız ufuk hesabı ile)');
const cities = { Istanbul: [41.0082, 28.9784], Ankara: [39.9334, 32.8597], Izmir: [38.4192, 27.1287], Trabzon: [41.0015, 39.7178] };
let n = 0, maxAlt = 0, maxHA = 0, maxPl = 0;
for (let i = 0; i < 200; i++) {
  const [lat, lon] = Object.values(cities)[i % 4];
  const date = new Date(Date.UTC(1940 + (i * 7) % 85, (i * 5) % 12, 1 + (i * 11) % 28, (i * 13) % 24, (i * 17) % 60));
  const h = E.houses(date, lat, lon), eps = E._internal.obliquity(date), ramc = E._internal.ramc(date, lon);
  const obs = new A.Observer(lat, lon, 0);
  const toEq = L => { const l = L * Math.PI / 180, e = eps * Math.PI / 180;
    return { ra: Math.atan2(Math.sin(l) * Math.cos(e), Math.cos(l)) * 180 / Math.PI, dec: Math.asin(Math.sin(e) * Math.sin(l)) * 180 / Math.PI }; };
  // ASC: ufukta (yükseklik 0) ve doğuda olmalı
  const q = toEq(h.asc), hz = A.Horizon(date, obs, ((q.ra + 360) % 360) / 15, q.dec, null);
  maxAlt = Math.max(maxAlt, Math.abs(hz.altitude)); ok(hz.azimuth < 180, 'ASC doğuda değil');
  // MC: güney meridyeninde (saat açısı 0)
  const m = toEq(h.mc); maxHA = Math.max(maxHA, d360(ramc, m.ra));
  // Placidus 11/12: saat açısı = gündüz yarı yayının 1/3 ve 2/3'ü
  [[10, 1 / 3], [11, 2 / 3]].forEach(([idx, f]) => {
    const p = toEq(h.cusps[idx]); const sda = Math.acos(-Math.tan(lat * Math.PI / 180) * Math.tan(p.dec * Math.PI / 180)) * 180 / Math.PI;
    maxPl = Math.max(maxPl, Math.abs(d360(p.ra, ramc) - f * sda));
  });
  ok(h.system === 'placidus', 'Türkiye enleminde Placidus bekleniyordu'); n++;
}
console.log(`   ${n} harita · ASC ufuk sapması ${(maxAlt * 3600).toFixed(1)}" (kırılma hariç) · MC ${(maxHA * 3600).toFixed(2)}" · Placidus ${(maxPl * 3600).toFixed(3)}"`);
ok(maxAlt < 30 / 3600 * 60, 'ASC ufuktan sapıyor'); ok(maxHA < 1 / 3600, 'MC meridyende değil'); ok(maxPl < 0.01 / 3600 * 100, 'Placidus oranı tutmuyor');
// Kutup bölgesinde Whole Sign'a düşmeli
ok(E.houses(new Date('2000-06-21T12:00:00Z'), 70, 25).system === 'whole-sign', '70°K enlemde Whole Sign bekleniyordu');

// 5) Örnek haritalar — tanınmış, saati kayıtlı tarihî anlar
console.log('5) Örnek haritalar');
const show = (label, p) => {
  const c = E.computeChart(p), b = c.bodies, f = x => `${x.sign} ${Math.floor(x.degree)}°${String(Math.floor(x.degree % 1 * 60)).padStart(2, '0')}'`;
  console.log(`   ${label} (UTC ${c.utc.slice(0, 16)})`);
  console.log(`     Güneş ${f(b.sun)} · Ay ${f(b.moon)} · ASC ${f(c.angles.asc)} · MC ${f(c.angles.mc)}`);
  console.log(`     ` + ['mercury', 'venus', 'mars', 'jupiter', 'saturn'].map(k => `${b[k].name} ${f(b[k])}${b[k].retrograde ? ' Rx' : ''} (${b[k].house}. ev)`).join(' · '));
  return c;
};
// Apollo 11 Ay'a iniş: 20 Tem 1969 20:17:40 UTC — Güneş ~27°52' Yengeç (yayınlanmış efemeris)
const ap = show('Apollo 11 Ay inişi', { year: 1969, month: 7, day: 20, hour: 20, minute: 17, lat: 0.674, lon: 23.473, utcOffsetMinutes: 0 });
ok(ap.bodies.sun.sign === 'Yengeç' && Math.abs(ap.bodies.sun.degree - 27.87) < 0.1, 'Apollo 11 Güneş');
// J2000.0 standart epoch — Güneş 280°22' (Oğlak 10°22')
const j2 = show('J2000.0 epoch (1 Oca 2000 12:00 TT)', { year: 2000, month: 1, day: 1, hour: 11, minute: 59, lat: 51.48, lon: 0, utcOffsetMinutes: 0 });
ok(Math.abs(j2.bodies.sun.lon - 280.37) < 0.02, 'J2000 Güneş');
// Uygulamanın varsayılan formu: 14 Mart 1994 06:45 İstanbul (kışın UTC+2)
show('Uygulama varsayılanı: 14.03.1994 06:45 İstanbul', { year: 1994, month: 3, day: 14, hour: 6, minute: 45, lat: 41.0082, lon: 28.9784 });

// 6) Eski hatanın düzeldiğinin kanıtı: Merkür/Venüs Güneş'ten imkânsız uzaklıkta mı?
console.log('6) Merkür ≤28°, Venüs ≤48° Güneş kuralı (1968–2023, 2000 tarih)');
let badM = 0, badV = 0;
for (let i = 0; i < 2000; i++) {
  const d = new Date(Date.UTC(1968, 0, 1) + i * (55 * 365.25 * 864e5) / 2000), s = E.longitude('sun', d);
  if (d360(E.longitude('mercury', d), s) > 28.5) badM++; if (d360(E.longitude('venus', d), s) > 47.9) badV++;
}
console.log(`   Merkür ihlali: ${badM} · Venüs ihlali: ${badV} (eski kodda ~%85 / ~%74)`);
ok(badM === 0 && badV === 0, 'Merkür/Venüs elongasyon sınırı aşıldı');

// 7) Güncel döngüler
const cy = E.currentCycles(new Date('2026-11-28T12:00:00Z'));
console.log('7) Döngüler (28 Kas 2026): ' + ['sun', 'jupiter', 'saturn', 'northNode'].map(k => `${cy[k].name} ${cy[k].sign} (${cy[k].start.toISOString().slice(0, 10)} → ${cy[k].end.toISOString().slice(0, 10)})`).join(' · '));
ok(cy.saturn.sign === 'Koç' && cy.saturn.start.toISOString().startsWith('2026-02-1'), 'Satürn Koç girişi 14 Şub 2026 bekleniyordu');
ok(cy.jupiter.sign === 'Aslan', 'Jüpiter Aslan bekleniyordu');

// 8) Gece yarısına yakın saatler × 2016 öncesi yaz/kış tarihleri
// Kullanıcının girdiği yerel saat aynen motora gider; UTC'ye çeviriyi yalnızca motor yapar.
// Beklenen UTC bağımsız kaynaktan: Node/ICU saat dilimi veritabanı (Europe/Istanbul).
console.log('8) Gece yarısı saatleri (00:05, 00:50, 23:50) × yaz/kış tarihleri');
const icuWall = (ms) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(ms)).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
};
const midDates = [[1975, 1, 15], [1975, 7, 15], [1983, 7, 20], [1994, 3, 14], [1994, 7, 14], [2000, 1, 1], [2007, 10, 28], [2015, 11, 8], [2016, 1, 15], [2016, 9, 7], [2026, 11, 28]];
const midTimes = [[0, 5], [0, 50], [23, 50]];
let midN = 0;
for (const [y, mo, d] of midDates) for (const [h, mi] of midTimes) {
  const wall = `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')} ${String(h).padStart(2, '0')}:${String(mi).padStart(2, '0')}`;
  // ICU'ya göre bu yerel saate denk gelen UTC anları (belirsiz saatte iki aday olabilir)
  const cands = [120, 180, 240].map(o => Date.UTC(y, mo - 1, d, h, mi) - o * 60000).filter(ms => icuWall(ms) === wall);
  const ch = E.computeChart({ year: y, month: mo, day: d, hour: h, minute: mi, lat: 41.0082, lon: 28.9784 });
  const got = new Date(ch.utc).getTime();
  ok(cands.length > 0 && cands.includes(got), `${wall} İstanbul → motor ${new Date(got).toISOString()} (UTC+${ch.utcOffsetMinutes / 60}), ICU adayları ${cands.map(ms => new Date(ms).toISOString()).join(' / ')}`);
  // Motor, girilen yerel saati olduğu gibi geri vermeli (UTC + ofset = girilen saat)
  const back = new Date(got + ch.utcOffsetMinutes * 60000);
  ok(back.getUTCHours() === h && back.getUTCMinutes() === mi && back.getUTCDate() === d, `${wall}: yerel saat geri dönüşte değişti`);
  midN++;
}
console.log(`   ${midN} durum ICU ile karşılaştırıldı (örnek: 1994-03-14 00:50 → ${new Date(E.computeChart({ year: 1994, month: 3, day: 14, hour: 0, minute: 50, lat: 41, lon: 29 }).utc).toISOString().slice(0, 16)}Z, UTC+2)`);

console.log(fails ? `\nSONUÇ: ${fails} kontrol BAŞARISIZ` : '\nSONUÇ: tüm kontroller geçti ✓');
process.exit(fails ? 1 : 0);
