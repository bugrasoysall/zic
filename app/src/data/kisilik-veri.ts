/**
 * Kişilik ekranı (Figma 34:232) ve detay sayfalarının verisi: haritadan kisilik-hesap.ts fonksiyonlarına köprü.
 * Metinler content/kisilik.tr.json ve content/kisilik-ek.tr.json'dan (DEĞİŞTİRİLMEZ).
 * Doğum saati yoksa (BENIOKU): Yükselen sorusu "Doğum saatin gerekiyor", Mizaç Yükselen'siz,
 * İşte → Güneş, Dostlukta → Ay burcu.
 */
import library from '../../../content/kisilik.tr.json';
import { burcOf } from '../components/burc';
import type { Chart } from '../engine';
import { alanlar, isikGolge, mizac } from './kisilik-hesap';
import type { PersonalityLibrary } from './personality';
import type { DetailKey } from './planet-detail';

const LIB = library as PersonalityLibrary;

const KATMAN_KEY: Record<string, DetailKey> = {
  gunes: 'sun', ay: 'moon', yukselen: 'asc', merkur: 'mercury', venus: 'venus', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn',
};

const signOf = (chart: Chart, key: DetailKey) => (key === 'asc' ? chart.angles.asc.sign : chart.bodies[key].sign);

/** Güneş burcunun arketip adı (başlık): "Sınırsız deniz" */
export const arketip = (chart: Chart) => LIB.metinler[`gunes.${burcOf(chart.bodies.sun.sign)}`]?.baslik ?? chart.bodies.sun.sign;

export type SoruKarti = {
  katman: string;
  key: DetailKey;
  soru: string;
  ad: string; // "Güneş"
  burc: string | null; // saat yoksa Yükselen için null
  baslik: string | null; // arketip adı
};

/** "Seni anlatan sorular": katmanlar sira sırasıyla (8 kart). */
export function soruKartlari(chart: Chart): SoruKarti[] {
  return Object.entries(LIB.katmanlar)
    .sort((a, b) => a[1].sira - b[1].sira)
    .filter(([k]) => KATMAN_KEY[k])
    .map(([katman, def]) => {
      const key = KATMAN_KEY[katman];
      if (def.dogumSaatiGerekir && !chart.timeKnown) return { katman, key, soru: def.soru, ad: def.ad, burc: null, baslik: null };
      const burc = signOf(chart, key);
      return { katman, key, soru: def.soru, ad: def.ad, burc, baslik: LIB.metinler[`${katman}.${burcOf(burc)}`]?.baslik ?? null };
    });
}

export function mizacOf(chart: Chart) {
  const b = chart.bodies;
  const burclar = [b.sun, b.moon, b.mercury, b.venus, b.mars, b.jupiter, b.saturn, b.uranus, b.neptune, b.pluto].map((x) => x.sign);
  if (chart.timeKnown) burclar.push(chart.angles.asc.sign);
  return mizac(burclar);
}

export function isikGolgeOf(chart: Chart) {
  const b = chart.bodies;
  return isikGolge(LIB.metinler, {
    gunes: b.sun.sign,
    ay: b.moon.sign,
    yukselen: chart.timeKnown ? chart.angles.asc.sign : undefined,
    merkur: b.mercury.sign,
    venus: b.venus.sign,
    mars: b.mars.sign,
    jupiter: b.jupiter.sign,
  });
}

export type AlanId = 'ask' | 'is' | 'dostluk';
export const isAlanId = (s: string): s is AlanId => s === 'ask' || s === 'is' || s === 'dostluk';

export function alanlarOf(chart: Chart) {
  const b = chart.bodies;
  return alanlar({
    venus: b.venus.sign,
    gunes: b.sun.sign,
    ay: b.moon.sign,
    mcLon: chart.timeKnown ? chart.angles.mc.lon : undefined,
    ev11Lon: chart.timeKnown ? chart.houses.cusps[10] : undefined,
  }) as ({ id: AlanId; burc: string; kaynak: string; ad: string; kisa: string; metin: string; ipucu: string })[];
}
