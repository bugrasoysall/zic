/**
 * Tarih/saat seçici ile uygulama arasındaki değer dönüşümü.
 *
 * KURAL: Kullanıcının girdiği saat ekranda ve kayıtta olduğu gibi kalır ("SS:DD" ve "YYYY-AA-GG" metni).
 * Saat dilimi ve yaz/kış saati dönüşümü YALNIZCA hesap motorunda (engine/zodia-engine.js) yapılır.
 *
 * Seçici bir JavaScript Date nesnesiyle çalışmak zorunda. Bu yüzden Date'i UTC'de kurup UTC'de okuyoruz
 * ve seçiciye timeZoneName="UTC" veriyoruz: UTC'nin yaz saati yok, tarihçesi yok, telefonun saat
 * dilimine bakmıyor. (Eski hata: yerel saatle 2000 tarihli Date kuruluyordu; Türkiye 2000'de UTC+2,
 * bugün UTC+3. Telefonun saat çarkı ile JS motoru farklı ofset uygulayınca 00:50 → 01:50 oluyordu.)
 *
 * Bu dosyanın hiçbir bağımlılığı yok; test/time.test.ts doğrudan Node ile çalıştırır.
 */

export const PICKER_TIME_ZONE = 'UTC';

const pad = (n: number) => String(n).padStart(2, '0');

/** "06:45" → seçiciye verilecek Date (UTC çerçevesinde 06:45) */
export function timeValueToPickerDate(v: string): Date {
  const [h, m] = v.split(':').map(Number);
  return new Date(Date.UTC(2000, 0, 1, h, m));
}

/** Seçiciden gelen Date → "06:45" */
export function pickerDateToTimeValue(d: Date): string {
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** "1994-03-14" → seçiciye verilecek Date (UTC çerçevesinde o günün öğlesi) */
export function dateValueToPickerDate(v: string): Date {
  const [y, m, d] = v.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d, 12, 0));
}

/** Seçiciden gelen Date → "1994-03-14" */
export function pickerDateToDateValue(d: Date): string {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/** Bugünün tarihi (cihazın takvimine göre), seçici çerçevesinde — en geç seçilebilecek doğum günü. */
export function todayPickerDate(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 12, 0));
}
