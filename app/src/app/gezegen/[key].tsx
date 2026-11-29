import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { BackPill } from '../../components/BackPill';
import { BurcIkon, burcOf } from '../../components/burc';
import { gezegenSahnesi, type GezegenKey } from '../../components/harita/gezegenSahne';
import { GOK, gokSvg, IKON } from '../../components/harita/harita-svg';
import { KartCentik, cardCorners } from '../../components/KartCentik';
import { KesifBlok } from '../../components/KesifBlok';
import { AcilirAlan, useAcilma } from '../../components/Acilir';
import { useDerivedValue } from 'react-native-reanimated';
import { kesifBlok } from '../../data/kesif';
import { firstSentence, isDetailKey, planetDetail, signDegree, type PlanetDetail } from '../../data/planet-detail';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, highlightCorners, space } from '../../theme';

/**
 * Gezegen detayı — Figma "5a · Gezegen detayı" (29:224). Büyük üçlü ve gezegen kartları açar (/gezegen/sun … /gezegen/asc).
 * Metinler content/kisilik.tr.json'dan; Uranüs, Neptün, Plüton için PLANET_INFO, Güçlü yanlar / Gölge gizli.
 * "Sende nasıl görünür" ve "Büyüme yönün" kartları dokununca uzun metni açar. Premium şimdilik yalnız görünüm.
 */
export default function GezegenDetay() {
  const { key, geri } = useLocalSearchParams<{ key: string; geri?: string }>();
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  const k = String(key);
  // Kişilik'teki soru kartlarından gelindiyse geri düğmesi "‹ Kişilik"
  const back = geri === 'kisilik' ? { label: 'Kişilik', fallback: '/kisilik' } : { label: 'Harita', fallback: '/harita' };
  if (!isDetailKey(k)) return <NotFound back={back} />;
  return <Detail d={planetDetail(data.chart, k)} chart={data.chart} back={back} />;
}

const SCENE = { W: 390, H: 280 };

function Scene({ d, chart, width }: { d: PlanetDetail; chart: Chart; width: number }) {
  const s = width / SCENE.W;
  if (d.key === 'asc') {
    // Yükselen bir gezegen değil: doğduğun anın göğü (doğu ufku) gösterilir
    const h = (GOK.H * width) / GOK.W;
    return (
      <View style={{ width, height: h }}>
        <SvgXml xml={gokSvg(chart.angles.asc.lon, chart.bodies.sun.lon, chart.bodies.moon.lon)} width={width} height={h} />
        <View style={[styles.sceneSign, { left: 282 * s, top: h - 84 * s }]}>
          <BurcIkon burc={burcOf(d.sign)} size={48 * s} renk={color.accent} />
        </View>
      </View>
    );
  }
  return (
    <View style={{ width, height: SCENE.H * s }}>
      <SvgXml xml={gezegenSahnesi(d.key as GezegenKey)} width={width} height={SCENE.H * s} />
      <View style={[styles.sceneSign, { left: 282 * s, top: 196 * s }]}>
        <BurcIkon burc={burcOf(d.sign)} size={48 * s} renk={color.accent} />
      </View>
    </View>
  );
}

type Back = { label: string; fallback: string };

