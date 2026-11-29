import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { BackPill } from '../../components/BackPill';
import { BurcIkon, burcOf } from '../../components/burc';
import { KartCentik, cardCorners } from '../../components/KartCentik';
import { KesifBlok } from '../../components/KesifBlok';
import { kesifBlok } from '../../data/kesif';
import { ALAN_IKON } from '../../components/kisilik/kisilik-ikon';
import { alanlarOf, isAlanId, type AlanId } from '../../data/kisilik-veri';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, highlightCorners, space } from '../../theme';

/**
 * Hayat alanı detayı (Figma 35:331): Kişilik'teki Aşkta / İşte / Dostlukta kartları açar (id: ask | is | dostluk).
 * Metin content/kisilik-ek.tr.json'dan; "Biriyle uyumuna bak" Uyum sekmesine gider.
 */
export default function Alan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  const k = String(id);
  if (!isAlanId(k)) return <NotFound />;
  return <Content chart={data.chart} id={k} />;
}

/** "Biriyle uyumuna bak" kartının açıklaması; İşte kart gösterilmez. */
const UYUM_METNI: Record<AlanId, string | null> = {
  ask: 'Venüs ve Mars yerleşimlerin bir başkasınınkiyle nasıl buluşuyor?',
  dostluk: 'Bir arkadaşınla haritalarınızın nasıl buluştuğuna bak.',
  is: null,
};

function Content({ chart, id }: { chart: Chart; id: AlanId }) {
  const insets = useSafeAreaInsets();
  const a = alanlarOf(chart).find((x) => x.id === id)!;
  const kesif = useMemo(() => kesifBlok(chart, { tur: 'alan', id }), [chart, id]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 40, paddingHorizontal: space.xxl }}>
      <BackPill label="Kişilik" fallback="/kisilik" />
      <View style={styles.icon}>
        <SvgXml xml={ALAN_IKON[id](48)} width={48} height={48} />
      </View>
      <AppText accessibilityRole="header" style={styles.title}>
        {a.ad}
      </AppText>
      <AppText style={styles.summary}>{a.kisa}</AppText>
      <View style={styles.chip}>
        <BurcIkon burc={burcOf(a.burc)} size={18} renk={color.accent} />
        <AppText style={styles.chipText}>{a.kaynak}</AppText>
      </View>
      <View style={styles.rule}>
        <AppText style={styles.body}>{a.metin}</AppText>
      </View>
      <KesifBlok blok={kesif} />
      <View style={styles.tip}>
        <AppText style={styles.tipLabel}>Sana bir ipucu</AppText>
        <AppText style={styles.tipText}>{a.ipucu}</AppText>
      </View>
      {UYUM_METNI[id] ? (
        <Pressable accessibilityRole="button" onPress={() => router.navigate('/uyum')} style={({ pressed }) => [styles.compat, pressed && styles.pressed]}>
          <AppText style={styles.compatTitle}>Biriyle uyumuna bak</AppText>
          <AppText style={styles.compatText}>{UYUM_METNI[id]}</AppText>
          <KartCentik />
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 4, paddingHorizontal: space.xxl, gap: space.m }]}>
      <BackPill label="Kişilik" fallback="/kisilik" />
      <AppText variant="Heading/L">Bu alan bulunamadı</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  pressed: { opacity: 0.7 },
  icon: { marginTop: 24, width: 96, height: 96, borderRadius: 48, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  title: { marginTop: 18, fontFamily: font.blackItalic, fontSize: 36, lineHeight: 37.8, letterSpacing: -0.72, color: color.text },
  summary: { marginTop: 8, fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.accent },
  chip: { marginTop: 12, alignSelf: 'flex-start', height: 30, borderRadius: 15, paddingLeft: 8, paddingRight: 12, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipText: { fontFamily: font.bold, fontSize: 12, lineHeight: 15.6, color: color.textSoft },
  rule: { marginTop: 18, borderTopWidth: 1, borderTopColor: color.line, paddingTop: 18 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },
  tip: { marginTop: 22, backgroundColor: color.surface, ...highlightCorners, paddingTop: 20, paddingBottom: 22, paddingHorizontal: 20, gap: 8 },
  tipLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.muted },
  tipText: { fontFamily: font.blackItalic, fontSize: 19, lineHeight: 22.8, color: color.accent },
  compat: { marginTop: 12, backgroundColor: color.surface, ...cardCorners, paddingTop: 16, paddingBottom: 18, paddingLeft: 18, paddingRight: 34, gap: 6 },
  compatTitle: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 21.6, color: color.text },
  compatText: { fontFamily: font.regular, fontSize: 13, lineHeight: 18.85, color: color.muted },
});
