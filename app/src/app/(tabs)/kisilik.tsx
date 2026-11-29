import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import library from '../../../../content/kisilik.tr.json';
import { AppText } from '../../components';
import { BurcIkon, BurcRozet, burcOf } from '../../components/burc';
import { personalitySections, type LayerSection, type LayerText, type LayerTier, type PersonalityLibrary } from '../../data/personality';
import { dominantElement } from '../../data/reading';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, highlightCorners, minTouch, space } from '../../theme';

/**
 * Ekran 6 · Kişilik. Üstte Figma 6 başlığı (chip'ler Buğra'nın kararıyla kaldırıldı),
 * altında "Yakında: kişisel portren" sarı balonu, sonra content/kisilik.tr.json katmanları
 * (sira sırasıyla). Bölümler kart değil, ince çizgilerle ayrılır.
 * Öbekler (Buğra, 29.11.2026): Güneş/Ay/Yükselen tam bölüm; "Kişisel gezegenler" (Merkür, Venüs, Mars)
 * ve en altta daha sade "Sosyal gezegenler" (Jüpiter, Satürn) dokununca açılan satırlar, açılınca tam içerik.
 * Kişisel portre Supabase Edge Function ile gelecek; istemci Claude API'yi çağırmaz.
 */
const LIB = library as PersonalityLibrary;

export default function Kisilik() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content chart={data.chart} />;
}

function Content({ chart }: { chart: Chart }) {
  const insets = useSafeAreaInsets();
  const sun = chart.bodies.sun.sign;
  const sections = personalitySections(LIB, chart);
  const main = sections.filter((s) => s.tier === 'ana');
  const personal = sections.filter((s): s is TextSection => s.tier === 'kisisel' && s.kind === 'text');
  const social = sections.filter((s): s is TextSection => s.tier === 'sosyal' && s.kind === 'text');

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 110 }}>
      <View style={styles.head}>
        <AppText variant="Body/M" tone="muted" style={styles.regular}>
          Kişilik profilin
        </AppText>
        <View style={styles.signRow}>
          <AppText variant="Display/Sign" tone="accent" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} accessibilityRole="header" style={styles.flexShrink}>
            {sun}
          </AppText>
          <BurcRozet burc={burcOf(sun)} size={56} />
        </View>
        <AppText variant="Body/M" style={[styles.regular, styles.sub]}>
          {chart.timeKnown
            ? `Ay ${chart.bodies.moon.sign}, yükselen ${chart.angles.asc.sign}. ${dominantElement(chart)} elementi baskın.`
            : `Ay ${chart.bodies.moon.sign}. ${dominantElement(chart)} elementi baskın.`}
        </AppText>
      </View>

      {/* Kişisel portre: şimdilik yer tutucu (ekranın tek sarı bloğu) */}
      <View style={styles.portrait}>
        <AppText variant="Heading/M" tone="onAccent">
          Yakında: kişisel portren
        </AppText>
      </View>

      <View style={styles.layers}>
        {main.map((s, i) => (
          <View key={s.katman} style={[styles.layer, i === main.length - 1 && styles.layerLast]}>
            {s.kind === 'text' ? <Layer s={s} /> : <NeedsTime s={s} />}
          </View>
        ))}
      </View>

      <Group title="Kişisel gezegenler" tier="kisisel" items={personal} />
      <Group title="Sosyal gezegenler" tier="sosyal" items={social} />
    </ScrollView>
  );
}

function LayerLabel({ ad, soru }: { ad: string; soru: string }) {
  return (
    <AppText variant="Label/M" tone="accent2">
      {ad} · {soru}
    </AppText>
  );
}

type TextSection = Extract<LayerSection, { kind: 'text' }>;

function Layer({ s }: { s: TextSection }) {
  return (
    <>
      <LayerLabel ad={s.ad} soru={s.soru} />
      <View style={styles.titleBlock}>
        <View style={styles.burcRow}>
          <BurcIkon burc={burcOf(s.burc)} size={26} renk={color.accent} />
          <AppText variant="Heading/L" tone="accent" accessibilityRole="header">
            {s.burc}
          </AppText>
        </View>
        <AppText variant="Heading/M">{s.text.baslik}</AppText>
      </View>
      <LayerBody t={s.text} />
    </>
  );
}

/** Öbek: ara başlık + dokununca açılan satırlar. "sosyal" öbek daha sade (soluk etiket, küçük başlık). */
function Group({ title, tier, items }: { title: string; tier: LayerTier; items: TextSection[] }) {
  if (items.length === 0) return null;
  return (
    <View style={styles.group}>
      <AppText variant="Heading/S" tone={tier === 'sosyal' ? 'muted' : 'text'} accessibilityRole="header" style={styles.groupTitle}>
        {title}
      </AppText>
      {items.map((s, i) => (
        <Collapsible key={s.katman} s={s} quiet={tier === 'sosyal'} last={i === items.length - 1} />
      ))}
    </View>
  );
}

