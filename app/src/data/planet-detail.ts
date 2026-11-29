/**
 * Gezegen detay sayfası verisi (Figma 29:224). Metinler content/kisilik.tr.json'dan (DEĞİŞTİRİLMEZ),
 * anahtar `${katman}.${burc}`. Uranüs, Neptün, Plüton için kütüphanede metin yok: PLANET_INFO kullanılır
 * ve Güçlü yanlar / Gölge bölümleri gizlenir (BENIOKU).
 */
import library from '../../../content/kisilik.tr.json';
import { burcOf } from '../components/burc';
import type { Body, BodyKey, Chart } from '../engine';
import { LOC, PLANET_INFO } from './content';
import type { LayerText, PersonalityLibrary } from './personality';

const LIB = library as PersonalityLibrary;

export type DetailKey = Exclude<BodyKey, 'northNode'> | 'asc';

const KATMAN: Partial<Record<DetailKey, string>> = {
  sun: 'gunes', moon: 'ay', asc: 'yukselen', mercury: 'merkur', venus: 'venus', mars: 'mars', jupiter: 'jupiter', saturn: 'saturn',
};
// "Satürn'ü derinlemesine oku" / "Satürn'ün senin haritandaki…"
const BELIRTME: Record<DetailKey, string> = {
  sun: "Güneş'i", moon: "Ay'ı", asc: "Yükselen'i", mercury: "Merkür'ü", venus: "Venüs'ü", mars: "Mars'ı",
  jupiter: "Jüpiter'i", saturn: "Satürn'ü", uranus: "Uranüs'ü", neptune: "Neptün'ü", pluto: "Plüton'u",
};
const TAMLAYAN: Record<DetailKey, string> = {
  sun: "Güneş'in", moon: "Ay'ın", asc: "Yükselen'in", mercury: "Merkür'ün", venus: "Venüs'ün", mars: "Mars'ın",
  jupiter: "Jüpiter'in", saturn: "Satürn'ün", uranus: "Uranüs'ün", neptune: "Neptün'ün", pluto: "Plüton'un",
};

export const isDetailKey = (k: string): k is DetailKey => k in BELIRTME;

/** Burç içindeki derece: "5°" */
export const signDegree = (lon: number) => `${Math.floor((((lon % 360) + 360) % 360) % 30)}°`;

/** İlk cümle (kartta kısa metin; dokununca tamamı açılır). */
export const firstSentence = (s: string) => {
  const m = s.match(/^.*?[.!?](\s|$)/);
  return (m ? m[0] : s).trim();
};

export type PlanetDetail = {
  key: DetailKey;
  name: string;
  sign: string;
  house: number;
  lon: number;
  retrograde: boolean;
  title: string; // "Satürn Balık'ta"
  text: LayerText | null; // kütüphane metni (yoksa null)
  fallback: { what: string; in: string } | null; // Uranüs, Neptün, Plüton
  premiumTitle: string;
  premiumText: string;
};

export function planetDetail(chart: Chart, key: DetailKey): PlanetDetail {
  const b: Pick<Body, 'name' | 'sign' | 'lon'> & { house: number; retrograde: boolean } =
    key === 'asc'
      ? { name: 'Yükselen', sign: chart.angles.asc.sign, lon: chart.angles.asc.lon, house: 1, retrograde: false }
      : chart.bodies[key];
  const katman = KATMAN[key];
  const text = katman ? (LIB.metinler[`${katman}.${burcOf(b.sign)}`] ?? null) : null;
  const info = key !== 'asc' && !text ? PLANET_INFO[key] : undefined;
  return {
    key,
    name: b.name,
    sign: b.sign,
    house: b.house,
    lon: b.lon,
    retrograde: b.retrograde,
    title: `${b.name} ${LOC[b.sign]}`,
    text,
    fallback: info ? { what: info.what, in: info.in(b.sign) } : null,
    premiumTitle: `${BELIRTME[key]} derinlemesine oku`,
    premiumText: `${TAMLAYAN[key]} senin haritandaki öteki gezegenlerle ilişkisi, ${b.house}. evdeki anlamı ve şu anki döngülerle bağı, sana özel bir okumada.`,
  };
}
