/**
 * Kullanıcı adı kuralları (Figma 9a ve 3 · Doğum bilgileri).
 * 3–20 karakter; küçük harf, rakam, nokta ve alt çizgi. Türkçe harfler yazarken Latin karşılığına çevrilir.
 * Nokta ya da alt çizgiyle başlayıp bitemez, iki nokta yan yana gelemez.
 * Uygunluğu (başkası almış mı) hesap açılınca sunucu kontrol eder; burada yalnız biçim denetlenir.
 */
const CEVIR: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', i: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };

export const KULLANICI_ADI_EN_AZ = 3;
export const KULLANICI_ADI_EN_COK = 20;

/** Yazılırken temizler: başındaki @ atılır, küçük harfe çevrilir, Türkçe harfler sadeleşir, izin verilmeyenler atılır. */
export function kullaniciAdiYaz(girdi: string): string {
  return girdi
    .replace(/^@+/, '')
    .toLocaleLowerCase('tr-TR')
    .split('')
    .map((c) => CEVIR[c] ?? c)
    .join('')
    .replace(/\s+/g, '.')
    .replace(/[^a-z0-9._]/g, '')
    .replace(/\.{2,}/g, '.')
    .slice(0, KULLANICI_ADI_EN_COK);
}

/** Hata metni ya da null (geçerli). */
export function kullaniciAdiHatasi(ad: string): string | null {
  if (!ad) return 'Bir kullanıcı adı seç.';
  if (ad.length < KULLANICI_ADI_EN_AZ) return 'En az 3 karakter olmalı.';
  if (/^[._]|[._]$/.test(ad)) return 'Nokta ya da alt çizgiyle başlayıp bitemez.';
  if (AYRILMIS.has(ad)) return 'Bu ad kullanılamaz, başka bir ad dene.';
  return null;
}

/** Addan öneri: "Deniz Kaya" → "deniz.kaya". Kullanıcı alanı elle değiştirene kadar önerilir. */
export function kullaniciAdiOner(isim: string): string {
  const s = kullaniciAdiYaz(isim.trim()).replace(/^[._]+|[._]+$/g, '');
  return s.length >= KULLANICI_ADI_EN_AZ ? s : '';
}

const AYRILMIS = new Set(['zic', 'zodia', 'admin', 'destek', 'yardim', 'support', 'help', 'root', 'sistem', 'resmi', 'official', 'app']);
