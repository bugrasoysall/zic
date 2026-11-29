// Zodia burç ikonları (Mor Sis). Otomatik üretildi; elle düzenleme.
// A: BurcIkon çizgi seti (renk: currentColor yerine prop). C: BurcRozet.

export type Burc = 'koc' | 'boga' | 'ikizler' | 'yengec' | 'aslan' | 'basak' | 'terazi' | 'akrep' | 'yay' | 'oglak' | 'kova' | 'balik';

export const BURC_ADI: Record<Burc, string> = {koc: 'Koç', boga: 'Boğa', ikizler: 'İkizler', yengec: 'Yengeç', aslan: 'Aslan', basak: 'Başak', terazi: 'Terazi', akrep: 'Akrep', yay: 'Yay', oglak: 'Oğlak', kova: 'Kova', balik: 'Balık'};

export function burcIkonSvg(b: Burc, renk: string, size = 24): string {
  switch (b) {
    case 'koc': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 41 V21 M24 21 C24 11 19 6 13.5 7.5 C8 9 7.5 17 13 18.5 M24 21 C24 11 29 6 34.5 7.5 C40 9 40.5 17 35 18.5"/></g></svg>`;
    case 'boga': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7 C11 17 17 20 24 20 C31 20 37 17 39 7"/><circle cx="24" cy="30" r="10"/></g></svg>`;
    case 'ikizler': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9 Q24 15 39 9 M9 39 Q24 33 39 39 M17.5 12 V36 M30.5 12 V36"/></g></svg>`;
    case 'yengec': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 12.5 C22 7.5 33 8 39.5 15 M34 35.5 C26 40.5 15 40 8.5 33"/><circle cx="14.5" cy="17.5" r="5"/><circle cx="33.5" cy="30.5" r="5"/></g></svg>`;
    case 'aslan': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M19.5 31 C21 23 14 19 14 13 C14 7 19.5 4.5 25 5.5 C31 7 32 14 28.5 20 C24.5 27 25.5 39 33 39.5 C36.5 39.5 38.5 37.5 39.5 34"/><circle cx="13.5" cy="31" r="6"/></g></svg>`;
    case 'basak': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 13 C10 11 12.5 13 12.5 17 V37 M12.5 17 C12.5 11 20.5 11 20.5 17 V37 M20.5 17 C20.5 11 28.5 11 28.5 17 V31 C28.5 39 39 41 39 32 C39 26 33 25 30 31 L25 41"/></g></svg>`;
    case 'terazi': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8 38 H40 M8 30.5 H17 C12.5 26.5 14 14 24 14 C34 14 35.5 26.5 31 30.5 H40"/></g></svg>`;
    case 'akrep': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 13 C10 11 12.5 13 12.5 17 V37 M12.5 17 C12.5 11 20.5 11 20.5 17 V37 M20.5 17 C20.5 11 28.5 11 28.5 17 V33 C28.5 38 32 40 38.5 37 M33.5 33 L38.5 37 L33.5 41"/></g></svg>`;
    case 'yay': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 38 L38 10 M25 10 H38 V23 M14.5 22.5 L25.5 33.5"/></g></svg>`;
    case 'oglak': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11 L13.5 34 L19.5 11 C21 22 24 31 30.5 34.5 C36 37.5 40.5 33 39 28.5 C37.5 24 31 25 30.5 31 C30 38 25 41.5 20 39"/></g></svg>`;
    case 'kova': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20 L13.5 15 L20 20 L26.5 15 L33 20 L40 15 M7 33 L13.5 28 L20 33 L26.5 28 L33 33 L40 28"/></g></svg>`;
    case 'balik': return `<svg width="${size}" height="${size}" viewBox="0 0 48 48"><g transform="translate(4 0) skewX(-9)" fill="none" stroke="${renk}" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7 C20 15 20 33 12 41 M36 7 C28 15 28 33 36 41 M13 24 H35"/></g></svg>`;
  }
}

export function burcRozetSvg(b: Burc, size = 64): string {
  const g = burcIkonSvg(b, '#150A2B', 44).replace('stroke-width="4.4"', 'stroke-width="4.8"');
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64"><path d="M42.60 3.94 A30 30 0 1 0 60.06 21.40 A14 14 0 0 1 42.60 3.94 Z" fill="#E6FF2B"/><circle cx="56" cy="8" r="6" fill="#9D6BFF"/><g transform="translate(9 10)">${g}</g></svg>`;
}
