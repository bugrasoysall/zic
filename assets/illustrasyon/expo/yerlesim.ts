// Zodia — Döngü illüstrasyonu yerleşim kuralı.
// Python referansıyla birebir aynı sonucu verir; sahneler.json bu fonksiyonun çıktısıdır.
export type Gezegen = 'jupiter'|'saturn'|'uranus'|'neptun'|'pluton'|'mars';
export type Nokta = 'gunes'|'ay'|'yukselen'|'mc'|'merkur'|'venus'|'mars';
export type Grup = 'kavusum'|'zorlayici'|'destekleyici';
export type Faz = 'yaklasiyor'|'zirvede'|'cozuluyor';

export const TUVAL = { genislik: 390, yukseklik: 400 };
export const FAZ_ARKAPLAN: Record<Faz, 'safak'|'gece'|'alacakaranlik'> = { yaklasiyor: 'safak', zirvede: 'gece', cozuluyor: 'alacakaranlik' };
// Manzara öğesinin katmanı: arka = arka tepeden önce, orta = iki tepe arası, on = ön tepeden sonra
export const MANZARA: Record<Nokta, { katman: 'arka'|'orta'|'on'; odak: [number, number]; xAraligi: [number, number] }> = {
  gunes: { katman: 'arka', odak: [110, 208], xAraligi: [28, 192] },
  ay: { katman: 'arka', odak: [96, 222], xAraligi: [56, 136] },
  mc: { katman: 'arka', odak: [262, 148], xAraligi: [140, 384] },
  yukselen: { katman: 'orta', odak: [114, 226], xAraligi: [85, 143] },
  merkur: { katman: 'on', odak: [222, 290], xAraligi: [200, 265] },
  venus: { katman: 'on', odak: [300, 298], xAraligi: [276, 324] },
  mars: { katman: 'on', odak: [290, 288], xAraligi: [266, 314] },
};
export const YARICAP: Record<Gezegen, number> = { jupiter: 68, saturn: 66, uranus: 50, neptun: 56, pluton: 30, mars: 34 };
const YATAY: Partial<Record<Gezegen, number>> = { saturn: 1.6, pluton: 1.9 };   // halka / Charon taşması
const ASAGI: Partial<Record<Gezegen, number>> = { uranus: 1.55, saturn: 0.95 };
const YUKARI: Partial<Record<Gezegen, number>> = { uranus: 1.55, saturn: 0.95, pluton: 1.2 };

function ustSinir(n: Nokta, a: number, b: number): number {
  const [lo, hi] = MANZARA[n].xAraligi; const [px, top] = MANZARA[n].odak;
  if (b < lo || a > hi) return 262;               // altta yalnızca tepeler var
  if (n === 'mc') { const x = Math.min(Math.max(px, a), b); return Math.min(262, 148 + Math.abs(x - 262) * 158 / 122); }
  return top;
}

/** Gezegenin merkezi (x, y) ve yarıçapı. Gezegen SVG'si yarıçap 100 ile çizildi: ölçek = yaricap / 100. */
export function yerlesim(g: Gezegen, n: Nokta, grup: Grup): { x: number; y: number; yaricap: number } {
  const [px, top] = MANZARA[n].odak; let r = YARICAP[g];
  const hf = YATAY[g] ?? 1, vd = ASAGI[g] ?? 1, vu = YUKARI[g] ?? 1;
  let x: number, y: number;
  if (grup === 'kavusum') { x = px; y = 0; }
  else if (grup === 'zorlayici') { x = 390 - px; y = 118; }
  else { x = px < 195 ? px + 120 : px - 120; y = 146; }
  const sik = () => { x = Math.min(Math.max(x, hf * r + 10), 390 - hf * r - 10); };
  sik();
  if (grup === 'kavusum') y = ustSinir(n, x - hf * r, x + hf * r) - 20 - vd * r;
  for (let i = 0; i < 3; i++) {
    const limit = ustSinir(n, x - hf * r, x + hf * r) - 20;
    const tavan = x - hf * r < 140 ? 104 : 24;    // 104: geri butonunun altı
    if (y + vd * r > limit) y = limit - vd * r;
    if (y - vu * r < tavan) {
      r = Math.max(24, Math.min(r, (limit - tavan) / (vd + vu))); y = tavan + vu * r;
      if (y + vd * r > limit) y = limit - vd * r;
    }
    sik();
  }
  const yuv = (v: number) => Math.round(v * 10) / 10;
  return { x: yuv(x), y: yuv(y), yaricap: yuv(r) };
}
