// Referans veri üretici: NASA JPL Horizons'tan jeosentrik görünür ekliptik boylamları çeker
// ve engine/test/fixtures/horizons.json'a yazar. (Bir kez çalıştırılır; test çevrimdışı çalışır.)
// Kullanım: node engine/test/fetch-horizons.js
const fs = require('fs'), path = require('path');
const IDS = { sun: '10', moon: '301', mercury: '199', venus: '299', mars: '499', jupiter: '599', saturn: '699', uranus: '799', neptune: '899', pluto: '999' };
// 1930–2030 arası sabit tohumlu sözde-rastgele 40 an (UT)
let seed = 12345; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const jds = []; for (let i = 0; i < 40; i++) jds.push(+(2426000 + rnd() * (2462900 - 2426000)).toFixed(5));
jds.sort((a, b) => a - b); // Horizons satırları zamana göre sıralı döndürür
(async () => {
  const out = { source: 'JPL Horizons, QUANTITIES=31 (ObsEcLon, apparent, ecliptic of date), CENTER=500@399', jdUT: jds, bodies: {} };
  for (const [k, id] of Object.entries(IDS)) {
    const q = new URLSearchParams({ format: 'json', COMMAND: `'${id}'`, CENTER: "'500@399'", EPHEM_TYPE: 'OBSERVER', QUANTITIES: "'31'", TIME_TYPE: 'UT', TLIST_TYPE: 'JD', TLIST: jds.map(String).join(' '), CSV_FORMAT: 'YES', ANG_FORMAT: 'DEG', EXTRA_PREC: 'YES' });
    const r = await fetch('https://ssd.jpl.nasa.gov/api/horizons.api?' + q); const j = await r.json();
    const body = j.result.split('$$SOE')[1].split('$$EOE')[0].trim().split('\n');
    // satır biçimi: tarih, , , ObsEcLon, ObsEcLat,
    out.bodies[k] = body.map(l => { const c = l.split(',').map(s => s.trim()).filter(s => s !== ''); return +c[c.length - 2]; });
    console.log(k, out.bodies[k].length, body[0]);
  }
  fs.writeFileSync(path.join(__dirname, 'fixtures', 'horizons.json'), JSON.stringify(out, null, 1));
})();
