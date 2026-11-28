import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText, Logo, StarField } from '../components';
import { loadBirth } from '../data/birth';
import { color } from '../theme';

/** Ekran 1 · Açılış — Figma "1 · Açılış" */
const DURATION_MS = 1800;

export default function Splash() {
  // Kayıtlı harita varsa doğrudan panele, yoksa Karşılama'ya
  const [next, setNext] = useState<'/harita' | '/karsilama'>('/karsilama');
  useEffect(() => {
    loadBirth().then((b) => b && setNext('/harita'));
  }, []);
  useEffect(() => {
    const t = setTimeout(() => router.replace(next), DURATION_MS);
    return () => clearTimeout(t);
  }, [next]);

  return (
    <Pressable style={styles.screen} onPress={() => router.replace(next)} accessibilityLabel="Zodia, devam etmek için dokun">
      <StarField />
      <Logo size={120} />
      <View style={styles.wordmark}>
        <AppText variant="Display/Brand" tone="accent">
          Zodia
        </AppText>
        <AppText variant="Body/L" tone="muted">
          Doğum haritan, derinlemesine.
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', gap: 22 },
  wordmark: { alignItems: 'center', gap: 8 },
});
