/**
 * Döngüler: motorun transit dönemlerini onaylı metin kütüphanesiyle eşler.
 * Metinler: repo kökündeki content/transits.tr.json (Buğra onaylı; burada DEĞİŞTİRİLMEZ, yalnız okunur).
 * Anahtar: "gezegen.grup.nokta" — örn. saturn.zorlayici.ay
 */
import library from '../../../content/transits.tr.json';
import Engine, { type Chart, type TransitPeriod, type TransitPhase } from '../engine';
import type { Faz, Gezegen, Grup, Nokta } from '../components/donguler/sahneSvg';
import { AY_KISA, AY_UZUN, DAT } from './content';

export type TransitText = {
  baslik: string;
  tema: string;
  nasilHissettirebilir: string;
  neIcinUygun: string[];
  nelereDikkat: string[];
  kendineSor: string;
};

// Motor anahtarı → JSON anahtarı
const PLANET_KEY: Record<string, string> = { jupiter: 'jupiter', saturn: 'saturn', uranus: 'uranus', neptune: 'neptun', pluto: 'pluton', mars: 'mars' };
const POINT_KEY: Record<string, string> = { sun: 'gunes', moon: 'ay', asc: 'yukselen', mc: 'mc', mercury: 'merkur', venus: 'venus', mars: 'mars' };

export const textKey = (p: Pick<TransitPeriod, 'planet' | 'group' | 'point'>) => `${PLANET_KEY[p.planet]}.${p.group}.${POINT_KEY[p.point]}`;

const TEXTS = library.transitler as Record<string, TransitText>;
export const PHASE_TEXT = library.fazlar as Record<TransitPhase, string>;
export const GROUP_TEXT = library.gruplar as Record<string, string>;
export const PLANET_TEXT = library.gezegenler as Record<string, { ad: string; anlam: string }>;

export type CyclePeriod = TransitPeriod & { key: string; text: TransitText; line: string };

const PHASE_LABEL: Record<TransitPhase, string> = { yaklasiyor: 'Yaklaşıyor', zirvede: 'Zirvede', cozuluyor: 'Çözülüyor' };
export const phaseLabel = (p: TransitPhase) => PHASE_LABEL[p];

/** "Satürn, Ay'ına kavuşum" (Figma'daki "Jüpiter, Güneş'ine üçgen" kalıbı) */
function aspectLine(p: TransitPeriod) {
  const name = Engine.ASPECTS.find((a) => a.key === p.aspect)?.name ?? '';
  return `${p.planetName}, ${DAT[p.point]} ${name.toLocaleLowerCase('tr')}`;
}

/** "Ara 2026" */
export const monthYear = (d: Date) => `${AY_KISA[d.getMonth()]} ${d.getFullYear()}`;

/** 18 aylık dönemler, metinleriyle. Metni olmayan (olmaması gereken) bir anahtar çıkarsa atlanır ve konsola yazılır. */
export function cyclePeriods(chart: Chart, now: Date): CyclePeriod[] {
  const out: CyclePeriod[] = [];
  for (const p of Engine.transitPeriods(chart, now)) {
    const key = textKey(p);
    const text = TEXTS[key];
    if (!text) {
      console.warn(`Döngüler: "${key}" için metin yok`);
      continue;
    }
    out.push({ ...p, key, text, line: aspectLine(p) });
  }
  return out;
}

// ── Detay ekranı ve paylaşılan önbellek ───────────────────────────────

/** Bir dönemin kalıcı kimliği (liste → detay ekranı). Aynı açının iki yönü ve farklı dönemler ayrışır. */
export const periodId = (p: Pick<CyclePeriod, 'key' | 'angle' | 'start'>) => `${p.key}~${p.angle}~${p.start.getTime()}`;

let cache: { key: string; periods: CyclePeriod[] } | null = null;

/** Çıkışta: önceki profilin dönemleri ekranda kalmasın. */
export function donguOnbelleginiTemizle() {
  cache = null;
}

/** Döngüler listesi ve detay ekranı aynı hesabı paylaşır (aynı gün ve aynı doğum bilgisi için bir kez). */
export function getCyclePeriods(birthKey: string, chart: Chart, now: Date): CyclePeriod[] {
  const key = `${birthKey}|${now.toDateString()}`;
  if (cache?.key !== key) cache = { key, periods: cyclePeriods(chart, now) };
  return cache.periods;
}
export const cachedCyclePeriods = (birthKey: string, now: Date) =>
  cache?.key === `${birthKey}|${now.toDateString()}` ? cache.periods : null;

/** İllüstrasyon değerleri transit anahtarından: "saturn.zorlayici.ay" → gezegen, grup, nokta; faz dönemin fazı. */
export function sceneOf(p: CyclePeriod) {
  const [gezegen, grup, nokta] = p.key.split('.') as [Gezegen, Grup, Nokta];
  return { gezegen, grup, nokta, faz: p.phase as Faz };
}

// Kavuşum cümlesi için "-la/-le" hâli: "Satürn, Ay'ınla kavuşuyor"
const INS: Record<string, string> = {
  sun: "Güneş'inle", moon: "Ay'ınla", asc: "Yükselen'inle", mc: 'Tepe Noktanla',
  mercury: "Merkür'ünle", venus: "Venüs'ünle", mars: "Mars'ınla",
};

/** Detay alt satırı: "Satürn, Ay'ına kare açı yapıyor" / kavuşumda "Satürn, Ay'ınla kavuşuyor" */
export function aspectSentence(p: CyclePeriod) {
  if (p.aspect === 'conjunction') return `${p.planetName}, ${INS[p.point]} kavuşuyor`;
  const name = (Engine.ASPECTS.find((a) => a.key === p.aspect)?.name ?? '').toLocaleLowerCase('tr');
  return `${p.planetName}, ${DAT[p.point]} ${name} açı yapıyor`;
}

/** "Mayıs 2026, Nisan 2027" (tasarım kuralı: virgülle) */
export const dateRange = (p: CyclePeriod) => `${AY_UZUN[p.start.getMonth()]} ${p.start.getFullYear()}, ${AY_UZUN[p.end.getMonth()]} ${p.end.getFullYear()}`;
