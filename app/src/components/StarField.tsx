import { StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { color } from '../theme';

/** Açılış ekranının arka planındaki küçük yıldızlar (390×844 tasarım alanına göre). */
const STARS = [
  { cx: 40, cy: 120, r: 1.5, fill: color.muted, o: 0.6 },
  { cx: 330, cy: 90, r: 1, fill: color.muted, o: 0.5 },
  { cx: 300, cy: 230, r: 2, fill: color.accent, o: 0.7 },
  { cx: 70, cy: 320, r: 1, fill: color.muted, o: 0.5 },
  { cx: 350, cy: 560, r: 1.5, fill: color.muted, o: 0.6 },
  { cx: 60, cy: 640, r: 2, fill: color.accent2, o: 0.8 },
  { cx: 210, cy: 760, r: 1, fill: color.muted, o: 0.5 },
  { cx: 150, cy: 180, r: 1, fill: color.muted, o: 0.4 },
];

export function StarField() {
  return (
    <Svg style={StyleSheet.absoluteFill} viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" pointerEvents="none">
      {STARS.map((s, i) => (
        <Circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill={s.fill} opacity={s.o} />
      ))}
    </Svg>
  );
}
