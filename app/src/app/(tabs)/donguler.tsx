import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import type { BirthInfo } from '../../data/birth';
import { cachedCyclePeriods, getCyclePeriods, monthYear, periodId, phaseLabel, type CyclePeriod } from '../../data/transits';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, highlightCorners, space } from '../../theme';

/**
 * Ekran 8 · Döngüler — Figma "8 · Döngüler".
 * Sarı blok: şu an etkin dönemlerin en güçlüsü. Altında etkin dönemler (sağda faz) ve sıradakiler (sağda giriş ayı).
 * Metinler content/transits.tr.json'dan. Satırların detay ekranı henüz tasarlanmadı.
 */
export default function Donguler() {
  const data = useBirthChart();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 110 }}>
      <View style={styles.head}>
        <AppText variant="Heading/L" accessibilityRole="header">
          Döngüler
        </AppText>
        <AppText variant="Body/M" tone="muted" style={styles.regular}>
          Gökyüzünün bugün haritana nasıl dokunduğu
        </AppText>
      </View>
      {data ? <Periods birth={data.birth} chart={data.chart} /> : null}
    </ScrollView>
  );
}

// Hesap ~1 sn sürebilir: sekme açılır açılmaz başlık görünsün, hesap hemen ardından yapılsın.
// Sonuç data/transits.ts içinde önbellekte; detay ekranı da aynısını kullanır.
const open = (p: CyclePeriod) => router.push(`/dongu/${encodeURIComponent(periodId(p))}`);

function Periods({ birth, chart }: { birth: BirthInfo; chart: Chart }) {
  const [periods, setPeriods] = useState<CyclePeriod[] | null>(null);

  useEffect(() => {
    const now = new Date();
    const birthKey = JSON.stringify(birth);
    const hit = cachedCyclePeriods(birthKey, now);
    const t = setTimeout(() => setPeriods(hit ?? getCyclePeriods(birthKey, chart, now)), hit ? 0 : 50);
    return () => clearTimeout(t);
  }, [birth, chart]);

  if (!periods) {
    return (
      <AppText variant="Body/S" tone="muted" style={styles.loading}>
        Dönemler hesaplanıyor
      </AppText>
    );
  }

  const active = periods.filter((p) => p.status === 'active');
  const upcoming = periods.filter((p) => p.status === 'upcoming');
  const [top, ...restActive] = active;

  return (
    <>
      {top ? <Highlight p={top} /> : null}
      {restActive.length ? <Section title="Şu an etkin" items={restActive} right={(p) => phaseLabel(p.phase)} /> : null}
      <Section title="Sırada" items={upcoming} right={(p) => monthYear(p.entersAt)} empty="Önümüzdeki 18 ayda yeni bir dönem görünmüyor." />
    </>
  );
}

/** Sarı blok (Figma "Şu an en güçlü etki"): başlık, tema, süre çubuğu, başlangıç ve bitiş ayı. */
function Highlight({ p }: { p: CyclePeriod }) {
  return (
    <Pressable accessibilityRole="button" accessibilityHint="Dönemin ayrıntılarını açar" onPress={() => open(p)} style={({ pressed }) => [styles.highlight, pressed && styles.pressed]}>
      <AppText variant="Label/M" tone="onAccent">
        Şu an en güçlü etki
      </AppText>
      <AppText variant="Heading/M" tone="onAccent">
        {p.line}
      </AppText>
      <AppText tone="onAccent" style={styles.highlightText}>
        {p.text.tema}
      </AppText>
      <View style={styles.barWrap}>
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.round(p.progress * 100)}%` }]} />
        </View>
        <View style={styles.dates}>
          <AppText variant="Label/S" tone="onAccent" style={styles.semibold}>
            {monthYear(p.start)}
          </AppText>
          <AppText variant="Label/S" tone="onAccent" style={styles.semibold}>
            {monthYear(p.end)}
          </AppText>
        </View>
      </View>
    </Pressable>
  );
}

function Section({ title, items, right, empty }: { title: string; items: CyclePeriod[]; right: (p: CyclePeriod) => string; empty?: string }) {
  return (
    <View style={styles.section}>
      <AppText variant="Heading/S" accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </AppText>
      {items.length === 0 && empty ? (
        <AppText variant="Body/S" tone="muted">
          {empty}
        </AppText>
      ) : null}
      {items.map((p, i) => (
        <Pressable
          key={periodId(p)}
          accessibilityRole="button"
          onPress={() => open(p)}
          style={({ pressed }) => [styles.row, i === items.length - 1 && styles.rowLast, pressed && styles.pressed]}
        >
          <View style={styles.rowText}>
            <AppText variant="Heading/XS">{p.line}</AppText>
            <AppText variant="Body/S" tone="muted">
              {p.text.baslik}
            </AppText>
          </View>
          <AppText variant="Label/S" tone="accent2" style={styles.rowRight}>
            {right(p)}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  regular: { fontFamily: font.regular },
  semibold: { fontFamily: font.semibold },
  head: { paddingHorizontal: space.xxl, gap: space.xs },
  loading: { marginTop: space.xxl, marginHorizontal: space.xxl },
  highlight: { marginTop: space.xl, marginHorizontal: space.screenX, backgroundColor: color.accent, ...highlightCorners, padding: 20, gap: 10 },
  highlightText: { fontFamily: font.medium, fontSize: 14, lineHeight: 21 },
  barWrap: { gap: space.xs, paddingTop: space.xxs },
  track: { height: 6, borderRadius: 3, backgroundColor: 'rgba(21,10,43,0.18)', overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: color.bg },
  dates: { flexDirection: 'row', justifyContent: 'space-between' },
  section: { marginTop: space.xxl, marginHorizontal: space.xxl },
  sectionTitle: { paddingBottom: space.s },
  row: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: color.line, flexDirection: 'row', justifyContent: 'space-between', gap: space.m },
  rowLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  rowText: { flex: 1, gap: space.xxs },
  rowRight: { fontFamily: font.bold, flexShrink: 0 },
  pressed: { opacity: 0.7 },
});
