// Hayatın alanları ikonları (ince çizgi, accent). Kartta 26 px, detay sayfasında 48 px (96 px surface daire içinde).
const A = '#E6FF2B';
export const ALAN_IKON: Record<'ask' | 'is' | 'dostluk', (size: number) => string> = {
  ask: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${A}" stroke-width="${s > 30 ? 1.4 : 1.6}" stroke-linejoin="round"><path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>`,
  is: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${A}" stroke-width="${s > 30 ? 1.4 : 1.6}" stroke-linejoin="round"><path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/></svg>`,
  dostluk: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${A}" stroke-width="${s > 30 ? 1.4 : 1.6}" stroke-linecap="round"><circle cx="8.5" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 19c.6-3 2.8-4.6 5.5-4.6S13.4 16 14 19M13 15.2c.9-.5 1.9-.8 3-.8 2.7 0 4.9 1.6 5.5 4.6"/></svg>`,
};
