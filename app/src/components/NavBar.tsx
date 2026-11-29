import { useEffect, useState } from 'react';
import { StyleSheet, View, type LayoutRectangle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { color, radius } from '../theme';
import { yay } from '../theme/motion';
import { NavItem } from './NavItem';

/** Figma: NavBar — 4 sekme. Sarı pill aktif sekmeye yayla kayar. */
export const TABS = ['Harita', 'Kişilik', 'Uyum', 'Döngüler'] as const;
export type Tab = (typeof TABS)[number];

type Props = { active: Tab; onChange?: (tab: Tab) => void };

export function NavBar({ active, onChange }: Props) {
  const [yerler, setYerler] = useState<Partial<Record<Tab, LayoutRectangle>>>({});
  const x = useSharedValue(0);
  const w = useSharedValue(0);
  const hazir = useSharedValue(0);

  const hedef = yerler[active];
  useEffect(() => {
    if (!hedef) return;
    if (hazir.value === 0) { x.value = hedef.x; w.value = hedef.width; hazir.value = 1; }
    else { x.value = withSpring(hedef.x, yay.pill); w.value = withSpring(hedef.width, yay.pill); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hedef?.x, hedef?.width]);
  const pill = useAnimatedStyle(() => ({ opacity: hazir.value, width: w.value, transform: [{ translateX: x.value }] }));

  return (
    <View accessibilityRole="tablist" style={styles.bar}>
      <Animated.View pointerEvents="none" style={[styles.pill, pill]} />
      {TABS.map((t) => (
        <NavItem
          key={t}
          label={t}
          active={t === active}
          onPress={() => onChange?.(t)}
          onLayout={(e) => { const l = e.nativeEvent.layout; setYerler((s) => (s[t]?.x === l.x && s[t]?.width === l.width ? s : { ...s, [t]: l })); }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  pill: { position: 'absolute', left: 0, top: 6, height: 52, borderRadius: radius.pill, backgroundColor: color.accent },
});
