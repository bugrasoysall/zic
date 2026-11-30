import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Logo, SignCell } from '../components';
import { giriseBasla } from '../data/giris-akisi';
import { SIGN_DATES } from '../data/signs';
import Engine from '../engine';
import { color, space } from '../theme';

/** Ekran 2 · Karşılama — Figma "2 · Karşılama" */
const NEXT = '/dogum-bilgileri';

/** Güneş'in şu an bulunduğu burç (gerçek konum, motordan). */
function currentSunSign() {
  return Engine.signOf(Engine.longitude('sun', new Date())).index;
}

export default function Karsilama() {
  const insets = useSafeAreaInsets();
  const [sunIdx] = useState(currentSunSign);
  const rows = [0, 4, 8].map((start) => Engine.SIGNS.slice(start, start + 4).map((name, j) => ({ name, i: start + j })));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12, paddingBottom: Math.max(insets.bottom, space.screenBottom) }]}
    >
      <View style={styles.brand}>
        <Logo size={32} />
        <AppText variant="Heading/M" tone="accent" style={styles.brandText}>
          Zic
        </AppText>
      </View>

      <AppText variant="Heading/XL" accessibilityRole="header" style={styles.title}>
        Gezegenler doğduğun anda neredeydi?
      </AppText>
      <AppText variant="Body/L" tone="muted" style={styles.intro}>
        Doğum tarihin, saatin ve şehrinle haritanı çıkaralım. Kişiliğini, ilişkilerini ve önündeki döngüleri Türkçe ve derinlemesine okuyalım.
      </AppText>

      <View style={styles.grid}>
        {rows.map((row, r) => (
          <View key={r} style={styles.gridRow}>
            {row.map(({ name, i }) => (
              <SignCell key={name} name={name} dates={SIGN_DATES[i]} current={i === sunIdx} />
            ))}
          </View>
        ))}
      </View>
      <AppText variant="Label/S" tone="muted" style={styles.sunNow}>
        Güneş şu an {Engine.SIGNS[sunIdx]} burcunda.
      </AppText>

      <View style={styles.spacer} />

      <Button label="Haritamı oluştur" onPress={() => router.push(NEXT)} />
      {/* Hesabı olan biri yeni cihazda: giriş yapınca haritası hesabından gelir */}
      <View style={styles.account}>
        <Button styleType="Secondary" label="Giriş yap" style={styles.half} onPress={() => giriseBasla('Geri')} />
        <Button styleType="Secondary" label="Üye ol" style={styles.half} onPress={() => giriseBasla('Geri')} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { flexGrow: 1, paddingHorizontal: space.screenX },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
  brandText: { fontSize: 24, lineHeight: 28 },
  title: { marginTop: 40, marginRight: 8 },
  intro: { marginTop: space.m, marginRight: 8 },
  grid: { marginTop: space.xxxl, gap: space.xs },
  gridRow: { flexDirection: 'row', gap: space.xs },
  sunNow: { marginTop: 10 },
  spacer: { flexGrow: 1, minHeight: space.xxxl },
  account: { flexDirection: 'row', gap: space.s, marginTop: space.s },
  half: { flex: 1 },
});
