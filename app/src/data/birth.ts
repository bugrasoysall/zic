/**
 * Doğum bilgileri: şehir listesi, kayıt (cihazda) ve haritaya çeviri.
 * index.html'deki CITIES / chartFromInputs / zodia_chart ile aynı mantık.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Engine, { type Chart } from '../engine';

export type CityKey = keyof typeof CITIES;

/** Şehir merkezleri (enlem, boylam). Saat dilimi motor tarafından Türkiye kurallarına göre bulunur. */
export const CITIES = {
  Istanbul: { label: 'İstanbul', lat: 41.0082, lon: 28.9784 },
  Ankara: { label: 'Ankara', lat: 39.9334, lon: 32.8597 },
  Izmir: { label: 'İzmir', lat: 38.4192, lon: 27.1287 },
  Antalya: { label: 'Antalya', lat: 36.8969, lon: 30.7133 },
  Bursa: { label: 'Bursa', lat: 40.1885, lon: 29.061 },
  Adana: { label: 'Adana', lat: 37.0, lon: 35.3213 },
  Gaziantep: { label: 'Gaziantep', lat: 37.0662, lon: 37.3833 },
  Konya: { label: 'Konya', lat: 37.8667, lon: 32.4833 },
  Kayseri: { label: 'Kayseri', lat: 38.7312, lon: 35.4787 },
  Trabzon: { label: 'Trabzon', lat: 41.0015, lon: 39.7178 },
  Samsun: { label: 'Samsun', lat: 41.2867, lon: 36.33 },
  Other: { label: 'Diğer (Türkiye ortası)', lat: 39.0, lon: 35.0 },
} as const;

export type BirthInfo = {
  name: string;
  date: string; // YYYY-AA-GG
  time: string; // SS:DD
  city: CityKey;
  /** false: eski sitede saat boş bırakılmış (12:00 varsayıldı). Uygulamanın formu saati her zaman ister. */
  timeKnown?: boolean;
};

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];


/** "1994-03-14" → "14 Mart 1994" */
export function formatDateTR(v: string) {
  const [y, m, d] = v.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

/** "14 Mart 1994, 06:45, İstanbul" (tasarım kuralı: virgülle) */
export function birthLine(b: BirthInfo) {
  return [formatDateTR(b.date), b.time, CITIES[b.city].label].join(', ');
}

export const MIN_YEAR = 1910;
export const MAX_YEAR = 2100;
export function validDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const y = +v.slice(0, 4);
  return y >= MIN_YEAR && y <= MAX_YEAR;
}

export function chartFromBirth(b: BirthInfo): Chart {
  const [year, month, day] = b.date.split('-').map(Number);
  const [hour, minute] = b.time.split(':').map(Number);
  const { lat, lon } = CITIES[b.city];
  return Engine.computeChart({ year, month, day, hour, minute, lat, lon, timeKnown: b.timeKnown !== false });
}

// ── Kayıt: yalnızca bu cihazda. Harita her açılışta yeniden hesaplanır. ──
const KEY = 'zodia_chart';

export async function saveBirth(b: BirthInfo) {
  await AsyncStorage.setItem(KEY, JSON.stringify({ ...b, engine: Engine.VERSION }));
}

/**
 * Kayıttan BirthInfo üretir. Eski web sitesinin (index.html) biçimini de okur:
 * { name, dateV, timeV, city } — site aynı adreste olduğu için tarayıcı kaydı ortak.
 * Eski sitede saat boş bırakılabiliyordu; o durumda 12:00 (formdaki öneriyle aynı).
 */
export function normalizeBirth(v: unknown): BirthInfo | null {
  if (!v || typeof v !== 'object') return null;
  const o = v as Record<string, unknown>;
  const date = String(o.date ?? o.dateV ?? '');
  const rawTime = String(o.time ?? o.timeV ?? '');
  const known = /^\d{2}:\d{2}$/.test(rawTime);
  const time = known ? rawTime : '12:00';
  const city = String(o.city ?? '');
  if (!validDate(date) || !(city in CITIES)) return null;
  return { name: String(o.name ?? ''), date, time, city: city as CityKey, ...(known && o.timeKnown !== false ? {} : { timeKnown: false }) };
}

export async function loadBirth(): Promise<BirthInfo | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return normalizeBirth(JSON.parse(raw));
  } catch {
    return null;
  }
}
