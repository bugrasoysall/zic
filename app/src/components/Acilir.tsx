import { useEffect, type ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { yay } from '../theme/motion';

/**
 * Açılır kartlar ve keşif satırları için ortak hareket.
 *   const p = useAcilma(acik);
 *   <DonenOk ilerleme={p} renk={color.muted} />
 *   <AcilirAlan ilerleme={p}>...</AcilirAlan>
 */
export function useAcilma(acik: boolean) {
  const p = useSharedValue(acik ? 1 : 0);
  useEffect(() => {
    p.value = withSpring(acik ? 1 : 0, acik ? yay.kartAc : yay.kartKapa);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik]);
  return p;
}

/** Yüksekliği yayla açılıp kapanan alan. İçerik yüksekliğini kendisi ölçer. */
export function AcilirAlan({ ilerleme, children, style }: { ilerleme: SharedValue<number>; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const h = useSharedValue(0);
  const dis = useAnimatedStyle(() => ({ height: Math.max(0, h.value * ilerleme.value) }));
  const ic = useAnimatedStyle(() => {
    const v = Math.min(1, Math.max(0, ilerleme.value));
    return { opacity: v, transform: [{ translateY: (1 - v) * -6 }] };
  });
  return (
    <Animated.View style={[styles.dis, dis]}>
      <Animated.View style={[styles.ic, style, ic]} onLayout={(e) => { h.value = e.nativeEvent.layout.height; }}>
        {children}
      </Animated.View>
    </Animated.View>
  );
}

const okSvg = (renk: string) =>
  `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="${renk}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** Açıldıkça 90° dönen ok. */
export function DonenOk({ ilerleme, renk, boyut = 16 }: { ilerleme: SharedValue<number>; renk: string; boyut?: number }) {
  const st = useAnimatedStyle(() => ({ transform: [{ rotate: `${ilerleme.value * 90}deg` }] }));
  return (
    <Animated.View style={st}>
      <SvgXml xml={okSvg(renk)} width={boyut} height={boyut} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dis: { overflow: 'hidden' },
  ic: { position: 'absolute', left: 0, right: 0, top: 0 },
});
