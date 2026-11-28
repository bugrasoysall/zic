// Transit dönemleri doğrulaması.
// Kullanım:  node engine/test/verify-transits.js           (çevrimdışı, kayıtlı Horizons verisiyle)
//            node engine/test/verify-transits.js --fetch   (NASA JPL Horizons'tan referansı yeniden çeker)
//
// Bilinen harita: 14 Mart 1994, 06:45, İstanbul (kışın UTC+2). Bugün: 28 Kasım 2026 12:00 UT.
// 1) İç tutarlılık: tam açı anında açı tam, başlangıç/bitişte uzaklık = orb, çift dönem yok, puan sırası.
// 2) Bağımsız kaynak: yavaş gezegenlerin tam açı anlarındaki konumu ve doğum noktaları JPL Horizons'tan.
const fs = require('fs'), path = require('path');
const E = require('../zodia-engine.js');
const FIX = path.join(__dirname, 'fixtures', 'horizons-transits.json');
const IDS = { sun: '10', moon: '301', mercury: '199', venus: '299', mars: '499', jupiter: '599', saturn: '699', uranus: '799', neptune: '899', pluto: '999' };

let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('  ✗ ' + m); } };
const sep = (a, b) => { let d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const day = d => d.toISOString().slice(0, 10);
const jd = d => d.getTime() / 864e5 + 2440587.5;

const birth = { year: 1994, month: 3, day: 14, hour: 6, minute: 45, lat: 41.0082, lon: 28.9784 };
const NOW = new Date('2026-11-28T12:00:00Z');
const chart = E.computeChart(birth);
const natal = { sun: chart.bodies.sun.lon, moon: chart.bodies.moon.lon, mercury: chart.bodies.mercury.lon, venus: chart.bodies.venus.lon, mars: chart.bodies.mars.lon, asc: chart.angles.asc.lon, mc: chart.angles.mc.lon };
const P = E.transitPeriods(chart, NOW);

console.log(`Harita: 14 Mart 1994 06:45 İstanbul (UTC ${new Date(chart.utc).toISOString().slice(0, 16)}Z)`);
console.log(`Bugün: ${day(NOW)} · ufuk 18 ay · ${P.length} dönem (${P.filter(p => p.status === 'active').length} etkin)\n`);

// ── 1) İç tutarlılık ────────────────────────────────────────────────
console.log('1) İç tutarlılık');
const target = p => natal[p.point];
let nExact = 0, nEdge = 0;
P.forEach(p => {
  const id = `${p.planet}.${p.group}.${p.point} ${p.aspect}`;
  p.exacts.forEach(t => { nExact++; ok(Math.abs(sep(E.longitude(p.planet, t), target(p)) - p.angle) < 0.01, `${id}: ${day(t)} tam açı değil`); });
  if (!p.startEstimated) { nEdge++; ok(Math.abs(Math.abs(sep(E.longitude(p.planet, p.start), target(p)) - p.angle) - p.orb) < 0.02, `${id}: başlangıçta uzaklık orb değil`); }
  if (!p.endEstimated) { nEdge++; ok(Math.abs(Math.abs(sep(E.longitude(p.planet, p.end), target(p)) - p.angle) - p.orb) < 0.02, `${id}: bitişte uzaklık orb değil`); }
  ok(p.end >= NOW && p.entersAt <= new Date(NOW.getTime() + 18 * 30.44 * 864e5), `${id}: ufuk dışında`);
  if (p.status === 'active') ok(p.start <= NOW, `${id}: etkin ama başlamamış`);
  else ok(p.entersAt > NOW, `${id}: sırada ama giriş tarihi geçmiş`);
  const want = p.status === 'upcoming' || NOW < p.peakStart ? 'yaklasiyor' : NOW <= p.peakEnd ? 'zirvede' : 'cozuluyor';
  ok(p.phase === want, `${id}: faz ${p.phase}, beklenen ${want}`);
});
// Geri hareket: aynı gezegen-nokta-açı-yön için çakışan iki dönem olmamalı
const seen = {};
P.forEach(p => {
  const dir = Math.round(((E.longitude(p.planet, p.peakStart) - target(p)) % 360 + 360) % 360 / 30); // yön (± açı) ayrımı
  const k = `${p.planet}.${p.point}.${p.angle}.${dir}`;
  (seen[k] = seen[k] || []).forEach(q => ok(p.start > q.end || p.end < q.start, `${k}: çakışan iki dönem (geri hareket birleştirilmemiş)`));
  seen[k].push(p);
});
for (let i = 1; i < P.length; i++) ok(P[i - 1].score >= P[i].score, 'puan sırası bozuk');
const multi = P.filter(p => p.passes > 1);
console.log(`   ${nExact} tam açı anı, ${nEdge} başlangıç/bitiş kontrol edildi; geri hareketle birleşen ${multi.length} dönem (örn. ${multi[0].planet}.${multi[0].group}.${multi[0].point}: ${multi[0].passes} geçiş, tam açılar ${multi[0].exacts.map(day).join(', ')})`);

// ── 2) JPL Horizons ile bağımsız kontrol ───────────────────────────
const slowExacts = [];
P.filter(p => p.planet !== 'mars').forEach(p => p.exacts.forEach(t => slowExacts.push({ p, t })));

async function horizons(id, jds) {
  const q = new URLSearchParams({ format: 'json', COMMAND: `'${id}'`, CENTER: "'500@399'", EPHEM_TYPE: 'OBSERVER', QUANTITIES: "'31'", TIME_TYPE: 'UT', TLIST_TYPE: 'JD', TLIST: jds.map(String).join(' '), CSV_FORMAT: 'YES', ANG_FORMAT: 'DEG', EXTRA_PREC: 'YES' });
  const j = await (await fetch('https://ssd.jpl.nasa.gov/api/horizons.api?' + q)).json();
  return j.result.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n').map(l => { const c = l.split(',').map(s => s.trim()).filter(Boolean); return +c[c.length - 2]; });
}

(async () => {
  let ref;
  if (process.argv.includes('--fetch')) {
    ref = { source: 'JPL Horizons QUANTITIES=31 (görünür ekliptik boylam), CENTER=500@399', natal: {}, exacts: [] };
    const birthJd = +jd(new Date(chart.utc)).toFixed(6);
    for (const k of ['sun', 'moon', 'mercury', 'venus', 'mars']) ref.natal[k] = (await horizons(IDS[k], [birthJd]))[0];
    const byPlanet = {};
    slowExacts.forEach(({ p, t }) => (byPlanet[p.planet] = byPlanet[p.planet] || []).push({ p, t, jd: +jd(t).toFixed(6) }));
    for (const [pk, list] of Object.entries(byPlanet)) {
      list.sort((a, b) => a.jd - b.jd);
      const lons = await horizons(IDS[pk], list.map(x => x.jd));
      list.forEach((x, i) => ref.exacts.push({ key: `${x.p.planet}.${x.p.group}.${x.p.point}`, point: x.p.point, angle: x.p.angle, date: x.t.toISOString(), lon: lons[i] }));
    }
    fs.writeFileSync(FIX, JSON.stringify(ref, null, 1));
    console.log(`\n   (Horizons'tan ${ref.exacts.length} tam açı anı ve 5 doğum konumu çekildi)`);
  } else ref = JSON.parse(fs.readFileSync(FIX, 'utf8'));

  console.log('\n2) NASA JPL Horizons ile bağımsız kontrol');
  let worstNatal = 0;
  for (const k of Object.keys(ref.natal)) worstNatal = Math.max(worstNatal, sep(ref.natal[k], natal[k]));
  console.log(`   Doğum konumları (Güneş, Ay, Merkür, Venüs, Mars) motor vs Horizons: en büyük fark ${(worstNatal * 3600).toFixed(1)}"`);
  ok(worstNatal < 0.01, 'doğum konumu Horizons ile uyuşmuyor');
  let worst = 0;
  ref.exacts.forEach(x => {
    const natalLon = ref.natal[x.point] != null ? ref.natal[x.point] : natal[x.point]; // Yükselen/MC: motorun açı hesabı (ufuk geometrisiyle doğrulandı)
    const err = Math.abs(sep(x.lon, natalLon) - x.angle);
    worst = Math.max(worst, err);
    ok(err < 0.02, `${x.key} ${x.date.slice(0, 10)}: Horizons'a göre açı ${err.toFixed(3)}° kaçık`);
  });
  console.log(`   ${ref.exacts.length} yavaş gezegen tam açı anı: Horizons konumuyla açı farkı en çok ${(worst * 3600).toFixed(0)}" (${(worst * 60).toFixed(2)}')`);

  console.log('\n3) Sonuç tablosu (ilk 12, güç puanına göre)');
  P.slice(0, 12).forEach(p => console.log(`   ${p.score.toFixed(1).padStart(5)}  ${(p.status === 'active' ? 'etkin' : 'sırada').padEnd(6)} ${p.phase.padEnd(10)} ${`${p.planet}.${p.group}.${p.point}`.padEnd(28)} ${p.aspect.padEnd(11)} ${day(p.status === 'active' ? p.start : p.entersAt)} → ${day(p.end)}  tam: ${p.exacts.map(day).join(', ')}`));

  console.log(fails ? `\nSONUÇ: ${fails} kontrol BAŞARISIZ` : '\nSONUÇ: tüm kontroller geçti ✓');
  process.exit(fails ? 1 : 0);
})();
