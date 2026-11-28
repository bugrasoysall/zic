import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, space } from '../theme';
import { AppText } from './AppText';

/** GEÇİCİ: henüz kurulmamış sekmeler için boş sayfa. */
export function ComingSoon({ title }: { title: string }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <AppText variant="Heading/L" accessibilityRole="header">
        {title}
      </AppText>
      <AppText variant="Body/M" tone="muted">
        Bu bölüm sıradaki adımda kurulacak.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg, paddingHorizontal: space.xxl, gap: space.xs },
});
