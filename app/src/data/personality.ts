/**
 * Kişilik ekranı: content/kisilik.tr.json içerik kütüphanesinden kullanıcının katmanlarını çıkarır.
 * Metinler DEĞİŞTİRİLMEZ, yalnızca okunur. Anahtar "katman.burc" (örn. gunes.koc).
 * Sıra "katmanlar" içindeki sira alanına göre. Dosyada metni olmayan katman gizlenir.
 * Doğum saati bilinmiyorsa Yükselen gösterilmez; yerine "saat gerekiyor" satırı gelir
 * (yalnızca kütüphanede o katmanın metni varsa).
 * Kişisel portre (sentez) Supabase Edge Function ile gelecek; istemci Claude API'yi çağırmaz.
 */
import type { Chart } from '../engine';

export type LayerText = {
  baslik: string;
  ozet: string;
  nasilGorunur: string;
  gucluYanlar: string[];
  golgeTaraf: string[];
  buyumeYonu: string;
  kendineSor: string;
};
type LayerDef = { ad: string; soru: string; aciklama?: string; sira: number; durum?: string; dogumSaatiGerekir?: boolean };
export type PersonalityLibrary = {
  burclar: Record<string, string>;
  katmanlar: Record<string, LayerDef>;
  metinler: Record<string, LayerText>;
};

export type LayerSection =
  | { kind: 'text'; katman: string; ad: string; soru: string; burc: string; text: LayerText }
  | { kind: 'needsTime'; katman: string; ad: string; soru: string };

/** Katman → haritadaki konum */
function signOfLayer(katman: string, chart: Chart): string | null {
  const b = chart.bodies;
  switch (katman) {
    case 'gunes': return b.sun.sign;
    case 'ay': return b.moon.sign;
    case 'yukselen': return chart.angles.asc.sign;
    case 'merkur': return b.mercury.sign;
    case 'venus': return b.venus.sign;
    case 'mars': return b.mars.sign;
    case 'jupiter': return b.jupiter.sign;
    case 'saturn': return b.saturn.sign;
    default: return null;
  }
}

export function personalitySections(lib: PersonalityLibrary, chart: Chart): LayerSection[] {
  // Burç adı (motorun Türkçe adı, örn. "Koç") → anahtar ("koc")
  const signKey: Record<string, string> = {};
  for (const [k, name] of Object.entries(lib.burclar)) signKey[name] = k;

  const layers = Object.entries(lib.katmanlar).sort((a, b) => a[1].sira - b[1].sira);
  const out: LayerSection[] = [];
  for (const [katman, def] of layers) {
    const hasAny = Object.keys(lib.metinler).some((k) => k.startsWith(`${katman}.`));
    if (!hasAny) continue; // bu katmanın metinleri henüz yazılmadı
    if (def.dogumSaatiGerekir && !chart.timeKnown) {
      out.push({ kind: 'needsTime', katman, ad: def.ad, soru: def.soru });
      continue;
    }
    const sign = signOfLayer(katman, chart);
    const key = sign ? signKey[sign] : undefined;
    const text = key ? lib.metinler[`${katman}.${key}`] : undefined;
    if (!sign || !text) continue; // bu burç için metin yok: gizle
    out.push({ kind: 'text', katman, ad: def.ad, soru: def.soru, burc: sign, text });
  }
  return out;
}
