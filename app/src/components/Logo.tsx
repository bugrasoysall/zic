import { useId } from 'react';
import Svg, { Circle, Defs, Mask, Path, Rect } from 'react-native-svg';
import { color } from '../theme';

/**
 * Zodia işareti — "Ay ısırığı" (B2), koyu zemin sürümü.
 * Kaynak: zodia-ikon-paketi/kaynak/zodia-isaret-koyu-zemin-icin.svg (çizim birebir aynı).
 * Sarı italik Z, sağ üst köşesinden ay gibi ısırık, yanında Elektrik Mor nokta.
 * size 120 = Açılış, 32 = Karşılama'daki marka satırı.
 */
export function Logo({ size = 120 }: { size?: number }) {
  const bite = `bite-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" fill="none" aria-hidden>
      <Defs>
        <Mask id={bite} maskUnits="userSpaceOnUse" x={0} y={0} width={120} height={120}>
          <Rect width={120} height={120} fill="white" />
          <Circle cx={93} cy={30} r={15} fill="black" />
        </Mask>
      </Defs>
      <Path d="M40 30 H93 L91 42 L53 79 H85 L83 91 H27 L29 79 L67 42 H38 Z" fill={color.accent} mask={`url(#${bite})`} />
      <Circle cx={93} cy={30} r={7} fill={color.accent2} />
    </Svg>
  );
}
