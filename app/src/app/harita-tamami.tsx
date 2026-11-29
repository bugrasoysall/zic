import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ChartWheel } from '../components';
import { BackPill } from '../components/BackPill';
import { PLANET_INFO } from '../data/content';
import { aspectLine, degreeText, natalAspects, PLANETS } from '../data/reading';
import { useBirthChart } from '../data/use-birth-chart';
import type { Body, BodyKey, Chart } from '../engine';
import { color, font, space } from '../theme';

/**
 * Haritanın tamamı: gerçek çark (Placidus), gezegen listesi ve açılar.
 * Eskiden Harita ekranının altındaki "Tüm haritayı gör" bölümüydü; Harita'daki "Haritanın tamamı" kartı
 * ve sağ üstteki çark düğmesi bu sayfayı açar.
 */
export default function HaritaTamami() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content chart={data.chart} />;
}

function Content({ chart }: { chart: Chart }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const aspects = natalAspects(chart);
  const b = chart.bodies;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 40, paddingHorizontal: space.xxl }}>
      <BackPill label="Harita" fallback="/harita" style={styles.back} />
      <AppText variant="Heading/XL" accessibilityRole="header" style={styles.title}>
        Haritanın tamamı
      </AppText>
      <View style={styles.wheel}>
        <ChartWheel chart={chart} size={Math.min(width - space.xxl * 2, 360)} />
      </View>
      <AppText variant="Label/S" tone="muted" style={styles.center}>
        {chart.timeKnown
          ? `Ev sistemi: ${chart.houses.system === 'placidus' ? 'Placidus' : 'Whole Sign'}`
          : 'Doğum saati girilmediği için evler ve yükselen tahminidir.'}
      </AppText>

      <AppText variant="Heading/S" accessibilityRole="header" style={styles.sectionTitle}>
        Gezegenler
      </AppText>
      <View>
        {PLANETS.map((k, i) => (
          <PlanetRow key={k} k={k} p={b[k]} last={i === PLANETS.length - 1} />
        ))}
      </View>

      <AppText variant="Heading/S" accessibilityRole="header" style={[styles.sectionTitle, { marginTop: space.xxxl }]}>
        Açılar
      </AppText>
      <View>
        {aspects.length ? (
          aspects.slice(0, 10).map((x, i, arr) => (
            <View key={i} style={[styles.row, i === arr.length - 1 && styles.rowLast]}>
              <AppText variant="Heading/XS" style={styles.flex}>
                {aspectLine(x)}
              </AppText>
              <AppText variant="Label/M" tone="muted" style={styles.semibold}>
                {x.asp.orb.toFixed(1)}° orb
              </AppText>
            </View>
          ))
        ) : (
          <AppText variant="Body/S" tone="muted">
            Belirgin bir açı yok.
          </AppText>
        )}
      </View>
      <AppText variant="Body/S" tone="muted" style={styles.note}>
        Açılar gezegenler arasındaki ilişkiyi gösterir. Üçgen ve sekstil akışı kolay enerjilerdir; kare ve karşıt zorlayıcı ama büyütücü gerilimler
        yaratır; kavuşumda iki enerji birleşir.
      </AppText>
    </ScrollView>
  );
}

/** Gezegen satırı: dokununca açıklaması açılır. */
function PlanetRow({ k, p, last }: { k: BodyKey; p: Body; last: boolean }) {
  const [open, setOpen] = useState(false);
  const info = PLANET_INFO[k];
  return (
    <View style={[styles.planet, last && styles.rowLast]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} style={[styles.row, styles.rowNoBorder]}>
        <View style={styles.flex}>
          <View style={styles.planetName}>
            <AppText variant="Heading/XS">{p.name}</AppText>
            {p.retrograde ? (
              <View style={styles.rx} accessibilityLabel="Geri hareket">
                <AppText style={styles.rxText}>Rx</AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="Body/S" tone="muted" style={styles.planetSub}>
            {p.sign}, {p.house}. ev
          </AppText>
        </View>
        <View style={styles.planetRight}>
          <AppText variant="Label/M" tone="muted" style={styles.semibold}>
            {degreeText(p.lon)}
          </AppText>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" style={open ? styles.chevOpen : undefined} aria-hidden>
            <Path d="M6 9l6 6 6-6" stroke={color.muted} strokeWidth={2} />
          </Svg>
        </View>
      </Pressable>
      {open ? (
        <View style={styles.detail}>
          <AppText variant="Body/M" tone="textSoft" style={styles.regular}>
            {info.what}
          </AppText>
          <AppText variant="Label/S" tone="accent" style={styles.detailHead}>
            {p.sign} burcunda, {p.house}. evde
          </AppText>
          <AppText variant="Body/M" tone="textSoft" style={styles.regular}>
            {info.in(p.sign)}
            {p.retrograde ? ' Doğduğunda geri hareket ediyordu: bu gezegenin temaları sende daha içe dönük ve düşünülerek yaşanır.' : ''}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  regular: { fontFamily: font.regular },
  semibold: { fontFamily: font.semibold },
  back: { marginLeft: space.screenX - space.xxl },
  title: { marginTop: space.xl },
  center: { textAlign: 'center', marginTop: space.s },
  wheel: { alignItems: 'center', marginTop: space.l },
  sectionTitle: { marginTop: space.xxl, paddingBottom: space.s },
  row: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: color.line, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: space.m },
  rowNoBorder: { borderTopWidth: 0 },
  rowLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  planet: { borderTopWidth: 1, borderTopColor: color.line },
  planetName: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  planetSub: { marginTop: 3 },
  planetRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chevOpen: { transform: [{ rotate: '180deg' }] },
  rx: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9, backgroundColor: color.accent2 },
  rxText: { fontFamily: font.extraboldItalic, fontSize: 11, lineHeight: 14, color: color.bg },
  detail: { paddingBottom: space.l },
  detailHead: { fontFamily: font.bold, marginTop: 10, marginBottom: 4 },
  note: { marginTop: space.m, lineHeight: 20 },
});
