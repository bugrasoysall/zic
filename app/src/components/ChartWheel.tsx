import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import Engine, { type Chart } from '../engine';
import { ABBR } from '../data/content';
import { natalAspects, PLANETS } from '../data/reading';
import { color, font } from '../theme';

/**
 * Dekoratif çark (Figma "Harita çarkı", B3 referansı). Süs amaçlı; kişinin gerçek çarkı ChartWheel.
 */
export function DecoWheel({ size = 330 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 330 330" fill="none" aria-hidden>
      <Circle cx={165} cy={165} r={160} stroke={color.line} />
      <Circle cx={165} cy={165} r={122} stroke={color.line} />
      <Circle cx={165} cy={165} r={70} stroke={color.line} />
      <Path d="M165 5 A160 160 0 0 1 303 85" stroke={color.accent2} strokeWidth={5} strokeLinecap="round" />
      <Path d="M5 165 A160 160 0 0 1 30 79" stroke={color.accent} strokeWidth={5} strokeLinecap="round" />
      <Line x1={68} y1={106} x2={250} y2={210} stroke={color.accent2} strokeOpacity={0.6} />
      <Line x1={68} y1={106} x2={190} y2={282} stroke={color.accent} strokeOpacity={0.5} />
      <Circle cx={68} cy={106} r={9} fill={color.accent} />
      <Circle cx={250} cy={210} r={7} fill={color.accent2} />
      <Circle cx={190} cy={282} r={5} fill={color.text} />
      <Circle cx={120} cy={40} r={4} fill={color.muted} />
    </Svg>
  );
}

/**
 * Gerçek doğum haritası çarkı: Yükselen solda (saat 9), burçlar saat yönünün tersine.
 * Dış halka burçlar, içte Placidus ev çizgileri ve numaraları, gezegenler, açı çizgileri.
 */
export function ChartWheel({ chart, size }: { chart: Chart; size: number }) {
  const S = 360;
  const cx = S / 2;
  const cy = S / 2;
  const asc = chart.angles.asc.lon;
  const R = 176;
  const Rs = 150;
  const Rh = 126;
  const Rc = 62;
  const pt = (lon: number, r: number): [number, number] => {
    const a = ((180 + (lon - asc)) * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };
  const sunIdx = chart.bodies.sun.signIndex;
  const cusps = chart.houses.cusps;

  // Çakışan gezegenleri içe doğru kaydır
  const placed: { k: string; lon: number; r: number }[] = [];
  PLANETS.map((k) => ({ k: k as string, lon: chart.bodies[k].lon }))
    .sort((a, b) => a.lon - b.lon)
    .forEach((p) => {
      let r = Rh - 14;
      while (placed.some((q) => Math.abs(((p.lon - q.lon + 540) % 360) - 180) < 9 && Math.abs(q.r - r) < 1)) r -= 17;
      placed.push({ ...p, r });
    });

  // Metni dikeyde ortalamak için küçük kaydırma (her platformda aynı sonuç)
  const T = (props: { x: number; y: number; size: number; fill: string; bold?: boolean; children: string }) => (
    <SvgText
      x={props.x}
      y={props.y + props.size * 0.35}
      fill={props.fill}
      fontSize={props.size}
      fontFamily={props.bold ? font.bold : font.semibold}
      textAnchor="middle"
    >
      {props.children}
    </SvgText>
  );

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${S} ${S}`} fill="none" accessibilityLabel="Doğum haritası çarkı">
      <Circle cx={cx} cy={cy} r={R} stroke={color.line} />
      <Circle cx={cx} cy={cy} r={Rs} stroke={color.line} />
      <Circle cx={cx} cy={cy} r={Rh} stroke={color.line} strokeDasharray="2 4" />
      <Circle cx={cx} cy={cy} r={Rc} stroke={color.line} />

      {Engine.SIGNS.map((name, i) => {
        const [x1, y1] = pt(i * 30, Rs);
        const [x2, y2] = pt(i * 30, R);
        const [tx, ty] = pt(i * 30 + 15, (R + Rs) / 2);
        return (
          <G key={name}>
            <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color.line} />
            <T x={tx} y={ty} size={10} fill={i === sunIdx ? color.accent : color.muted} bold={i === sunIdx}>
              {name}
            </T>
          </G>
        );
      })}

      {cusps.map((c, i) => {
        const angular = i === 0 || i === 3 || i === 6 || i === 9;
        const [x1, y1] = pt(c, Rc);
        const [x2, y2] = pt(c, Rs);
        const next = cusps[(i + 1) % 12];
        const mid = c + ((((next - c) % 360) + 360) % 360) / 2;
        const [nx, ny] = pt(mid, Rc + 11);
        return (
          <G key={`h${i}`}>
            <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={angular ? color.accent : color.line} strokeWidth={angular ? 1.5 : 1} />
            <T x={nx} y={ny} size={9} fill={color.muted}>
              {String(i + 1)}
            </T>
          </G>
        );
      })}

      {natalAspects(chart)
        .filter((x) => x.asp.key !== 'conjunction')
        .map((x, i) => {
          const hard = x.asp.key === 'square' || x.asp.key === 'opposition';
          const [x1, y1] = pt(x.a.lon, Rc - 4);
          const [x2, y2] = pt(x.b.lon, Rc - 4);
          return <Line key={`a${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={hard ? color.muted : color.accent2} strokeOpacity={hard ? 0.45 : 0.75} />;
        })}

      {placed.map((p) => {
        const [x, y] = pt(p.lon, p.r);
        const [tx, ty] = pt(p.lon, Rh);
        const [sx, sy] = pt(p.lon, Rs);
        const lum = p.k === 'sun' || p.k === 'moon';
        const fill = p.k === 'sun' ? color.accent : p.k === 'moon' ? color.accent2 : color.surface;
        return (
          <G key={p.k}>
            <Line x1={tx} y1={ty} x2={sx} y2={sy} stroke={color.muted} strokeOpacity={0.6} />
            <Circle cx={x} cy={y} r={11} fill={fill} stroke={lum ? fill : color.line} />
            <T x={x} y={y} size={9} fill={lum ? color.bg : color.text} bold>
              {ABBR[p.k]}
            </T>
          </G>
        );
      })}

      {(
        [
          ['Yük', asc],
          ['MC', chart.angles.mc.lon],
        ] as const
      ).map(([label, lon]) => {
        const [x, y] = pt(lon, Rc - 14);
        return (
          <T key={label} x={x} y={y} size={9} fill={color.accent} bold>
            {label}
          </T>
        );
      })}
    </Svg>
  );
}
