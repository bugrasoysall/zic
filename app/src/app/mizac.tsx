import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../components';
import { BackPill } from '../components/BackPill';
import { KesifBlok } from '../components/KesifBlok';
import { Olcek } from '../components/kisilik/Olcek';
import { kesifBlok } from '../data/kesif';
import { mizacOf } from '../data/kisilik-veri';
import { useBirthChart } from '../data/use-birth-chart';
import type { Chart } from '../engine';
import { color, font, space } from '../theme';

/** Mizaç detayı (Figma 35:288): Kişilik'teki Mizacın kartı açar. Üç ölçek, her biri ince çizgiyle ayrılır. */
export default function Mizac() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content chart={data.chart} />;
}

function Content({ chart }: { chart: Chart }) {
  const insets = useSafeAreaInsets();
  const m = mizacOf(chart);
  const kesif = useMemo(() => kesifBlok(chart, { tur: 'mizac' }), [chart]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 40, paddingHorizontal: space.xxl }}>
      <BackPill label="Kişilik" fallback="/kisilik" />
      <AppText accessibilityRole="header" style={styles.title}>
        Mizacın
      </AppText>
      <AppText style={styles.summary}>{m.baslik}</AppText>
      <KesifBlok blok={kesif} />
      <View style={{ height: 10 }} />
      {m.olcekler.map((o) => (
        <View key={o.id} style={styles.block}>
          <AppText style={styles.blockTitle}>{o.baslik}</AppText>
          <Olcek buyuk sol={o.sol} sag={o.sag} deger={o.deger} />
          <AppText style={styles.body}>{o.metin}</AppText>
        </View>
      ))}
      <AppText style={styles.note}>{"Bu ölçekler, haritandaki on gezegenin ve Yükselen'in hangi element ve niteliklerde toplandığına göre hesaplanır."}</AppText>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  title: { marginTop: 24, fontFamily: font.blackItalic, fontSize: 36, lineHeight: 37.8, letterSpacing: -0.72, color: color.text },
  summary: { marginTop: 8, fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.accent },
  block: { borderTopWidth: 1, borderTopColor: color.line, paddingVertical: 18, gap: 12 },
  blockTitle: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.text },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },
  note: { fontFamily: font.regular, fontSize: 12, lineHeight: 15.6, color: color.muted },
});