function Collapsible({ s, quiet, last }: { s: TextSection; quiet: boolean; last: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={[styles.row, last && styles.layerLast]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${s.ad}, ${s.burc}, ${s.text.baslik}`}
        onPress={() => setOpen((o) => !o)}
        style={({ pressed }) => [styles.rowHead, pressed && styles.pressed]}
      >
        <View style={styles.flex}>
          <AppText variant="Label/M" tone={quiet ? 'muted' : 'accent2'}>
            {s.ad} · {s.soru}
          </AppText>
          <View style={styles.rowTitle}>
            <BurcIkon burc={burcOf(s.burc)} size={quiet ? 18 : 22} renk={color.accent} />
            <AppText variant={quiet ? 'Heading/XS' : 'Heading/S'} tone="accent">
              {s.burc}
            </AppText>
            <AppText variant={quiet ? 'Heading/XS' : 'Heading/S'} style={styles.flex}>
              {s.text.baslik}
            </AppText>
          </View>
        </View>
        <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" style={open ? styles.chevOpen : undefined} aria-hidden>
          <Path d="M6 9l6 6 6-6" stroke={color.muted} strokeWidth={2} />
        </Svg>
      </Pressable>
      {open ? (
        <View style={styles.rowBody}>
          <LayerBody t={s.text} />
        </View>
      ) : null}
    </View>
  );
}

/** Katmanın metin gövdesi: özet, paragraf, Güçlü yanların, Gölge tarafın, Büyüme yönü, Kendine sor. */
function LayerBody({ t }: { t: LayerText }) {
  return (
    <>
      <AppText style={styles.ozet}>{t.ozet}</AppText>
      <AppText variant="Body/M" tone="textSoft" style={styles.paragraph}>
        {t.nasilGorunur}
      </AppText>

      <Sub title="Güçlü yanların">
        <Items items={t.gucluYanlar} kind="dot" />
      </Sub>
      <Sub title="Gölge tarafın">
        <Items items={t.golgeTaraf} kind="ring" />
      </Sub>
      <Sub title="Büyüme yönü">
        <AppText variant="Body/M" tone="textSoft" style={styles.paragraph}>
          {t.buyumeYonu}
        </AppText>
      </Sub>
      <Sub title="Kendine sor">
        <View style={styles.ask}>
          <AppText style={styles.askText}>{t.kendineSor}</AppText>
        </View>
      </Sub>
    </>
  );
}

function NeedsTime({ s }: { s: Extract<LayerSection, { kind: 'needsTime' }> }) {
  return (
    <>
      <LayerLabel ad={s.ad} soru={s.soru} />
      <AppText variant="Body/M" tone="muted" style={styles.regular}>
        Yükselen burcun için doğum saatin gerekiyor
      </AppText>
    </>
  );
}

function Sub({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.sub2}>
      <AppText variant="Heading/S">{title}</AppText>
      {children}
    </View>
  );
}

function Items({ items, kind }: { items: string[]; kind: 'dot' | 'ring' }) {
  return (
    <View>
      {items.map((it, i) => (
        <View key={i} style={[styles.item, i === 0 && styles.itemFirst]}>
          <View style={kind === 'dot' ? styles.dot : styles.ring} />
          <AppText variant="Body/M" tone="textSoft" style={[styles.regular, styles.flex]}>
            {it}
          </AppText>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  regular: { fontFamily: font.regular },
  head: { paddingHorizontal: space.xxl, gap: space.xs },
  sub: { paddingTop: space.xxs, color: color.text },
  portrait: { marginTop: space.xxl, marginHorizontal: space.screenX, backgroundColor: color.accent, ...highlightCorners, paddingVertical: 22, paddingHorizontal: 20 },
  layers: { marginTop: space.xxl, marginHorizontal: space.xxl },
  layer: { borderTopWidth: 1, borderTopColor: color.line, paddingVertical: space.xxl, gap: space.m },
  layerLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  titleBlock: { gap: 2 },
  ozet: { fontFamily: font.bold, fontSize: 16, lineHeight: 23, color: color.text },
  paragraph: { fontFamily: font.regular, lineHeight: 22 },
  sub2: { marginTop: space.m, gap: space.s },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.m, paddingVertical: 12, borderTopWidth: 1, borderTopColor: color.line },
  itemFirst: { borderTopWidth: 0, paddingTop: space.xxs },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.accent2 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5, borderColor: color.muted },
  ask: { borderLeftWidth: 3, borderLeftColor: color.accent, paddingLeft: 14 },
  askText: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 23, color: color.text },
  pressed: { opacity: 0.7 },
  chevOpen: { transform: [{ rotate: '180deg' }] },
  group: { marginTop: space.xxxl + space.s, marginHorizontal: space.xxl },
  groupTitle: { paddingBottom: space.s },
  row: { borderTopWidth: 1, borderTopColor: color.line },
  rowHead: { minHeight: minTouch + 20, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', gap: space.m },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: space.s, marginTop: 4 },
  signRow: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  flexShrink: { flexShrink: 1 },
  burcRow: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  rowBody: { paddingBottom: space.xxl, gap: space.m },
});
