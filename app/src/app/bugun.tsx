import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../components';
import { BackPill } from '../components/BackPill';
import { AY_UZUN } from '../data/content';
import { todayReading } from '../data/reading';
import { useBirthChart } from '../data/use-birth-chart';
import type { Chart } from '../engine';
import { color, font, space } from '../theme';

/** Günün tam yorumu: Harita'daki sarı "Bugün" kartı açar. Metin todayReading'den (kısa + uzun). */
export default function Bugun() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content chart={data.chart} />;
}

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function Content({ chart }: { chart: Chart }) {
  const insets = useSafeAreaInsets();
  const [now] = useState(() => new Date());
  const [today] = useState(() => todayReading(chart, now));
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 40, paddingHorizontal: space.xxl }}>
      <BackPill label="Harita" fallback="/harita" style={styles.back} />
      <AppText variant="Heading/XL" accessibilityRole="header" style={styles.title}>
        Bugün
      </AppText>
      <AppText style={styles.date}>{`${now.getDate()} ${AY_UZUN[now.getMonth()]}, ${GUNLER[now.getDay()]}`}</AppText>
      <View style={styles.rule} />
      <AppText style={styles.lead}>{today.text}</AppText>
      <AppText style={styles.body}>{today.more}</AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  back: { marginLeft: space.screenX - space.xxl },
  title: { marginTop: space.xl },
  date: { marginTop: 6, fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.accent2 },
  rule: { height: 1, backgroundColor: color.line, marginTop: 22, marginBottom: 16 },
  lead: { fontFamily: font.bold, fontSize: 15, lineHeight: 22.5, color: color.text },
  body: { marginTop: 16, fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },
});
