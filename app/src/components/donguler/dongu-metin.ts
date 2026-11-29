// Zodia · Döngüler ekranı Türkçe metin yardımcıları.
// Gezegen anahtarları ve nokta anahtarları motorun (data/transits.ts) kullandıklarıyla eşlenmeli.

export const GEZEGEN: Record<string, string> = { jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptun: 'Neptün', pluton: 'Plüton', mars: 'Mars' };
const YONELME: Record<string, string> = { gunes: "Güneş'ine", ay: "Ay'ına", yukselen: "Yükselen'ine", mc: "MC'ne", merkur: "Merkür'üne", venus: "Venüs'üne", mars: "Mars'ına" };
const BELIRTME: Record<string, string> = { gunes: "Güneş'ini", ay: "Ay'ını", yukselen: "Yükselen'ini", mc: "MC'ni", merkur: "Merkür'ünü", venus: "Venüs'ünü", mars: "Mars'ını" };
const TAMLAYAN: Record<string, string> = { gunes: "Güneş'inin", ay: "Ay'ının", yukselen: "Yükselen'inin", mc: "MC'nin", merkur: "Merkür'ünün", venus: "Venüs'ünün", mars: "Mars'ının" };
export const NOKTA: Record<string, string> = { gunes: 'Güneş', ay: 'Ay', yukselen: 'Yükselen', mc: 'MC', merkur: 'Merkür', venus: 'Venüs', mars: 'Mars' };
const SAYI = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi'];
const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

/** Kartın tek satırlık açıklaması: "Satürn, Ay'ına kavuşuyor" / "Uranüs, Mars'ını zorluyor" / "Plüton, Yükselen'ini destekliyor" */
export function kisaSatir(gezegen: string, grup: 'kavusum' | 'zorlayici' | 'destekleyici', nokta: string): string {
  const g = GEZEGEN[gezegen];
  if (grup === 'kavusum') return `${g}, ${YONELME[nokta]} kavuşuyor`;
  return `${g}, ${BELIRTME[nokta]} ${grup === 'zorlayici' ? 'zorluyor' : 'destekliyor'}`;
}

/** "22 May 2026" */
export const tarih = (d: Date) => `${d.getDate()} ${AY[d.getMonth()]} ${d.getFullYear()}`;
/** Dalga etiketi: bu yılsa "5 Tem", değilse "12 Mar 2027" */
export const kisaTarih = (d: Date, bugun: Date) => `${d.getDate()} ${AY[d.getMonth()]}` + (d.getFullYear() === bugun.getFullYear() ? '' : ` ${d.getFullYear()}`);

/** Halkadaki sayı + birim. Etkin: bitişe kalan; yaklaşan: başlangıca kalan. 60 günden fazlaysa ay. */
export function geriSayim(aktif: boolean, gun: number): { sayi: string; birim: string } {
  const ay = gun > 60;
  return { sayi: String(ay ? Math.round(gun / 30.4) : gun), birim: `${ay ? 'ay' : 'gün'} ${aktif ? 'kaldı' : 'sonra'}` };
}

/** Dalganın üstündeki cümle. */
export function dalgaCumlesi(gezegen: string, nokta: string, n: number): string {
  const g = GEZEGEN[gezegen];
  if (n <= 1) return `${g}, ${TAMLAYAN[nokta]} üzerinden bir kez geçiyor.`;
  return `${g} ileri geri hareketiyle ${TAMLAYAN[nokta]} üzerinden ${SAYI[n] ?? n} kez geçiyor.`;
}
