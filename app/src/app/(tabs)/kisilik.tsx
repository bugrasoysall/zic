import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Chip } from '../../components';
import { SD } from '../../data/content';
import { dominantElement } from '../../data/reading';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, space } from '../../theme';

/**
 * Ekran 6 · Kişilik — Figma "6 · Kişilik".
 * Başlık (Güneş burcu), anahtar kelime chip'leri, çizgilerle ayrılmış 6 özellik bölümü
 * (Figma'daki 3 + Buğra'nın istediği Yükselen, Aşk ve ilişki, Kariyer; aynı biçim).
 * Metinler index.html'deki burç profillerinden (SD) gelir.
 */
export default function Kisilik() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content chart={data.chart} />;
}

function Content({ chart }: { chart: Chart }) {
  const insets = useSafeAreaInsets();
  const sun = chart.bodies.sun.sign;
  const moon = chart.bodies.moon.sign;
  const asc = chart.angles.asc.sign;
  const sd = SD[sun];
  const element = dominantElement(chart);
  const chips = [...sd.kw, `${sd.el} elementi`];

  const traits = [
    { label: 'Güçlü yönler', tone: 'accent' as const, title: 'Seni benzersiz kılan', text: sd.str },
    { label: 'Büyüme alanların', tone: 'accent2' as const, title: 'Üzerinde çalışacakların', text: sd.ch },
    { label: 'Ay burcun', tone: 'muted' as const, title: 'İç dünyan', text: SD[moon].moon },
    {
      label: chart.timeKnown ? 'Yükselen' : 'Yükselen (tahmini)',
      tone: 'muted' as const,
      title: 'Dışarıdan nasıl görünürsün',
      text: SD[asc].rising,
    },
    { label: 'Aşk ve ilişki', tone: 'accent' as const, title: 'Sevginin dili', text: sd.love },
    { label: 'Kariyer', tone: 'accent2' as const, title: 'Hedeflerin ve yolun', text: sd.career },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 110 }}>
      <View style={styles.head}>
        <AppText variant="Body/M" tone="muted" style={styles.regular}>
          Kişilik profilin
        </AppText>
        <AppText variant="Display/Sign" tone="accent" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} accessibilityRole="header">
          {sun}
        </AppText>
        <AppText variant="Body/M" style={[styles.regular, styles.sub]}>
          Ay {moon}, yükselen {asc}
          {chart.timeKnown ? '' : ' (tahmini)'}. {element} elementi baskın.
        </AppText>
      </View>

      <View style={styles.chips}>
        {chips.map((c) => (
          <Chip key={c} label={c} />
        ))}
      </View>

      <View style={styles.traits}>
        {traits.map((t, i) => (
          <View key={t.label} style={[styles.trait, i === traits.length - 1 && styles.traitLast]}>
            <AppText variant="Label/S" tone={t.tone} style={styles.bold}>
              {t.label}
            </AppText>
            <AppText style={styles.traitTitle}>{t.title}</AppText>
            <AppText variant="Body/M" tone="textSoft" style={styles.paragraph}>
              {t.text}
            </AppText>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  regular: { fontFamily: font.regular },
  bold: { fontFamily: font.bold },
  head: { paddingHorizontal: space.xxl, gap: space.xs },
  sub: { paddingTop: space.xxs, color: color.text },
  chips: { marginTop: space.l, marginHorizontal: space.xxl, flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
  traits: { marginTop: 22, marginHorizontal: space.xxl },
  trait: { paddingVertical: space.l, borderTopWidth: 1, borderTopColor: color.line, gap: space.xs },
  traitLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  traitTitle: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.text },
  paragraph: { fontFamily: font.regular, lineHeight: 22 },
});
