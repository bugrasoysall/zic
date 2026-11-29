// Zodia · Döngüler ekranları için SVG yardımcıları (Mor Sis).
// Figma'daki çizimlerle birebir aynı geometri. SvgXml ile kullan (react-native-svg).
// Halka, çentik, zaman çizelgesi ve "tam açı dalgası" burada; metinler RN <Text> ile.

export const C = {
  bg: '#150A2B', surface: '#24134A', line: '#3A2470', text: '#F5F0FF', textSoft: '#D9CFF5',
  muted: '#BFAAF2', accent: '#E6FF2B', accent2: '#9D6BFF', onAccent: '#150A2B', accentInk: '#5B2BD9',
};

/** Kartın sağ alt köşesindeki çentik + ok. 41×41, kartın sağ-alt köşesine absolute yerleşir.
 *  Kartın kendi köşe yarıçapı: 28 28 0 28 (sağ alt 0, çentik onu örter). */
export function centikSvg(aktif: boolean): string {
  const NS = 41, n = 30, c = 11, R = 15;
  const p = `M${NS} 0 A${c} ${c} 0 0 1 ${NS - c} ${c} L${c + R} ${c} A${R} ${R} 0 0 0 ${c} ${c + R} L${c} ${NS - c} A${c} ${c} 0 0 1 0 ${NS} L${NS} ${NS} Z`;
  const cx = c + n / 2 + 1, cy = c + n / 2 + 1;
  const ok = `M${cx - 3.4} ${cy + 3.4} L${cx + 3.4} ${cy - 3.4} M${cx - 2} ${cy - 3.4} L${cx + 3.4} ${cy - 3.4} L${cx + 3.4} ${cy + 2}`;
  return `<svg width="${NS}" height="${NS}" viewBox="0 0 ${NS} ${NS}"><path d="${p}" fill="${C.bg}"/><path d="${ok}" fill="none" stroke="${aktif ? C.accent : C.accent2}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

/** Geri sayım halkası, 72 px. Etkin: koyu mor iz + ilerleme yayı (sarı kart üstünde). Yaklaşan: noktalı mor halka. */
export function halkaSvg(aktif: boolean, ilerleme: number, size = 72): string {
  const h = size / 2, r = h - 6, cir = 2 * Math.PI * r;
  if (!aktif) return `<svg width="${size}" height="${size}"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${C.accent2}" stroke-opacity="0.7" stroke-width="2.5" stroke-dasharray="2 6" stroke-linecap="round"/></svg>`;
  const p = Math.max(0.04, Math.min(1, ilerleme));
  return `<svg width="${size}" height="${size}"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${C.onAccent}" stroke-opacity="0.14" stroke-width="5"/><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${C.onAccent}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(cir * p).toFixed(1)} ${cir.toFixed(1)}" transform="rotate(-90 ${h} ${h})"/></svg>`;
}

/** Detay sayfasındaki zaman çizelgesi (etiketler hariç). Tarihler ms cinsinden. Genişlik ekran - 48. */
export function cizelgeSvg(o: { start: number; end: number; peakStart: number; peakEnd: number; exacts: number[]; today: number; width: number }): { xml: string; x: (t: number) => number } {
  const W = o.width, span = Math.max(1, o.end - o.start);
  const x = (t: number) => 16 + (W - 32) * Math.min(1, Math.max(0, (t - o.start) / span));
  const dots = o.exacts.map(t => `<circle cx="${x(t).toFixed(1)}" cy="34" r="4" fill="${C.bg}" stroke="${C.text}" stroke-width="2"/>`).join('');
  const tx = x(o.today);
  const xml = `<svg width="${W}" height="66" viewBox="0 0 ${W} 66"><line x1="16" y1="34" x2="${W - 16}" y2="34" stroke="${C.line}" stroke-width="4" stroke-linecap="round"/><line x1="${x(o.peakStart).toFixed(1)}" y1="34" x2="${x(o.peakEnd).toFixed(1)}" y2="34" stroke="${C.accent2}" stroke-width="8" stroke-linecap="round"/>${dots}<line x1="${tx.toFixed(1)}" y1="14" x2="${tx.toFixed(1)}" y2="54" stroke="${C.accent}" stroke-width="2"/></svg>`;
  return { xml, x };
}

/** "Tam açı anları" dalgası. Geçişler eşit aralıklı (sembolik, zamana ölçekli değil).
 *  gecmis: kaç tanesi geçti; siradaki = gecmis (yoksa -1). Doğum noktası çizgisi sarı noktalı.
 *  Altındaki tarih etiketlerini RN'de, eşit genişlikte n sütunlu bir satırla (yatay padding 20) yaz. */
export function dalgaSvg(n: number, gecmis: number, width: number): string {
  const W = width, M = 40, A = 26, gap = (W - 40) / n, x0 = 20 + gap / 2;
  const xs = Array.from({ length: n }, (_, i) => x0 + i * gap);
  let d = '';
  for (let k = 0; k <= W; k += 3) {
    let y = M - A * Math.sin(Math.PI * (k - x0) / gap);
    if (k < x0 - gap / 2 + 2) y = M + A;
    if (k > xs[n - 1] + gap / 2 - 2) y = n % 2 ? M - A : M + A;
    d += (d ? ' L' : 'M') + k.toFixed(1) + ' ' + y.toFixed(1);
  }
  const dots = xs.map((x, i) => i < gecmis
    ? `<circle cx="${x.toFixed(1)}" cy="${M}" r="6" fill="${C.accent2}"/>`
    : i === gecmis
      ? `<circle cx="${x.toFixed(1)}" cy="${M}" r="15" fill="none" stroke="${C.accent2}" stroke-opacity="0.35" stroke-width="1.5"/><circle cx="${x.toFixed(1)}" cy="${M}" r="9" fill="${C.bg}" stroke="${C.accent2}" stroke-width="2.5"/>`
      : `<circle cx="${x.toFixed(1)}" cy="${M}" r="6" fill="${C.bg}" stroke="${C.accent2}" stroke-width="2.5"/>`).join('');
  return `<svg width="${W}" height="80" viewBox="0 0 ${W} 80"><line x1="0" y1="${M}" x2="${W}" y2="${M}" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="1 5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${C.accent2}" stroke-width="4" stroke-linecap="round"/>${dots}</svg>`;
}
