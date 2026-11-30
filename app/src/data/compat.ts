/**
 * Uyum: iki harita arasındaki skor, 3 kategori ve gezegen bağlantıları (sinastri).
 * Taban mantığı index.html'deki runCompat ile aynı (element + nitelik + sinastri açıları).
 * Figma'daki 3 kategori: Duygusal bağ (Ay), İletişim (Merkür), Tutku (Venüs–Mars).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Engine, { type Chart } from '../engine';
import { chartFromBirth, normalizeBirth, type BirthInfo } from './birth';
import { COMPAT_TEASERS, EL_COMPAT as EL_COMPAT_TR, ELEMENTS, MOD_COMPAT, MODALITIES, SYN_DESC } from './content';

/** Element uyum tablosu (0–100), uyum-hesap.ts'nin element kimlikleriyle (ates, toprak, hava, su). hizliUyum() bunu kullanır. */
const EL_ID: Record<string, string> = { Ateş: 'ates', Toprak: 'toprak', Hava: 'hava', Su: 'su' };
export const EL_COMPAT: Record<string, Record<string, number>> = Object.fromEntries(
  Object.entries(EL_COMPAT_TR).map(([a, row]) => [EL_ID[a], Object.fromEntries(Object.entries(row).map(([b, v]) => [EL_ID[b], v]))]),
);

// ── Kişiler (yalnızca bu cihazda) ──
const KEY = 'zodia_compat_profiles';
export type Person = BirthInfo; // name, date, time, city

export async function loadPeople(): Promise<Person[]> {
  try {
    const raw = JSON.parse((await AsyncStorage.getItem(KEY)) || '[]');
    if (!Array.isArray(raw)) return [];
    // Eski sitenin { name, dateV, timeV, city } biçimi de okunur (normalizeBirth)
    return raw.map(normalizeBirth).filter((p): p is Person => !!p && !!p.name);
  } catch {
    return [];
  }
}
export async function savePeople(people: Person[]) {
  await AsyncStorage.setItem(KEY, JSON.stringify(people));
}
/** Aynı adla kayıtlı kişi varsa günceller, yoksa ekler. */
export async function upsertPerson(p: Person) {
  const list = await loadPeople();
  const i = list.findIndex((x) => x.name === p.name);
  if (i >= 0) list[i] = p;
  else list.push(p);
  await savePeople(list);
  return list;
}
export async function removePerson(name: string) {
  const list = (await loadPeople()).filter((x) => x.name !== name);
  await savePeople(list);
  return list;
}

// ── Hesap ──
const SCORE: Record<string, number> = { conjunction: 8, trine: 8, sextile: 6, square: -4, opposition: -3 };
const cl = (v: number) => Math.max(20, Math.min(99, Math.round(v)));
const el = (sign: string) => ELEMENTS[sign];
function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h);
}

/** İki harita arası kişisel gezegen açıları (uyum-hesap.ts baglantiMaddeleri için). a = senin, b = onun gezegenin. */
export type Gez = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars';
export type Baglanti = { a: Gez; b: Gez; aspect: string; orb: number };
const KISISEL: Gez[] = ['sun', 'moon', 'mercury', 'venus', 'mars'];

export type SynRow = { key: string; aN: string; bN: string; aspectName: string; orb: number; desc: string };
export type CompatResult = {
  aSun: string;
  bSun: string;
  bMoon: string;
  score: number;
  cats: { name: string; value: number; alt?: boolean }[];
  insightTitle: string;
  insightText: string;
  rows: SynRow[];
  baglantilar: Baglanti[];
};

export function compat(myName: string, A: Chart, person: Person): CompatResult {
  return compatHarita(myName, A, chartFromBirth(person), person.name);
}

/**
 * Uyum, karşı tarafın hazır haritasıyla (arkadaşların paylaştığı harita; doğum tarihi yok).
 * Arkadaşın doğum saati bilinmiyorsa haritasında Yükselen olmaz; o bağlantı atlanır.
 */
