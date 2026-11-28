import Svg, { Circle, Path } from 'react-native-svg';
import { color } from '../theme';

/** "Z + Orbital" logosu. size 120 = Açılış; küçük boylarda (32) çizgiler kalınlaşır. */
export function Logo({ size = 120 }: { size?: number }) {
  const small = size < 64;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden>
      <Circle cx={60} cy={60} r={56} stroke={color.line} strokeWidth={small ? 6 : 1.5} />
      <Path d="M60 4 A56 56 0 0 1 108 32" stroke={color.accent} strokeWidth={small ? 10 : 4} strokeLinecap="round" />
      {!small && <Circle cx={108} cy={32} r={6} fill={color.accent} />}
      <Path d="M40 40 H80 L40 80 H80" stroke={color.text} strokeWidth={small ? 12 : 9} strokeLinejoin="round" strokeLinecap="round" />
      {!small && <Circle cx={20} cy={84} r={4} fill={color.accent2} />}
    </Svg>
  );
}
