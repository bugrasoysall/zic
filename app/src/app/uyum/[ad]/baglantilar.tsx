import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../../components';
import { BackPill } from '../../../components/BackPill';
import { compatHarita } from '../../../data/compat';
import { useUyumKisisi, type UyumKisisi } from '../../../data/use-uyum-kisisi';
import { useBirthChart } from '../../../data/use-birth-chart';
import type { Chart } from '../../../engine';
import { color, font, space } from '../../../theme';

/** Gezegen bağlantıları: uyum raporundaki kart açar. İki harita arasındaki açılar, ince çizgilerle ayrılmış satırlar. */
export default function Baglantilar() {
  const { ad } = useLocalSearchParams<{ ad: string }>();
  const data = useBirthChart();
  const kisi = useUyumKisisi(String(ad));
  if (!data || kisi === undefined) return <View style={styles.screen} />;
  return <Content myName={data.birth.name} chart={data.chart} person={kisi} anahtar={String(ad)} />;
}

function Content({ myName, chart, person, anahtar }: { myName: string; chart: Chart; person: UyumKisisi | null; anahtar: string }) {
  const insets = useSafeAreaInsets();
  const ad = person?.ad ?? anahtar;
  const rows = useMemo(() => (person ? compatHarita(myName, chart, person.harita, person.ad).rows : []), [myName, chart, person]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 40, paddingHorizontal: space.xxl }}>
      <BackPill label={ad} fallback={`/uyum/${encodeURIComponent(anahtar)}`} />
      <AppText accessibilityRole="header" style={styles.title}>
        Gezegen bağlantıları
      </AppText>
      <AppText style={styles.sub}>İki haritanız arasındaki açılar. Derece ne kadar küçükse bağlantı o kadar güçlü hissedilir.</AppText>
      {!person ? (
        <AppText style={styles.empty}>Bu kişi bulunamadı.</AppText>
      ) : rows.length === 0 ? (
        <AppText style={styles.empty}>Belirgin bir gezegen bağlantısı yok.</AppText>
      ) : (
        <View style={styles.list}>
          {rows.map((row, i) => (
            <View key={row.key} style={[styles.row, i === rows.length - 1 && styles.rowLast]}>
              <View style={styles.rowText}>
                <AppText style={styles.rowTitle}>
                  {row.aN} {row.aspectName} {row.bN}
                </AppText>
                {row.desc ? <AppText style={styles.rowDesc}>{row.desc}</AppText> : null}
              </View>
              <AppText style={styles.orb}>{row.orb.toFixed(1)}°</AppText>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  title: { marginTop: 24, fontFamily: font.blackItalic, fontSize: 32, lineHeight: 33.6, letterSpacing: -0.64, color: color.text },
  sub: { marginTop: 8, fontFamily: font.regular, fontSize: 14, lineHeight: 21.7, color: color.muted },
  empty: { marginTop: 22, fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },
  list: { marginTop: 22 },
  row: { paddingVertical: 16, borderTopWidth: 1, borderTopColor: color.line, flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  rowLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  rowText: { flex: 1, gap: 4 },
  rowTitle: { fontFamily: font.extraboldItalic, fontSize: 16, lineHeight: 20.8, color: color.text },
  rowDesc: { fontFamily: font.regular, fontSize: 14, lineHeight: 21, color: color.textSoft },
  orb: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.muted },
});
