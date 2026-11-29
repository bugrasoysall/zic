import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { geriSayim, kisaSatir, tarih } from '../../components/donguler/dongu-metin';
import { centikSvg, halkaSvg } from '../../components/donguler/dongu-svg';
import type { BirthInfo } from '../../data/birth';
import { AY_UZUN } from '../../data/content';
import { cachedCyclePeriods, getCyclePeriods, periodId, sceneOf, type CyclePeriod } from '../../data/transits';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, space } from '../../theme';

/**
 * Ekran 8 · Döngüler — Figma "8 · Döngüler · kart listesi" (22:86), kart bileşeni DonguKarti (21:112).
 * İki bölüm: "Şu an etkin" (sarı kartlar) ve "Yaklaşan" (soluk mor kartlar). Kart dokununca detay sayfası açılır.
 * Ayrım motorun status alanından, halka ilerlemesi progress'ten. Metinler content/transits.tr.json'dan.
 */
export default function Donguler() {
  const data = useBirthChart();
  const insets = useSafeAreaInsets();
  const [today] = useState(() => new Date());
  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 120 }]}>
      <View style={styles.head}>
        <AppText variant="Heading/XL" accessibilityRole="header">
          Döngüler
        </AppText>
        <AppText variant="Body/M" tone="muted" style={styles.today}>
          {`${today.getDate()} ${AY_UZUN[today.getMonth()]} ${today.getFullYear()}, bugün`}
        </AppText>
      </View>
      {data ? <Periods birth={data.birth} chart={data.chart} /> : null}
    </ScrollView>
  );
}

const DAY = 86400000;
const daysUntil = (d: Date, now: Date) => Math.max(0, Math.ceil((d.getTime() - now.getTime()) / DAY));
const open = (p: CyclePeriod) => router.push(`/dongu/${encodeURIComponent(periodId(p))}`);

// Hesap ~1 sn sürebilir: sekme açılır açılmaz başlık görünsün, hesap hemen ardından yapılsın.
// Sonuç data/transits.ts içinde önbellekte; detay ekranı da aynısını kullanır.
function Periods({ birth, chart }: { birth: BirthInfo; chart: Chart }) {
  const [state, setState] = useState<{ periods: CyclePeriod[]; now: Date } | null>(null);

  useEffect(() => {
    const now = new Date();
    const birthKey = JSON.stringify(birth);
    const hit = cachedCyclePeriods(birthKey, now);
    const t = setTimeout(() => setState({ periods: hit ?? getCyclePeriods(birthKey, chart, now), now }), hit ? 0 : 50);
    return () => clearTimeout(t);
  }, [birth, chart]);

  if (!state) {
    return (
      <AppText variant="Body/S" tone="muted" style={styles.loading}>
        Dönemler hesaplanıyor
      </AppText>
    );
  }

  const active = state.periods.filter((p) => p.status === 'active');
  const upcoming = state.periods.filter((p) => p.status === 'upcoming');

  return (
    <>
      {active.length ? (
        <>
          <SectionTitle title="Şu an etkin" active first />
          {active.map((p) => (
            <Card key={periodId(p)} p={p} now={state.now} />
          ))}
        </>
      ) : null}
      <SectionTitle title="Yaklaşan" first={!active.length} />
      {upcoming.length ? (
        upcoming.map((p) => <Card key={periodId(p)} p={p} now={state.now} />)
      ) : (
        <AppText variant="Body/S" tone="muted" style={styles.empty}>
          Önümüzdeki 18 ayda yeni bir dönem görünmüyor.
        </AppText>
      )}
    </>
  );
}

function SectionTitle({ title, active, first }: { title: string; active?: boolean; first?: boolean }) {
  return (
    <AppText accessibilityRole="header" style={[styles.section, { paddingTop: first ? 18 : 14 }]} tone={active ? 'accent' : 'muted'}>
      {title}
    </AppText>
  );
}

/** DonguKarti: Etkin (sarı) / Yaklaşan (Derin Mor, soluk). Sağ alttaki çentik + ok detay sayfasına gider. */
function Card({ p, now }: { p: CyclePeriod; now: Date }) {
  const aktif = p.status === 'active';
  const { gezegen, grup, nokta } = sceneOf(p);
  const sayac = geriSayim(aktif, daysUntil(aktif ? p.end : p.entersAt, now));
  const range = `${tarih(p.start)} – ${tarih(p.end)}`;
  const line = kisaSatir(gezegen, grup, nokta);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${p.text.baslik}. ${range}. ${line}. ${sayac.sayi} ${sayac.birim}`}
      accessibilityHint="Dönemin ayrıntılarını açar"
      onPress={() => open(p)}
      style={({ pressed }) => [styles.card, aktif ? styles.cardActive : styles.cardUpcoming, pressed && styles.pressed]}
    >
      <View style={styles.ring}>
        <SvgXml xml={halkaSvg(aktif, p.progress)} width={72} height={72} style={StyleSheet.absoluteFill} />
        <AppText style={[styles.ringNum, { color: aktif ? color.onAccent : color.muted }]}>{sayac.sayi}</AppText>
        <AppText style={[styles.ringUnit, { color: aktif ? color.line : color.muted }]}>{sayac.birim}</AppText>
      </View>
      <View style={styles.text}>
        <AppText numberOfLines={1} style={[styles.title, { color: aktif ? color.onAccent : color.muted }]}>
          {p.text.baslik}
        </AppText>
        <AppText numberOfLines={1} style={[styles.date, { color: aktif ? color.accentInk : color.accent2 }]}>
          {range}
        </AppText>
        <AppText numberOfLines={1} style={[styles.line, { color: aktif ? color.line : color.muted }]}>
          {line}
        </AppText>
      </View>
      <SvgXml xml={centikSvg(aktif)} width={41} height={41} style={styles.notch} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { paddingHorizontal: space.screenX, gap: 12 },
  head: { paddingLeft: 4, gap: 6 },
  today: { fontFamily: font.regular, fontSize: 14, lineHeight: 22 },
  loading: { marginTop: space.xl, paddingLeft: 4 },
  empty: { paddingLeft: 4 },
  section: { paddingLeft: 4, fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingLeft: 14,
    paddingRight: 26,
    paddingVertical: 16,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 0,
    overflow: 'hidden',
  },
  cardActive: { backgroundColor: color.accent },
  cardUpcoming: { backgroundColor: color.surface, opacity: 0.85 },
  pressed: { opacity: 0.7 },
  ring: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center', gap: 1 },
  ringNum: { fontFamily: font.blackItalic, fontSize: 22, lineHeight: 24 },
  ringUnit: { fontFamily: font.medium, fontSize: 10, lineHeight: 13 },
  text: { flex: 1, gap: 5 },
  title: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 22 },
  date: { fontFamily: font.bold, fontSize: 13, lineHeight: 17 },
  line: { fontFamily: font.medium, fontSize: 12, lineHeight: 16 },
  notch: { position: 'absolute', right: 0, bottom: 0 },
});
