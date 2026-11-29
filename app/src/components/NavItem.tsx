import { Pressable, StyleSheet, type LayoutChangeEvent } from 'react-native';
import { minTouch, radius } from '../theme';
import { AppText } from './AppText';

/** Figma: NavItem — State=Default | Active. İkonsuz, yalnız kelime. Sarı zemini NavBar'daki kayan pill verir. */
type Props = { label: string; active?: boolean; onPress?: () => void; onLayout?: (e: LayoutChangeEvent) => void };

export function NavItem({ label, active, onPress, onLayout }: Props) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onLayout={onLayout}
      style={styles.item}
    >
      <AppText variant={active ? 'Nav/Active' : 'Nav/Default'} tone={active ? 'onAccent' : 'muted'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { flex: 1, height: 52, minHeight: minTouch, alignItems: 'center', justifyContent: 'center', borderRadius: radius.pill },
});
