import { router } from 'expo-router';
import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { color, font, minTouch } from '../theme';
import { AppText } from './AppText';

/** Figma "Geri" hapı: Derin Mor, 44 px, "‹ Harita". Detay sayfalarının sol üstünde. */
export function BackPill({ label, fallback, style }: { label: string; fallback: string; style?: StyleProp<ViewStyle> }) {
  const back = () => (router.canGoBack() ? router.back() : router.replace(fallback as never));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${label} sayfasına dön`} onPress={back} style={({ pressed }) => [styles.pill, style, pressed && styles.pressed]}>
      <AppText style={styles.text}>{`‹ ${label}`}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', height: minTouch, paddingHorizontal: 16, borderRadius: 22, backgroundColor: color.surface, justifyContent: 'center' },
  text: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },
  pressed: { opacity: 0.7 },
});
