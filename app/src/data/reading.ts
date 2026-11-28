/**
 * Haritadan okunan metinler ve yardımcılar (index.html'deki renderHarita mantığı).
 */
import Engine, { type Aspect, type BodyKey, type Chart } from '../engine';
import { AY_UZUN, ELEMENTS, HOUSE_THEME, LOC, MOON_DAY, SD } from './content';

export const PLANETS: BodyKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];

const lower = (s: string) => s.toLocaleLowerCase('tr');

/** Burç içindeki derece: "23° 22'" */
export function degreeText(lon: number) {
  const d = (((lon % 360) + 360) % 360) % 30;
  let deg = Math.floor(d);
  let min = Math.round((d - deg) * 60);
  if (min === 60) {
    deg++;
    min = 0;
  }
  return `${deg}° ${String(min).padStart(2, '0')}'`;
}

export const dayMonth = (d: Date) => `${d.getDate()} ${AY_UZUN[d.getMonth()]}`;
export const aspectName = (a: Aspect) => lower(a.name);

/** Element dağılımı: Güneş, Ay, Yükselen ve kişisel gezegenler + Jüpiter, Satürn. */
export function dominantElement(ch: Chart) {
  const count: Record<string, number> = { Ateş: 0, Toprak: 0, Hava: 0, Su: 0 };
  const b = ch.bodies;
  [b.sun.sign, b.moon.sign, ch.angles.asc.sign, b.mercury.sign, b.venus.sign, b.mars.sign, b.jupiter.sign, b.saturn.sign].forEach((s) => {
    if (ELEMENTS[s]) count[ELEMENTS[s]]++;
  });
  return Object.entries(count).sort((a, b2) => b2[1] - a[1])[0][0];
}

/** "Sezgisel, empatik, hayalperest. Su elementi baskın." */
export function sunDescription(ch: Chart) {
  const sd = SD[ch.bodies.sun.sign];
  return `${sd.kw.map((k, i) => (i ? lower(k) : k)).join(', ')}. ${dominantElement(ch)} elementi baskın.`;
}

export type NatalAspect = { a: { k: string; name: string; lon: number }; b: { k: string; name: string; lon: number }; asp: Aspect };

/** Doğum haritasındaki açılar, önem sırasına göre (Güneş/Ay öne, sıkı orb öne). */
export function natalAspects(ch: Chart): NatalAspect[] {
  const keys: BodyKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn'];
  const pts = keys.map((k) => ({ k: k as string, name: ch.bodies[k].name, lon: ch.bodies[k].lon }));
  if (ch.timeKnown) pts.push({ k: 'asc', name: 'Yükselen', lon: ch.angles.asc.lon });
  const out: NatalAspect[] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const a = Engine.aspectBetween(pts[i].lon, pts[j].lon, 6);
      if (a) out.push({ a: pts[i], b: pts[j], asp: a });
    }
  const pri: Record<string, number> = { sun: 0, moon: 0, asc: 0.5, venus: 1, mars: 1, mercury: 1.2, jupiter: 1.5, saturn: 1.5 };
  return out.sort((x, y) => x.asp.orb + pri[x.a.k] + pri[x.b.k] - (y.asp.orb + pri[y.a.k] + pri[y.b.k]));
}

export const aspectLine = (x: NatalAspect) => `${x.a.name} ${aspectName(x.asp)} ${x.b.name}`;

/** "Bugün" bloğu: Ay'ın gerçek konumu + doğum haritasındaki evi ve açıları. */
export function todayReading(ch: Chart, now: Date) {
  const moonNow = Engine.longitude('moon', now);
  const mSign = Engine.signOf(moonNow).name;
  const text = `Ay bugün ${LOC[mSign]}. ${MOON_DAY[mSign]}`;
  const h = Engine.houseOf(moonNow, ch.houses.cusps);
  const toSun = Engine.aspectBetween(moonNow, ch.bodies.sun.lon, 6);
  const toMoon = Engine.aspectBetween(moonNow, ch.bodies.moon.lon, 6);
  const easy = (k: string) => k === 'trine' || k === 'sextile';
  let more = `Ay şu an haritanın ${h}. evinden geçiyor; bugün ${HOUSE_THEME[h - 1]} öne çıkıyor.`;
  if (toSun)
    more += ` Doğum Güneş'inle ${aspectName(toSun)} yapıyor: ${
      easy(toSun.key)
        ? 'enerjin ve duyguların aynı yöne akıyor.'
        : toSun.key === 'conjunction'
          ? 'duyguların ve iraden bir arada; kendine dönmek için iyi bir an.'
          : 'istediğinle hissettiğin arasında gerilim olabilir; acele karar verme.'
    }`;
  else if (toMoon)
    more += ` Doğum Ay'ınla ${aspectName(toMoon)} yapıyor: ${
      !easy(toMoon.key) && toMoon.key !== 'conjunction' ? 'duygusal tepkilerin her zamankinden hızlı olabilir.' : 'iç dünyanda tanıdık, rahat bir his var.'
    }`;
  if (!ch.timeKnown) more += ' Doğum saatin bilinmediği için ev yorumu tahminidir.';
  return { date: dayMonth(now), text, more };
}
