import { Pressable, StyleSheet } from 'react-native';
import { color, radius } from '../theme';
import { AppText } from './AppText';

/** Figma: NavItem — State=Default | Active. İkonsuz, yalnız kelime. */
type Props = { label: string; active?: boolean; onPress?: () => void };

export function NavItem({ label, active, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.item, active && styles.active]}
    >
      <AppText variant={active ? 'Nav/Active' : 'Nav/Default'} tone={active ? 'onAccent' : 'muted'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { flex: 1, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
  active: { backgroundColor: color.accent },
});
