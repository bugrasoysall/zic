// Zodia · Uyum ekranı metin ve hesap yardımcıları. İçerik: content/uyum.tr.json (bu paket).
import U from '../../../content/uyum.tr.json';

export type Element = 'ates' | 'toprak' | 'hava' | 'su';
const EL: Record<string, Element> = { 'Koç': 'ates', 'Aslan': 'ates', 'Yay': 'ates', 'Boğa': 'toprak', 'Başak': 'toprak', 'Oğlak': 'toprak', 'İkizler': 'hava', 'Terazi': 'hava', 'Kova': 'hava', 'Yengeç': 'su', 'Akrep': 'su', 'Balık': 'su' };
const SIRA: Element[] = ['ates', 'toprak', 'hava', 'su'];
const BURCLAR = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];
const doldur = (s: string, ad: string) => s.replace(/\{ad\}/g, ad);

/** Güneş burçlarının element çiftine göre alt başlık, özet ve "Birlikte sorun" sorusu. */
export function ciftMetni(gunesA: string, gunesB: string) {
  const k = [EL[gunesA], EL[gunesB]].sort((a, b) => SIRA.indexOf(a) - SIRA.indexOf(b)).join('-');
  return (U as any).elementCifti[k] as { altBaslik: string; ozet: string; birlikteSorun: string };
}

/** Kategori açıklaması. id: duygusal | iletisim | tutku. Eşikler: 0–49 düşük, 50–74 orta, 75+ yüksek. */
export function kategoriMetni(id: 'duygusal' | 'iletisim' | 'tutku', deger: number, ad: string) {
  const K = (U as any).kategoriler[id];
  const bant = deger >= 75 ? 'yuksek' : deger >= 50 ? 'orta' : 'dusuk';
  return doldur(K[bant], ad);
}
/** compat.ts cats[] adlarını kategori id'sine eşler. */
export const KATEGORI_ID: Record<string, 'duygusal' | 'iletisim' | 'tutku'> = { 'Duygusal bağ': 'duygusal', 'İletişim': 'iletisim', 'Tutku': 'tutku' };
export const KATEGORI_RENK = { duygusal: '#E6FF2B', iletisim: '#9D6BFF', tutku: '#FF6A3D' };

type Gez = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars';
const KISISEL: Gez[] = ['sun', 'moon', 'mercury', 'venus', 'mars'];
const UYUMLU = new Set(['trine', 'sextile']);
const ZORLU = new Set(['square', 'opposition']);
/** Kavuşum: Venüs, Ay veya Jüpiter içeriyorsa uyumlu; Mars veya Satürn içeriyorsa zorlu; diğer durumda uyumlu. */
function tur(aspect: string, a: Gez, b: Gez): 'uyumlu' | 'zorlu' | null {
  if (UYUMLU.has(aspect)) return 'uyumlu';
  if (ZORLU.has(aspect)) return 'zorlu';
  if (aspect === 'conjunction') return a === 'mars' || b === 'mars' ? 'zorlu' : 'uyumlu';
  return null;
}
/**
 * "Sizi güçlendirenler" ve "Özen isteyenler" maddeleri.
 * baglantilar: iki harita arası açılar; a = senin gezegenin, b = onun gezegeni, aspect İngilizce motor adı, orb derece.
 */
export function baglantiMaddeleri(baglantilar: { a: Gez; b: Gez; aspect: string; orb: number }[], ad: string) {
  const B = (U as any).baglanti;
  const uygun = baglantilar.filter((x) => KISISEL.includes(x.a) && KISISEL.includes(x.b)).sort((x, y) => x.orb - y.orb);
  const out = { guclendiren: [] as { baslik: string; cumle: string }[], ozen: [] as { baslik: string; cumle: string }[] };
  for (const x of uygun) {
    const t = tur(x.aspect, x.a, x.b); if (!t) continue;
    const liste = t === 'uyumlu' ? out.guclendiren : out.ozen;
    if (liste.length >= 2) continue;
    const sen = B.tema[x.a].sen as string, o = B.tema[x.b].o as string;
    liste.push({ baslik: `${sen[0].toLocaleUpperCase('tr')}${sen.slice(1)} ve onun ${o}`, cumle: doldur(B.cumle[x.a][t], ad) });
  }
  return out;
}

/** Hızlı burç uyumu. elCompat: compat.ts'deki EL_COMPAT tablosu (0–100). */
export function hizliUyum(a: string, b: string, elCompat: Record<string, Record<string, number>>) {
  const ia = BURCLAR.indexOf(a), ib = BURCLAR.indexOf(b);
  let d = Math.abs(ia - ib); d = Math.min(d, 12 - d);
  const duz: Record<number, number> = { 0: 5, 1: -5, 2: 8, 3: -8, 4: 12, 5: -6, 6: 4 };
  const puan = Math.max(20, Math.min(99, Math.round(elCompat[EL[a]][EL[b]] + duz[d])));
  const cift = ciftMetni(a, b);
  const m = (U as any).hizliUyum.mesafe[String(d)];
  return { puan, iliski: m.baslik as string, baslik: cift.altBaslik, paragraflar: [(cift as any).ozetBurc as string, m.metin as string] };
}
