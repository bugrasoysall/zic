// Analiz girdi paketi doğrulaması (Premium okumaların girdisi).
// Kullanım: node engine/test/verify-paket.js
// Bilinen harita: 14 Mart 1994, 06:45, İstanbul.
const E = require('../zodia-engine.js');

let fails = 0;
const ok = (c, m) => { console.log(`  ${c ? '✓' : '✗'} ${m}`); if (!c) fails++; };
const bul = (P, a, b, aci) => P.acilar.find(x => ((x.a === a && x.b === b) || (x.a === b && x.b === a)) && (!aci || x.aci === aci));

const birth = { year: 1994, month: 3, day: 14, hour: 6, minute: 45, lat: 41.0082, lon: 28.9784 };
const P = E.analizPaketi(E.computeChart(birth));

console.log('Harita: 14 Mart 1994, 06:45, İstanbul');
console.log(`Açılar (${P.acilar.length}): ` + P.acilar.map(x => `${x.a} ${x.aci} ${x.b} ${x.orb}° ${x.guc}`).join(' · ') + '\n');

console.log('1) Açılar');
const ilk = P.acilar[0];
ok(ilk && ilk.aci === 'conjunction' && [ilk.a, ilk.b].sort().join() === 'mars,saturn' && ilk.guc >= 0.99, 'Mars kavuşum Satürn ilk sırada, güç ≈ 1,00');
const sn = bul(P, 'sun', 'neptune', 'sextile');
ok(sn && Math.abs(sn.orb - 0.5) < 0.1, `Güneş altmışlık Neptün listede, orb ≈ 0,5° (${sn && sn.orb})`);
ok(!!bul(P, 'mercury', 'pluto', 'square'), 'Merkür kare Plüton listede');
ok(!!bul(P, 'mars', 'mc', 'sextile'), 'Mars altmışlık MC listede');
ok(!!bul(P, 'venus', 'asc', 'conjunction'), 'Venüs kavuşum Yükselen listede');
ok(!bul(P, 'uranus', 'neptune'), 'Uranüs–Neptün kavuşumu yok (kuşak açısı)');
ok(!bul(P, 'uranus', 'pluto'), 'Uranüs–Plüton altmışlığı yok (kuşak açısı)');
ok(!bul(P, 'asc', 'mc'), 'asc–mc açısı yok');
ok(P.acilar.length <= 12, 'En fazla 12 açı');
ok(P.acilar.every((x, i) => i === 0 || P.acilar[i - 1].guc >= x.guc), 'Güce göre azalan sırada');
const ORB = { sun: 8, moon: 8, mercury: 6, venus: 6, mars: 6, jupiter: 5, saturn: 5, uranus: 4, neptune: 4, pluto: 4, asc: 5, mc: 5 };
ok(P.acilar.every(x => x.orb <= Math.min(ORB[x.a], ORB[x.b]) + 1e-9 && x.guc >= 0 && x.guc <= 1), 'Orblar izin verilen sınırda, güç 0–1 arası');

console.log('\n2) Yerleşimler ve denge');
ok(P.zamanBiliniyor === true, 'zamanBiliniyor: true');
ok(P.yerlesimler.length === 12 && P.yerlesimler.some(y => y.g === 'asc') && P.yerlesimler.some(y => y.g === 'mc'), '10 gezegen + asc + mc');
const sun = P.yerlesimler.find(y => y.g === 'sun');
ok(sun.burc === 'Balık' && Math.abs(sun.derece - 23.4) < 0.1 && sun.ev === 12 && sun.rx === false, 'Güneş Balık 23,4°, 12. ev');
const el = P.denge.element, ni = P.denge.nitelik;
ok(el.su + el.ates + el.toprak + el.hava === 11 && ni.oncu + ni.sabit + ni.degisken === 11, 'Denge 11 noktayı sayıyor (10 gezegen + Yükselen)');

console.log('\n3) Kişisel veri yok');
const metin = JSON.stringify(P);
const yasak = ['isim', 'name', 'ad"', 'tarih', 'date', 'saat', 'time"', 'hour', 'minute', 'sehir', 'city', 'lat', 'lon', 'utc', 'input', 'year', 'month', 'day'];
ok(!yasak.some(k => metin.includes(`"${k.replace('"', '')}"`)), 'Pakette isim, tarih, saat, şehir, koordinat alanı yok');
ok(Object.keys(P).sort().join() === 'acilar,denge,yerlesimler,zamanBiliniyor', 'Yalnız 4 üst alan');

console.log('\n4) Doğum saati bilinmiyor');
const Q = E.analizPaketi(E.computeChart({ ...birth, hour: 12, minute: 0, timeKnown: false }));
ok(Q.zamanBiliniyor === false, 'zamanBiliniyor: false');
ok(!Q.yerlesimler.some(y => y.g === 'asc' || y.g === 'mc'), 'Yerleşimlerde asc ve mc yok');
ok(!Q.acilar.some(x => ['asc', 'mc'].includes(x.a) || ['asc', 'mc'].includes(x.b)), 'Açılarda asc ve mc yok');
ok(Q.yerlesimler.every(y => y.ev === null), 'Evler boş (saat yokken güvenilmez)');
const qe = Q.denge.element;
ok(qe.su + qe.ates + qe.toprak + qe.hava === 10, 'Denge 10 gezegeni sayıyor');

console.log(`\nSONUÇ: ${fails ? fails + ' kontrol başarısız ✗' : 'tüm kontroller geçti ✓'}`);
process.exit(fails ? 1 : 0);
