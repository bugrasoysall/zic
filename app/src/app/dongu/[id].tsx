import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useId, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { AppText } from '../../components';
import { aspectSentence, cachedCyclePeriods, dateRange, getCyclePeriods, periodId, sceneOf, type CyclePeriod } from '../../data/transits';
import { useBirthChart } from '../../data/use-birth-chart';
import TransitSahnesi from '../../components/donguler/TransitSahnesi';
import { color, font, highlightCorners, minTouch, radius, space } from '../../theme';

/**
 * Döngü detay ekranı. Üstte "ruh hâli peyzajı" sahnesi (components/donguler/TransitSahnesi), altında
 * tarih aralığı, başlık, açı cümlesi, 3 parçalı faz çubuğu ve content/transits.tr.json metinleri.
 * Bölümler kart değil, ince çizgilerle ayrılır.
 */
export default function DonguDetay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useBirthChart();
  const [period, setPeriod] = useState<CyclePeriod | null | undefined>(undefined);

  useEffect(() => {
    if (!data) return;
    const now = new Date();
    const birthKey = JSON.stringify(data.birth);
    const hit = cachedCyclePeriods(birthKey, now);
    const t = setTimeout(() => {
      const list = hit ?? getCyclePeriods(birthKey, data.chart, now);
      setPeriod(list.find((p) => periodId(p) === decodeURIComponent(String(id))) ?? null);
    }, hit ? 0 : 50);
    return () => clearTimeout(t);
  }, [data, id]);

  if (period === undefined) return <View style={styles.screen} />;
  if (period === null) return <NotFound />;
  return <Detail p={period} />;
}

function BackPill() {
  const insets = useSafeAreaInsets();
  const back = () => (router.canGoBack() ? router.back() : router.replace('/donguler'));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Döngüler'e dön" onPress={back} style={[styles.back, { top: insets.top }]}>
      <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden>
        <Path d="M15 5l-7 7 7 7" stroke={color.text} strokeWidth={2} />
      </Svg>
      <AppText variant="Nav/Default" style={styles.backText}>
        Döngüler
      </AppText>
    </Pressable>
  );
}

const PHASES = [
  { key: 'yaklasiyor', label: 'Yaklaşıyor' },
  { key: 'zirvede', label: 'Zirvede' },
  { key: 'cozuluyor', label: 'Çözülüyor' },
] as const;

function Detail({ p }: { p: CyclePeriod }) {
  const insets = useSafeAreaInsets();
  const sceneUid = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`; // aynı ekranda birden fazla sahne olursa clipPath kimlikleri çakışmasın
  const t = p.text;
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + space.xxxl }}>
      <View>
        <TransitSahnesi {...sceneOf(p)} uid={sceneUid} />
        <BackPill />
      </View>

      <View style={styles.body}>
        <AppText variant="Label/M" tone="accent2">
          {dateRange(p)}
        </AppText>
        <AppText accessibilityRole="header" style={styles.title}>
          {t.baslik}
        </AppText>
        <AppText variant="Body/M" tone="muted" style={styles.regular}>
          {aspectSentence(p)}
        </AppText>

        <View style={styles.phases} accessibilityLabel={`Faz: ${PHASES.find((x) => x.key === p.phase)?.label}`}>
          {PHASES.map((ph) => {
            const on = ph.key === p.phase;
            return (
              <View key={ph.key} style={styles.phase}>
                <View style={[styles.phaseBar, on && styles.phaseBarOn]} />
                <AppText variant="Label/S" tone={on ? 'text' : 'muted'} style={on ? styles.phaseOn : undefined}>
                  {ph.label}
                </AppText>
              </View>
            );
          })}
        </View>

        <Section first>
          <AppText style={styles.tema}>{t.tema}</AppText>
        </Section>

        <Section title="Nasıl hissettirebilir">
          <AppText variant="Body/M" tone="textSoft" style={styles.paragraph}>
            {t.nasilHissettirebilir}
          </AppText>
        </Section>

        <Section title="Ne için uygun">
          <Items items={t.neIcinUygun} kind="uygun" />
        </Section>

        <Section title="Nelere dikkat">
          <Items items={t.nelereDikkat} kind="dikkat" />
        </Section>

        <View style={styles.ask}>
          <AppText variant="Label/M" tone="onAccent">
            Kendine sor
          </AppText>
          <AppText tone="onAccent" style={styles.askText}>
            {t.kendineSor}
          </AppText>
        </View>
      </View>
    </ScrollView>
  );
}

function Section({ title, first, children }: { title?: string; first?: boolean; children: React.ReactNode }) {
  return (
    <View style={[styles.section, first && styles.sectionFirst]}>
      {title ? (
        <AppText variant="Heading/S" accessibilityRole="header">
          {title}
        </AppText>
      ) : null}
      {children}
    </View>
  );
}

function Items({ items, kind }: { items: string[]; kind: 'uygun' | 'dikkat' }) {
  return (
    <View>
      {items.map((it, i) => (
        <View key={i} style={[styles.item, i === 0 && styles.itemFirst]}>
          <View style={kind === 'uygun' ? styles.dot : styles.ring} />
          <AppText variant="Body/M" tone="textSoft" style={[styles.regular, styles.flex]}>
            {it}
          </AppText>
        </View>
      ))}
    </View>
  );
}

function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 64, paddingHorizontal: space.xxl, gap: space.m }]}>
      <BackPill />
      <AppText variant="Heading/L">Bu dönem artık listede yok</AppText>
      <AppText variant="Body/M" tone="muted" style={styles.regular}>
        Döngüler her gün yeniden hesaplanıyor. Güncel listeye dönüp tekrar seç.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  regular: { fontFamily: font.regular },
  back: {
    position: 'absolute',
    left: space.screenX,
    height: minTouch,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: radius.pill,
    backgroundColor: color.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  backText: { color: color.text, fontSize: 14, lineHeight: 17 },
  body: { paddingHorizontal: space.xxl, gap: space.s },
  title: { fontFamily: font.blackItalic, fontSize: 34, lineHeight: 37, letterSpacing: -0.68, color: color.text },
  phases: { flexDirection: 'row', gap: space.xs, marginTop: space.l },
  phase: { flex: 1, gap: space.xs },
  phaseBar: { height: 6, borderRadius: 3, backgroundColor: color.line },
  phaseBarOn: { backgroundColor: color.accent },
  phaseOn: { fontFamily: font.bold },
  section: { borderTopWidth: 1, borderTopColor: color.line, paddingTop: space.xxl, paddingBottom: space.xxl, gap: space.m },
  sectionFirst: { marginTop: space.xxl },
  tema: { fontFamily: font.regular, fontSize: 16, lineHeight: 25, color: color.textSoft },
  paragraph: { lineHeight: 22 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: 13, borderTopWidth: 1, borderTopColor: color.line },
  itemFirst: { borderTopWidth: 0, paddingTop: 0 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.accent2 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: color.muted },
  ask: { marginTop: space.xs, backgroundColor: color.accent, ...highlightCorners, paddingVertical: 24, paddingHorizontal: 22, gap: 10 },
  askText: { fontFamily: font.blackItalic, fontSize: 22, lineHeight: 27 },
});
