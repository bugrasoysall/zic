import { createContext, useContext, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { color } from '../theme';
import { arkaSahne } from '../theme/motion';

/**
 * Alttan panel açıldıkça arkadaki sayfanın hafifçe küçülüp geri çekilmesi.
 * Kök _layout.tsx'te Stack'i sarar. Sheet açıklığını (0–1) buraya yazar.
 */
const PanelAcikligi = createContext<SharedValue<number> | null>(null);
export const usePanelAcikligi = () => useContext(PanelAcikligi);

export function ArkaSahne({ children }: { children: ReactNode }) {
  const p = useSharedValue(0);
  const st = useAnimatedStyle(() => {
    const v = Math.min(1, Math.max(0, p.value));
    return {
      borderRadius: v * arkaSahne.kose,
      opacity: 1 - v * arkaSahne.solukluk,
      transform: [
        { translateY: v * arkaSahne.asagi },
        { scale: interpolate(v, [0, 1], [1, 1 - arkaSahne.kucul]) },
      ],
    };
  });
  return (
    <PanelAcikligi.Provider value={p}>
      <Animated.View style={[styles.sahne, st]}>{children}</Animated.View>
    </PanelAcikligi.Provider>
  );
}

const styles = StyleSheet.create({
  sahne: { flex: 1, overflow: 'hidden', backgroundColor: color.bg, transformOrigin: 'top' },
});