export function compatHarita(myName: string, A: Chart, B: Chart, n: string): CompatResult {
  const a = A.bodies;
  const b = B.bodies;
  const aSun = a.sun.sign;
  const bSun = b.sun.sign;
  const base = Math.round(EL_COMPAT_TR[el(aSun)][el(bSun)] * 0.5 + MOD_COMPAT[MODALITIES[aSun]][MODALITIES[bSun]] * 0.5);

  const pairs = [
    { key: 'sun-moon', a: a.sun.lon, b: b.moon.lon, aN: "Güneş'in", bN: `${n} Ay'ı` },
    { key: 'moon-moon', a: a.moon.lon, b: b.moon.lon, aN: "Ay'ın", bN: `${n} Ay'ı` },
    { key: 'venus-mars', a: a.venus.lon, b: b.mars.lon, aN: "Venüs'ün", bN: `${n} Mars'ı` },
    { key: 'sun-sun', a: a.sun.lon, b: b.sun.lon, aN: "Güneş'in", bN: `${n} Güneş'i` },
    { key: 'moon-sun', a: a.moon.lon, b: b.sun.lon, aN: "Ay'ın", bN: `${n} Güneş'i` },
    { key: 'venus-venus', a: a.venus.lon, b: b.venus.lon, aN: "Venüs'ün", bN: `${n} Venüs'ü` },
    { key: 'mars-moon', a: a.mars.lon, b: b.moon.lon, aN: "Mars'ın", bN: `${n} Ay'ı` },
    ...(B.angles?.asc ? [{ key: 'sun-asc', a: a.sun.lon, b: B.angles.asc.lon, aN: "Güneş'in", bN: `${n} Yükseleni` }] : []),
  ];
  let syn = 0;
  let moonSyn = 0;
  let loveSyn = 0;
  const rows: SynRow[] = [];
  for (const p of pairs) {
    const asp = Engine.aspectBetween(p.a, p.b, 7);
    if (!asp) continue;
    syn += SCORE[asp.key];
    if (p.key.includes('moon')) moonSyn += SCORE[asp.key];
    if (p.key === 'venus-mars' || p.key === 'venus-venus' || p.key === 'mars-moon') loveSyn += SCORE[asp.key];
    const d = SYN_DESC[p.key];
    const desc = d ? d[asp.key] || (asp.key === 'conjunction' ? d.at : '') || '' : '';
    rows.push({ key: p.key, aN: p.aN, bN: p.bN, aspectName: asp.name.toLocaleLowerCase('tr'), orb: asp.orb, desc });
  }

  const baglantilar: Baglanti[] = [];
  for (const x of KISISEL)
    for (const y of KISISEL) {
      const asp = Engine.aspectBetween(a[x].lon, b[y].lon, 7);
      if (asp) baglantilar.push({ a: x, b: y, aspect: asp.key, orb: asp.orb });
    }

  let score = rows.length ? Math.round(base * 0.4 + (50 + syn * 3) * 0.6) : base;
  score = Math.max(20, Math.min(99, score));

  const cats = [
    { name: 'Duygusal bağ', value: cl(EL_COMPAT_TR[el(a.moon.sign)][el(b.moon.sign)] * 0.6 + 25 + moonSyn * 1.5) },
    { name: 'İletişim', value: cl(EL_COMPAT_TR[el(a.mercury.sign)][el(b.mercury.sign)] * 0.5 + base * 0.5) },
    { name: 'Tutku', value: cl(EL_COMPAT_TR[el(a.venus.sign)][el(b.mars.sign)] * 0.6 + 25 + loveSyn * 1.5), alt: true },
  ];

  const best = rows.slice().sort((x, y) => x.orb - y.orb).find((r) => r.desc) || rows[0];
  const teaser = COMPAT_TEASERS[hash((myName || 'Sen') + n) % COMPAT_TEASERS.length](myName || 'Sen', n, score);
  return {
    aSun,
    bSun,
    bMoon: b.moon.sign,
    score,
    cats,
    insightTitle: best ? `${best.aN} ve ${best.bN}: ${best.aspectName}` : 'Element dengesi',
    insightText: best?.desc || teaser,
    rows,
    baglantilar,
  };
}
