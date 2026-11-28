// Zodia — Döngü illüstrasyonu. Tek dosya, ek kurulum gerektirmez (SVG dosyası import edilmez).
// Kullanım: <SvgXml xml={sahneSvg('saturn','ay','zorlayici','zirvede')} width="100%" height={...} />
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


const KATMAN: Record<string, string> = {
 "faz/alacakaranlik": "<rect width=\"390\" height=\"400\" fill=\"#150A2B\"/><circle cx=\"150\" cy=\"60\" r=\"1.2\" fill=\"#BFAAF2\"/><circle cx=\"230\" cy=\"40\" r=\"1.3\" fill=\"#F5F0FF\"/><circle cx=\"40\" cy=\"120\" r=\"1.2\" fill=\"#BFAAF2\"/><circle cx=\"350\" cy=\"70\" r=\"1.4\" fill=\"#F5F0FF\"/><circle cx=\"190\" cy=\"110\" r=\"1.1\" fill=\"#BFAAF2\"/><rect y=\"176\" width=\"390\" height=\"140\" fill=\"#24134A\"/><rect y=\"236\" width=\"390\" height=\"80\" fill=\"#9D6BFF\"/>",
 "faz/gece": "<rect width=\"390\" height=\"400\" fill=\"#150A2B\"/><circle cx=\"30\" cy=\"150\" r=\"1.4\" fill=\"#F5F0FF\"/><circle cx=\"150\" cy=\"60\" r=\"1.2\" fill=\"#BFAAF2\"/><circle cx=\"60\" cy=\"230\" r=\"1.6\" fill=\"#BFAAF2\"/><circle cx=\"180\" cy=\"240\" r=\"1.1\" fill=\"#F5F0FF\"/><circle cx=\"250\" cy=\"250\" r=\"1.4\" fill=\"#BFAAF2\"/><circle cx=\"350\" cy=\"232\" r=\"1.2\" fill=\"#F5F0FF\"/><circle cx=\"40\" cy=\"110\" r=\"1.2\" fill=\"#BFAAF2\"/><circle cx=\"230\" cy=\"40\" r=\"1.3\" fill=\"#F5F0FF\"/><circle cx=\"330\" cy=\"180\" r=\"1.2\" fill=\"#BFAAF2\"/>",
 "faz/safak": "<rect width=\"390\" height=\"400\" fill=\"#150A2B\"/><circle cx=\"150\" cy=\"60\" r=\"1.2\" fill=\"#BFAAF2\"/><circle cx=\"230\" cy=\"40\" r=\"1.3\" fill=\"#F5F0FF\"/><circle cx=\"40\" cy=\"120\" r=\"1.2\" fill=\"#BFAAF2\"/><circle cx=\"350\" cy=\"70\" r=\"1.4\" fill=\"#F5F0FF\"/><circle cx=\"190\" cy=\"110\" r=\"1.1\" fill=\"#BFAAF2\"/><rect y=\"190\" width=\"390\" height=\"130\" fill=\"#24134A\"/><rect y=\"244\" width=\"390\" height=\"80\" fill=\"#3A2470\"/>",
 "zemin/tepe-arka": "<path d=\"M0 300 C60 270 120 268 190 296 S320 262 390 280 L390 400 L0 400 Z\" fill=\"#24134A\"/>",
 "zemin/tepe-on": "<path d=\"M0 352 C90 326 170 344 240 356 S350 334 390 344 L390 400 L0 400 Z\" fill=\"#150A2B\"/>",
 "manzara/ay": "<path d=\"M92.49 222.15 A40 40 0 1 0 133.27 276.53 A34 34 0 1 1 92.49 222.15 Z\" fill=\"#E6FF2B\"/><path d=\"M70 322 h44 M80 332 h26\" stroke=\"#E6FF2B\" stroke-width=\"3\" stroke-linecap=\"round\"/>",
 "manzara/gunes": "<g stroke=\"#E6FF2B\" stroke-width=\"3\" stroke-linecap=\"round\"><line x1=\"110\" y1=\"226\" x2=\"110\" y2=\"208\"/><line x1=\"66\" y1=\"244\" x2=\"54\" y2=\"232\"/><line x1=\"154\" y1=\"244\" x2=\"166\" y2=\"232\"/><line x1=\"44\" y1=\"280\" x2=\"28\" y2=\"276\"/><line x1=\"176\" y1=\"280\" x2=\"192\" y2=\"276\"/></g><circle cx=\"110\" cy=\"296\" r=\"48\" fill=\"#E6FF2B\"/>",
 "manzara/mars": "<path d=\"M290 288 C 306 308 317 321 312 338 C 308 351 299 356 290 356 C 280 356 268 349 268 336 C 268 323 278 319 280 308 C 287 315 285 323 291 326 C 295 313 291 300 290 288 Z\" fill=\"#E6FF2B\"/>",
 "manzara/mc": "<polygon points=\"140,306 262,148 384,306\" fill=\"#3A2470\"/><polygon points=\"262,148 239,179 251,174 261,188 273,172 285,180\" fill=\"#E6FF2B\"/>",
 "manzara/merkur": "<path d=\"M206 400 C 206 372 262 364 244 338 S 200 306 222 290\" fill=\"none\" stroke=\"#E6FF2B\" stroke-width=\"6\" stroke-linecap=\"round\"/>",
 "manzara/venus": "<line x1=\"300\" y1=\"334\" x2=\"300\" y2=\"348\" stroke=\"#BFAAF2\" stroke-width=\"3\"/><g fill=\"#E6FF2B\"><circle cx=\"300\" cy=\"309\" r=\"11\"/><circle cx=\"312\" cy=\"318\" r=\"11\"/><circle cx=\"308\" cy=\"332\" r=\"11\"/><circle cx=\"292\" cy=\"332\" r=\"11\"/><circle cx=\"288\" cy=\"318\" r=\"11\"/></g><circle cx=\"300\" cy=\"322\" r=\"6\" fill=\"#150A2B\"/>",
 "manzara/yukselen": "<path d=\"M88 296 V252 A26 26 0 0 1 140 252 V296\" fill=\"none\" stroke=\"#E6FF2B\" stroke-width=\"6\" stroke-linecap=\"round\"/>",
 "gezegen/jupiter": "<clipPath id=\"p\"><circle cx=\"0\" cy=\"0\" r=\"100\"/></clipPath><circle cx=\"0\" cy=\"0\" r=\"100\" fill=\"#E8A86B\"/><g clip-path=\"url(#p)\"><rect x=\"-100\" y=\"-62\" width=\"200\" height=\"10\" fill=\"#F3D3A8\"/><rect x=\"-100\" y=\"-42\" width=\"200\" height=\"16\" fill=\"#B8744A\"/><rect x=\"-100\" y=\"-12\" width=\"200\" height=\"10\" fill=\"#F3D3A8\"/><rect x=\"-100\" y=\"8\" width=\"200\" height=\"20\" fill=\"#B8744A\"/><rect x=\"-100\" y=\"38\" width=\"200\" height=\"8\" fill=\"#F3D3A8\"/><rect x=\"-100\" y=\"56\" width=\"200\" height=\"12\" fill=\"#B8744A\"/><ellipse cx=\"30\" cy=\"20\" rx=\"24\" ry=\"13\" fill=\"#F3D3A8\"/><ellipse cx=\"30\" cy=\"20\" rx=\"17\" ry=\"8\" fill=\"#C9604A\"/></g><path d=\"M-100 -100 h200 v200 h-200 Z M-22 -130 a108 108 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#AD7C59\" clip-path=\"url(#p)\"/>",
 "gezegen/mars": "<clipPath id=\"p\"><circle cx=\"0\" cy=\"0\" r=\"100\"/></clipPath><circle cx=\"0\" cy=\"0\" r=\"100\" fill=\"#E8664A\"/><g clip-path=\"url(#p)\"><ellipse cx=\"-5\" cy=\"-90\" rx=\"48\" ry=\"20\" fill=\"#F5F0FF\"/><path d=\"M-70 -10 c25 -22 55 -16 62 5 c5 20 -18 42 -36 50 c-14 6 -32 -25 -26 -55 z\" fill=\"#AE3F2C\"/><ellipse cx=\"38\" cy=\"42\" rx=\"30\" ry=\"10\" transform=\"rotate(-12 38 42)\" fill=\"#C9533A\"/></g><path d=\"M-100 -100 h200 v200 h-200 Z M-22 -130 a108 108 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#AD4C41\" clip-path=\"url(#p)\"/>",
 "gezegen/neptun": "<clipPath id=\"p\"><circle cx=\"0\" cy=\"0\" r=\"100\"/></clipPath><circle cx=\"0\" cy=\"0\" r=\"100\" fill=\"#4E6CF2\"/><g clip-path=\"url(#p)\"><rect x=\"-100\" y=\"-45\" width=\"200\" height=\"10\" fill=\"#6F88F7\"/><rect x=\"-100\" y=\"50\" width=\"200\" height=\"12\" fill=\"#6F88F7\"/><ellipse cx=\"18\" cy=\"12\" rx=\"27\" ry=\"15\" fill=\"#2C3FA0\"/><path d=\"M-12 38 h42 M20 -12 h30\" stroke=\"#E4E9FF\" stroke-width=\"7\" stroke-linecap=\"round\"/></g><path d=\"M-100 -100 h200 v200 h-200 Z M-22 -130 a108 108 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#3E51BA\" clip-path=\"url(#p)\"/>",
 "gezegen/pluton": "<clipPath id=\"p\"><circle cx=\"0\" cy=\"0\" r=\"100\"/></clipPath><circle cx=\"0\" cy=\"0\" r=\"100\" fill=\"#C99A8E\"/><g clip-path=\"url(#p)\"><ellipse cx=\"-62\" cy=\"15\" rx=\"45\" ry=\"22\" fill=\"#8A5F55\"/><path d=\"M18 57 C-37 17 -17 -28 18 -3 C53 -28 73 17 18 57 Z\" fill=\"#F1DCD3\"/></g><path d=\"M-100 -100 h200 v200 h-200 Z M-22 -130 a108 108 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#977272\" clip-path=\"url(#p)\"/><clipPath id=\"pc\"><circle cx=\"145\" cy=\"-75\" r=\"42\"/></clipPath><circle cx=\"145\" cy=\"-75\" r=\"42\" fill=\"#A99CA8\"/><ellipse cx=\"145\" cy=\"-108.6\" rx=\"25.2\" ry=\"13.4\" fill=\"#8A5F55\" clip-path=\"url(#pc)\"/><path d=\"M103 -117 h84 v84 h-84 Z M135.8 -129.6 a45.4 45.4 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#807385\" clip-path=\"url(#pc)\"/>",
 "gezegen/saturn": "<clipPath id=\"p\"><circle cx=\"0\" cy=\"0\" r=\"100\"/></clipPath><path d=\"M-200 0 A200 40 0 0 1 200 0\" transform=\"rotate(-16 0 0)\" fill=\"none\" stroke=\"#F5E6C4\" stroke-width=\"20\"/><path d=\"M-162 0 A162 32 0 0 1 162 0\" transform=\"rotate(-16 0 0)\" fill=\"none\" stroke=\"#C4A46E\" stroke-width=\"22\"/><circle cx=\"0\" cy=\"0\" r=\"100\" fill=\"#E3C58E\"/><g clip-path=\"url(#p)\"><rect x=\"-100\" y=\"-55\" width=\"200\" height=\"14\" fill=\"#F5E6C4\"/><rect x=\"-100\" y=\"32\" width=\"200\" height=\"12\" fill=\"#C4A46E\"/></g><path d=\"M-100 -100 h200 v200 h-200 Z M-22 -130 a108 108 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#A99172\" clip-path=\"url(#p)\"/><path d=\"M-200 0 A200 40 0 0 0 200 0\" transform=\"rotate(-16 0 0)\" fill=\"none\" stroke=\"#F5E6C4\" stroke-width=\"20\"/><path d=\"M-162 0 A162 32 0 0 0 162 0\" transform=\"rotate(-16 0 0)\" fill=\"none\" stroke=\"#C4A46E\" stroke-width=\"22\"/>",
 "gezegen/uranus": "<clipPath id=\"p\"><circle cx=\"0\" cy=\"0\" r=\"100\"/></clipPath><path d=\"M0 -155 A20 155 0 0 0 0 155\" transform=\"rotate(8 0 0)\" fill=\"none\" stroke=\"#C9F1EE\" stroke-width=\"5\"/><path d=\"M0 -138 A17 138 0 0 0 0 138\" transform=\"rotate(8 0 0)\" fill=\"none\" stroke=\"#C9F1EE\" stroke-width=\"5\"/><circle cx=\"0\" cy=\"0\" r=\"100\" fill=\"#8EDBD6\"/><g clip-path=\"url(#p)\"><circle cx=\"-55\" cy=\"-10\" r=\"60\" fill=\"#D2F4F1\"/></g><path d=\"M-100 -100 h200 v200 h-200 Z M-22 -130 a108 108 0 1 0 .01 0 Z\" fill-rule=\"evenodd\" fill=\"#6CA0A6\" clip-path=\"url(#p)\"/><path d=\"M0 -155 A20 155 0 0 1 0 155\" transform=\"rotate(8 0 0)\" fill=\"none\" stroke=\"#C9F1EE\" stroke-width=\"5\"/><path d=\"M0 -138 A17 138 0 0 1 0 138\" transform=\"rotate(8 0 0)\" fill=\"none\" stroke=\"#C9F1EE\" stroke-width=\"5\"/>"
};

/** Bir sahnenin tam SVG metni (390×400 tuval). uid: aynı ekranda birden fazla sahne varsa farklı bir değer ver. */
export function sahneSvg(g: Gezegen, n: Nokta, grup: Grup, faz: Faz, uid: string = 's'): string {
  const { x, y, yaricap } = yerlesim(g, n, grup);
  const m = MANZARA[n].katman;
  const manz = KATMAN['manzara/' + n];
  const gez = KATMAN['gezegen/' + g].replace(/id="p(c?)"/g, `id="${uid}p$1"`).replace(/url\(#p(c?)\)/g, `url(#${uid}p$1)`);
  const s = yaricap / 100;
  const parcalar = [
    KATMAN['faz/' + FAZ_ARKAPLAN[faz]],
    `<g transform="translate(${x} ${y}) scale(${s})">${gez}</g>`,
    m === 'arka' ? manz : '',
    KATMAN['zemin/tepe-arka'],
    m === 'orta' ? manz : '',
    KATMAN['zemin/tepe-on'],
    m === 'on' ? manz : '',
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 390 400" width="390" height="400">${parcalar.join('')}</svg>`;
}
