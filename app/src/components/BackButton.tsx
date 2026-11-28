import { router } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { color, minTouch } from '../theme';
import { AppText } from './AppText';

/** "‹ Geri" — Figma "Geri" (icon/chevron-left + metin). */
export function BackButton({ fallback = '/karsilama' }: { fallback?: string }) {
  const goBack = () => (router.canGoBack() ? router.back() : router.replace(fallback as never));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={goBack} hitSlop={8} style={styles.btn}>
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden>
        <Path d="M15 5l-7 7 7 7" stroke={color.muted} strokeWidth={2} />
      </Svg>
      <AppText variant="Nav/Default" tone="muted" style={styles.label}>
        Geri
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { alignSelf: 'flex-start', minHeight: minTouch, flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontSize: 14, lineHeight: 17 },
});
