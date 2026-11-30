/**
 * Doğum bilgisinin saf kısmı (telefon depolamasına ve motora bağlı değil; testler doğrudan okur):
 * tip, biçimleme, eski kayıtları okuma ve motor girdisi. birth.ts hepsini yeniden dışa verir.
 */
import type { ChartInput } from '../engine';
import { CITIES, sehir, sehirEtiketi, type CityKey } from './cities';
import { yerelOfset } from './saat-dilimi';

export type BirthInfo = {
  name: string;
  /** Kullanıcı adı (@ olmadan), data/kullanici-adi.ts kuralları. Uyum kişilerinde yok. */
  kullaniciAdi?: string;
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

/** "14 Mart 1994, 06:45, İstanbul" / "…, Köln, Almanya" (tasarım kuralı: virgülle) */
export function birthLine(b: BirthInfo) {
  return [formatDateTR(b.date), b.time, sehirEtiketi(b.city)].join(', ');
}

export const MIN_YEAR = 1910;
export const MAX_YEAR = 2100;
export function validDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const y = +v.slice(0, 4);
  return y >= MIN_YEAR && y <= MAX_YEAR;
}

/**
 * Motor girdisi. Yurt dışı şehirde (tz var) UTC ofseti o tarihteki yerel saatten hesaplanır;
 * Türkiye'de ofset verilmez, motor Türkiye kurallarını (yaz/kış saati geçmişi) uygular.
 */
export function chartInput(b: BirthInfo): ChartInput {
  const [year, month, day] = b.date.split('-').map(Number);
  const [hour, minute] = b.time.split(':').map(Number);
  const { lat, lon, tz } = sehir(b.city);
  const input: ChartInput = { year, month, day, hour, minute, lat, lon, timeKnown: b.timeKnown !== false };
  if (tz) input.utcOffsetMinutes = yerelOfset(tz, year, month, day, hour, minute);
  return input;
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
  return {
    name: String(o.name ?? ''),
    ...(typeof o.kullaniciAdi === 'string' && o.kullaniciAdi ? { kullaniciAdi: o.kullaniciAdi } : {}),
    date,
    time,
    city: city as CityKey,
    ...(known && o.timeKnown !== false ? {} : { timeKnown: false }),
  };
}

