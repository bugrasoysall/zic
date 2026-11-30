// Zic · Harita ekranı SVG yardımcıları (Mor Sis). SvgXml ile kullan.
// "Doğduğun anın göğü": yatay çizgi = doğu ufku (Yükselen). Noktalı yay = ekliptik (gezegenlerin yolu).
// Güneş ve Ay, Yükselen'e göre ekliptik üzerindeki gerçek yerlerinde çizilir. Ufkun altındakiler kesikli ve soluk.

const C = { bg: '#150A2B', surface: '#24134A', accent: '#E6FF2B', accent2: '#9D6BFF', text: '#F5F0FF', muted: '#BFAAF2' };
export const GOK = { W: 390, H: 340, hy: 240, cx: 195, R: 128 };

/** Ekliptikte Yükselen'den kaç derece yukarıda (0–180 ufkun üstü, 180–360 altı). */
const yukari = (asc: number, lon: number) => ((asc - lon) % 360 + 360) % 360;

/** Bir boylamın göğe yerleştiği nokta. Ufkun altındakiler zemine yakın tutulur. */
export function gokKonum(asc: number, lon: number): { x: number; y: number; ustte: boolean } {
  const d = yukari(asc, lon);
  const a = (Math.PI / 180) * (180 - d);
  const x = GOK.cx + GOK.R * Math.cos(a);
  let y = GOK.hy - GOK.R * Math.sin(a);
  const ustte = d <= 180;
  if (!ustte) y = Math.min(y, GOK.hy + 48);
  return { x, y, ustte };
}

/** Gökyüzü sahnesi (etiketler hariç; etiketleri RN <Text> ile gokKonum'a göre yerleştir). */
export function gokSvg(asc: number, gunesLon: number, ayLon: number): string {
  const { W, H, hy, cx, R } = GOK;
  const g = gokKonum(asc, gunesLon), a = gokKonum(asc, ayLon);
  const dG = yukari(asc, gunesLon);
  const safak = dG < 25 || dG > 335 || (dG > 155 && dG < 205); // Güneş ufka yakınsa şafak/alacakaranlık bandı
  const gunduz = g.ustte && !safak;
  const sky = gunduz ? '#1E1040' : C.bg;
  const stars = gunduz ? '' : [[40,130,1.4],[120,150,1.1],[250,24,1.5],[300,120,1.2],[360,150,1.3],[270,170,1],[170,110,1.2],[340,180,1.4],[30,40,1.2]]
    .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? C.muted : C.text}"/>`).join('');
  const band = safak ? `<rect x="0" y="${hy - 36}" width="${W}" height="14" fill="#1E1040"/><rect x="0" y="${hy - 22}" width="${W}" height="24" fill="#2A1757"/>` : '';
  const arc = `<path d="M${cx - R} ${hy} A${R} ${R} 0 0 1 ${cx + R} ${hy}" fill="none" stroke="${C.accent2}" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round"/>`;
  const hills = `<path d="M0 ${hy} C80 ${hy - 6} 160 ${hy - 2} 240 ${hy + 8} S350 ${hy - 6} 390 ${hy} L390 ${H} L0 ${H} Z" fill="${C.surface}"/><path d="M0 ${hy + 56} C90 ${hy + 38} 180 ${hy + 52} 260 ${hy + 60} S360 ${hy + 44} 390 ${hy + 50} L390 ${H} L0 ${H} Z" fill="${C.bg}"/>`;
  const gunes = g.ustte
    ? `<circle cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" r="22" fill="${C.accent}"/>`
    : `<circle cx="${g.x.toFixed(1)}" cy="${g.y.toFixed(1)}" r="20" fill="none" stroke="${C.accent}" stroke-opacity="0.6" stroke-width="2" stroke-dasharray="3 3"/>`;
  const mx = a.x, my = a.y;
  const ayP = `M${(mx - 4).toFixed(1)} ${(my - 12).toFixed(1)} A13 13 0 1 0 ${(mx + 10).toFixed(1)} ${(my + 6).toFixed(1)} A10.5 10.5 0 1 1 ${(mx - 4).toFixed(1)} ${(my - 12).toFixed(1)} Z`;
  const ay = a.ustte ? `<path d="${ayP}" fill="${C.accent}"/>` : `<path d="${ayP}" fill="none" stroke="${C.accent}" stroke-opacity="0.6" stroke-width="2" stroke-dasharray="3 3"/>`;
  const yuk = `<line x1="${cx - R}" y1="${hy - 14}" x2="${cx - R}" y2="${hy + 14}" stroke="${C.accent}" stroke-width="2.5" stroke-linecap="round"/>`;
  // Sıra: gök, bant, yay, tepeler, Güneş/Ay (ufkun altındakiler tepelerin üstünde kesikli görünür), Yükselen işareti
  return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${sky}"/>${stars}${band}${arc}${hills}${gunes}${ay}${yuk}</svg>`;
}