function Detail({ d, chart, back }: { d: PlanetDetail; chart: Chart; back: Back }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const t = d.text;
  const kesif = useMemo(() => (d.key === 'asc' ? null : kesifBlok(chart, { tur: 'gezegen', key: d.key })), [chart, d.key]);
  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
      <View>
        <Scene d={d} chart={chart} width={width} />
        <BackPill label={back.label} fallback={back.fallback} style={[styles.backFloat, { top: insets.top + 4 }]} />
      </View>

      {/* Kimlik */}
      <View style={styles.kimlik}>
        <AppText accessibilityRole="header" style={styles.title}>
          {d.title}
        </AppText>
        {t ? <AppText style={styles.subtitle}>{t.baslik}</AppText> : null}
        <AppText style={styles.body}>{t ? t.ozet : d.fallback?.what}</AppText>
      </View>

      {/* Kutucuklar */}
      <View style={styles.boxes}>
        <Box wide label="Burç" icon={<BurcIkon burc={burcOf(d.sign)} size={22} renk={color.accent} />} value={d.sign} />
        <Box label="Ev" icon={<SvgXml xml={IKON.ev} width={22} height={22} />} value={`${d.house}.`} />
        <Box label="Derece" icon={<SvgXml xml={IKON.derece} width={22} height={22} />} value={signDegree(d.lon)} />
      </View>

      <KesifBlok blok={kesif} yatayBosluk={space.xxl} />

      {t ? (
        <>
          <View style={[styles.chipsBlock, { paddingTop: 22 }]}>
            <AppText style={[styles.chipsTitle, { color: color.accent }]}>Güçlü yanların, ışık tarafın</AppText>
            <View style={styles.chips}>
              {t.gucluYanlar.map((x, i) => (
                <View key={i} style={styles.chip}>
                  <SvgXml xml={IKON.isik} width={14} height={14} />
                  <AppText style={styles.chipText}>{x}</AppText>
                </View>
              ))}
            </View>
          </View>
          <View style={[styles.chipsBlock, { paddingTop: 16 }]}>
            <AppText style={[styles.chipsTitle, { color: color.muted }]}>Gölge tarafın</AppText>
            <View style={styles.chips}>
              {t.golgeTaraf.map((x, i) => (
                <View key={i} style={[styles.chip, styles.chipShadow]}>
                  <SvgXml xml={IKON.golge} width={14} height={14} />
                  <AppText style={[styles.chipText, { color: color.muted }]}>{x}</AppText>
                </View>
              ))}
            </View>
          </View>
        </>
      ) : null}

      <View style={styles.cards}>
        <ExpandCard title="Sende nasıl görünür" text={t ? t.nasilGorunur : (d.fallback?.in ?? '')} />
        {t ? <ExpandCard title="Büyüme yönün" text={t.buyumeYonu} /> : null}

        {t ? (
          <View style={styles.ask}>
            <AppText style={styles.askLabel}>Kendine sor</AppText>
            <AppText style={styles.askText}>{t.kendineSor}</AppText>
          </View>
        ) : null}

        {/* Premium: şimdilik yalnız görünüm, dokununca bir şey yapmaz */}
        <View style={styles.premium}>
          <AppText style={styles.premiumLabel}>Premium</AppText>
          <AppText style={styles.premiumTitle}>{d.premiumTitle}</AppText>
          <AppText style={styles.premiumText}>{d.premiumText}</AppText>
          <View style={styles.premiumBtn}>
            <AppText style={styles.premiumBtnText}>Derin analizi aç</AppText>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function Box({ label, icon, value, wide }: { label: string; icon: React.ReactNode; value: string; wide?: boolean }) {
  return (
    // Burç kutusu daha geniş: uzun burç adları (İkizler, Yengeç) sığsın
    <View style={[styles.box, wide && styles.boxWide]}>
      <AppText style={styles.boxLabel}>{label}</AppText>
      <View style={styles.boxRow}>
        {icon}
        <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.boxValue}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

/** Kart: kısa metin (ilk cümle); dokununca uzun metin yayla açılır, kısa metin aynı anda kapanır. */
function ExpandCard({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  const p = useAcilma(open);
  const ters = useDerivedValue(() => 1 - p.value);
  const short = firstSentence(text);
  const hasMore = short.length < text.trim().length;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      onPress={() => setOpen((o) => !o)}
      disabled={!hasMore}
      style={styles.card}
    >
      <AppText style={styles.cardTitle}>{title}</AppText>
      {hasMore ? (
        <>
          <AcilirAlan ilerleme={ters}>
            <AppText style={styles.cardShort}>{short}</AppText>
          </AcilirAlan>
          <AcilirAlan ilerleme={p}>
            <AppText style={styles.cardLong}>{text}</AppText>
          </AcilirAlan>
        </>
      ) : (
        <AppText style={styles.cardShort}>{short}</AppText>
      )}
      <KartCentik />
    </Pressable>
  );
}

function NotFound({ back }: { back: Back }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 4, paddingHorizontal: space.screenX, gap: space.m }]}>
      <BackPill label={back.label} fallback={back.fallback} />
      <AppText variant="Heading/L">Bu gezegen bulunamadı</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  pressed: { opacity: 0.7 },
  backFloat: { position: 'absolute', left: space.screenX },
  sceneSign: { position: 'absolute' },

  kimlik: { paddingHorizontal: space.xxl, gap: 8 },
  title: { fontFamily: font.blackItalic, fontSize: 34, lineHeight: 36, letterSpacing: -0.68, color: color.text },
  subtitle: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22, color: color.accent },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },

  boxes: { paddingTop: 18, paddingHorizontal: space.screenX, flexDirection: 'row', gap: 10 },
  box: { flex: 1, backgroundColor: color.surface, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 14, gap: 8 },
  boxWide: { flex: 1.45 },
  boxLabel: { fontFamily: font.semibold, fontSize: 11, lineHeight: 14, color: color.muted },
  boxRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  boxValue: { flexShrink: 1, fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.text },

  chipsBlock: { paddingHorizontal: space.xxl, gap: 10 },
  chipsTitle: { fontFamily: font.bold, fontSize: 13, lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 34, borderRadius: 17, paddingLeft: 11, paddingRight: 14, paddingVertical: 7, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 7, maxWidth: '100%' },
  chipShadow: { backgroundColor: 'transparent', borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.line },
  chipText: { flexShrink: 1, fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },

  cards: { paddingTop: 22, paddingHorizontal: space.screenX, gap: 10 },
  card: { backgroundColor: color.surface, ...cardCorners, paddingTop: 16, paddingBottom: 18, paddingLeft: 18, paddingRight: 34, gap: 6 },
  cardTitle: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 22, color: color.text },
  cardShort: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: color.muted },
  cardLong: { fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },

  ask: { backgroundColor: color.surface, ...highlightCorners, paddingTop: 20, paddingBottom: 22, paddingHorizontal: 20, gap: 8 },
  askLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.muted },
  askText: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.accent },

  premium: { borderWidth: 1.5, borderColor: color.accent2, borderRadius: 28, padding: 20, gap: 10 },
  premiumLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.accent2 },
  premiumTitle: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.text },
  premiumText: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: color.muted },
  premiumBtn: { alignSelf: 'flex-start', height: 48, borderRadius: 24, paddingHorizontal: 22, backgroundColor: color.accent2, justifyContent: 'center' },
  premiumBtnText: { fontFamily: font.blackItalic, fontSize: 17, lineHeight: 20, color: color.bg },
});
