// Zodia · Uyum görselleri (SvgXml). Skor ve burç ikonları SVG'nin üstüne RN ile yerleştirilir (Figma 38:328, 39:334).
const C = { bg: '#150A2B', accent: '#E6FF2B', accent2: '#9D6BFF', ink: '#5B2BD9', muted: '#BFAAF2', line: '#3A2470' };
const parilti = (x: number, y: number, s: number, c: string) => `<path transform="translate(${x} ${y}) scale(${s})" d="M7 0.5 C7.6 5 9 6.4 13.5 7 C9 7.6 7.6 9 7 13.5 C6.4 9 5 7.6 0.5 7 C5 6.4 6.4 5 7 0.5Z" fill="${c}"/>`;

/** Rapor üstü (390×300). Daireler: sol (165,170) sağ (225,170) r=92. Skor kesişimin ortasında (195,~164), "%" sarı 32 px, rakam beyaz 52 px, altında "uyum" 12 px.
 *  Burç ikonları 40 px: sol x=87, sağ x=263, y=150, renk bg. */
export function raporVennSvg(): string {
  return `<svg width="390" height="300" viewBox="0 0 390 300"><rect width="390" height="300" fill="${C.bg}"/>`
    + [[40, 60, 1.3], [350, 44, 1.2], [200, 24, 1.2], [110, 70, 1]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.muted}"/>`).join('')
    + `<clipPath id="vl"><circle cx="165" cy="170" r="92"/></clipPath><circle cx="165" cy="170" r="92" fill="${C.accent}"/><circle cx="225" cy="170" r="92" fill="${C.accent2}"/><circle cx="225" cy="170" r="92" fill="${C.ink}" clip-path="url(#vl)"/>`
    + parilti(300, 74, 1.4, C.accent) + parilti(60, 92, 1, C.accent2) + parilti(334, 262, 0.9, C.accent2) + parilti(40, 272, 1.2, C.accent) + `</svg>`;
}
/** Hızlı uyum mini Venn (240×150). Daireler (100,75) ve (140,75) r=70. Skor: "%" 20 px, rakam 38 px. İkonlar 30 px: x=42 ve x=168, y=60. */
export function miniVennSvg(): string {
  return `<svg width="240" height="150" viewBox="0 0 240 150"><clipPath id="vq"><circle cx="100" cy="75" r="70"/></clipPath><circle cx="100" cy="75" r="70" fill="${C.accent}"/><circle cx="140" cy="75" r="70" fill="${C.accent2}"/><circle cx="140" cy="75" r="70" fill="${C.ink}" clip-path="url(#vq)"/></svg>`;
}
/** Kişi kartındaki skor halkası (72 px). sari: en uyumlu kişinin sarı kartı. */
export function skorHalkaSvg(skor: number, sari: boolean, size = 72): string {
  const h = size / 2, r = h - 6, cir = 2 * Math.PI * r, p = Math.max(0.04, Math.min(1, skor / 100));
  const iz = sari ? `stroke="${C.bg}" stroke-opacity="0.14"` : `stroke="${C.line}"`;
  return `<svg width="${size}" height="${size}"><circle cx="${h}" cy="${h}" r="${r}" fill="none" ${iz} stroke-width="5"/><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${sari ? C.bg : C.accent2}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(cir * p).toFixed(1)} ${cir.toFixed(1)}" transform="rotate(-90 ${h} ${h})"/></svg>`;
}
/** Kategori ikonları (18 px). */
export const KATEGORI_IKON = {
  duygusal: (c: string) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6"><path d="M9 3a8.5 8.5 0 1 0 12 12A7 7 0 1 1 9 3z"/></svg>`,
  iletisim: (c: string) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>`,
  tutku: (c: string) => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.6" stroke-linejoin="round"><path d="M12 21c-4 0-6.5-2.8-6.5-6.3 0-3.9 3.5-5.6 3.5-9.7 2.7 1.6 4 3.6 4 5.7 1-.7 1.6-1.8 1.8-3.2 2 1.9 3.7 4.6 3.7 7.2 0 3.5-2.5 6.3-6.5 6.3z"/></svg>`,
};
