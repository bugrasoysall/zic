/**
 * Hesap motoru köprüsü.
 * Motorun kendisi repo kökündeki engine/zodia-engine.js — index.html ile ORTAK tek kopya.
 * Düzeltme yaparsan oraya yap; testi: repo kökünde `node engine/test/verify.js`.
 * Bu dosya yalnızca uygulamanın TypeScript tarafına motorun şeklini tanıtır.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const Engine: ZodiaEngine = require('../../../engine/zodia-engine.js');
export default Engine;

/** Premium okumaların girdi paketi (bkz. AnalizPaketi). */
export const analizPaketi = (chart: Chart): AnalizPaketi => Engine.analizPaketi(chart);

export type BodyKey =
  | 'sun' | 'moon' | 'mercury' | 'venus' | 'mars'
  | 'jupiter' | 'saturn' | 'uranus' | 'neptune' | 'pluto' | 'northNode';

export type Body = {
  lon: number; lat: number; speed: number; retrograde: boolean;
  sign: string; signIndex: number; degree: number; house: number; name: string;
};
export type Angle = { lon: number; sign: string; signIndex: number; degree: number };

export type Chart = {
  bodies: Record<BodyKey, Body>;
  angles: { asc: Angle; mc: Angle; dsc: Angle; ic: Angle };
  houses: { system: 'placidus' | 'whole-sign'; cusps: number[] };
  utc: string; utcOffsetMinutes: number; timeKnown: boolean;
};

export type ChartInput = {
  year: number; month: number; day: number; hour?: number; minute?: number;
  lat: number; lon: number; utcOffsetMinutes?: number; timeKnown?: boolean;
};

export type SignPeriod = {
  key: BodyKey; name: string; sign: string; signIndex: number; lon: number; retrograde: boolean;
  start: Date | null; end: Date | null; previousSign: string | null; nextSign: string | null; progress: number | null;
};

export type AspectKey = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition';
export type Aspect = { key: AspectKey; name: string; angle: number; orb: number };

export type TransitGroup = 'kavusum' | 'zorlayici' | 'destekleyici';
export type TransitPhase = 'yaklasiyor' | 'zirvede' | 'cozuluyor';
export type TransitPeriod = {
  planet: BodyKey; planetName: string; point: BodyKey | 'asc' | 'mc'; group: TransitGroup;
  aspect: AspectKey; angle: number; orb: number;
  start: Date; end: Date; entersAt: Date; startEstimated: boolean; endEstimated: boolean;
  passes: number; exacts: Date[]; peakStart: Date; peakEnd: Date;
  status: 'active' | 'upcoming'; phase: TransitPhase; orbNow: number | null; progress: number; score: number;
};

/** Premium okumaların girdisi (analizPaketi). İsim, tarih, saat, şehir ve koordinat içermez. */
export type PaketNokta = Exclude<BodyKey, 'northNode'> | 'asc' | 'mc';
export type AnalizPaketi = {
  zamanBiliniyor: boolean;
  /** 10 gezegen + (saat biliniyorsa) asc, mc. derece burç içi (0–30, 1 ondalık); saat yoksa ev null. */
  yerlesimler: { g: PaketNokta; burc: string; derece: number; ev: number | null; rx: boolean }[];
  /** En güçlü 12 açı, güce göre azalan. guc = 1 − orb / izin verilen orb. Kuşak açıları ve asc–mc yok. */
  acilar: { a: PaketNokta; b: PaketNokta; aci: AspectKey; orb: number; guc: number }[];
  /** 10 gezegen + varsa Yükselen. */
  denge: { element: { su: number; ates: number; toprak: number; hava: number }; nitelik: { oncu: number; sabit: number; degisken: number } };
};

export type ZodiaEngine = {
  analizPaketi(chart: Chart): AnalizPaketi;
  transitPeriods(chart: Chart, date?: Date, opts?: { horizonMonths?: number }): TransitPeriod[];
  ASPECTS: { key: AspectKey; name: string; angle: number }[];
  aspectBetween(a: number, b: number, orb?: number): Aspect | null;
  houseOf(lon: number, cusps: number[]): number;
  VERSION: string;
  SIGNS: string[];
  SIGN_KEYS: string[];
  BODY_NAMES_TR: Record<string, string>;
  computeChart(input: ChartInput): Chart;
  signOf(lon: number): { name: string; index: number; degree: number };
  longitude(key: BodyKey, date: Date): number;
  signPeriod(key: BodyKey, date?: Date): SignPeriod;
  currentCycles(date?: Date): { date: string; sun: SignPeriod; jupiter: SignPeriod; saturn: SignPeriod; northNode: SignPeriod };
  nextSunIngress(signIndex: number, date?: Date): Date | null;
  activeTransits(chart: Chart, date?: Date, orb?: number): unknown[];
  upcomingTransits(chart: Chart, date?: Date, days?: number): unknown[];
  nextRetrograde(key: BodyKey, date?: Date): { key: BodyKey; name: string; start: Date; end: Date; sign: string } | null;
  nextMoonPhase(phase: 0 | 180, date?: Date): { date: Date; sign: string; signIndex: number; lon: number } | null;
};