/** İnce çizgili kısa yol ikonları (sağ üst, 44 px yuvarlak surface düğme içinde 22 px). */
export const IKON = {
  kisiEkle: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9.5" cy="8" r="3.6"/><path d="M2.8 20c.6-3.7 3.4-5.9 6.7-5.9s6.1 2.2 6.7 5.9"/><path d="M19 7.5v6M16 10.5h6"/></svg>`,
  haritaTamami: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${C.accent}" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="9.3"/><circle cx="12" cy="12" r="5.2"/><path d="M2.7 12h18.6"/><circle cx="7.6" cy="8.6" r="1.3" fill="${C.accent}" stroke="none"/><circle cx="16.2" cy="15.6" r="1.1" fill="${C.accent}" stroke="none"/></svg>`,
  cikis: `<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M9 4H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3" stroke="#000" stroke-width="1.6" stroke-linecap="round"/><path d="M13 7l4 4-4 4M17 11H8.5" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  ev: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${C.accent}" stroke-width="2.2" stroke-linejoin="round"><path d="M3.5 11 12 4l8.5 7v9h-17z"/></svg>`,
  derece: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${C.accent}" stroke-width="2.2" stroke-linecap="round"><path d="M4 19h16M4 19 17 7"/><path d="M10 19a6 6 0 0 0-1.8-4.3"/></svg>`,
  isik: `<svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 0.5 C7.6 5 9 6.4 13.5 7 C9 7.6 7.6 9 7 13.5 C6.4 9 5 7.6 0.5 7 C5 6.4 6.4 5 7 0.5Z" fill="${C.accent}"/></svg>`,
  golge: `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 1.2 A6 6 0 1 0 12.8 9 A4.8 4.8 0 1 1 5 1.2Z" stroke="${C.muted}" stroke-width="1.4"/></svg>`,
};

/** "Haritanın tamamı" kartındaki küçük çark önizlemesi (96 px). Gezegen boylamları ve Yükselen ile. */
export function carkOnizleme(asc: number, lons: { lon: number; vurgu?: boolean }[], size = 96): string {
  const c = size / 2, r1 = c - 2, r2 = c - 14;
  const pt = (lon: number, rr: number) => { const a = (Math.PI / 180) * (180 - (lon - asc)); return [c + rr * Math.cos(a), c - rr * Math.sin(a)]; };
  let ticks = '';
  for (let k = 0; k < 360; k += 30) { const a = (Math.PI / 180) * k; ticks += `<line x1="${(c + r2 * Math.cos(a)).toFixed(1)}" y1="${(c + r2 * Math.sin(a)).toFixed(1)}" x2="${(c + r1 * Math.cos(a)).toFixed(1)}" y2="${(c + r1 * Math.sin(a)).toFixed(1)}" stroke="#3A2470" stroke-width="1.5"/>`; }
  const dots = lons.map(({ lon, vurgu }) => { const [x, y] = pt(lon, r2 - 8); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${vurgu ? 4 : 3}" fill="${vurgu ? C.accent : C.muted}"/>`; }).join('');
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${c}" cy="${c}" r="${r1}" fill="none" stroke="#3A2470" stroke-width="1.5"/><circle cx="${c}" cy="${c}" r="${r2}" fill="none" stroke="#3A2470" stroke-width="1.5"/>${ticks}${dots}<line x1="${c - r1}" y1="${c}" x2="${c + r1}" y2="${c}" stroke="${C.accent}" stroke-width="1.5"/></svg>`;
}
