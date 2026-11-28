import { StyleSheet, View } from 'react-native';
import { color, radius } from '../theme';
import { NavItem } from './NavItem';

/** Figma: NavBar — 4 sekme, sarı pill aktif. */
export const TABS = ['Harita', 'Kişilik', 'Uyum', 'Döngüler'] as const;
export type Tab = (typeof TABS)[number];

type Props = { active: Tab; onChange?: (tab: Tab) => void };

export function NavBar({ active, onChange }: Props) {
  return (
    <View accessibilityRole="tablist" style={styles.bar}>
      {TABS.map((t) => (
        <NavItem key={t} label={t} active={t === active} onPress={() => onChange?.(t)} />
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
});
