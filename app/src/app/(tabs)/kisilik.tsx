import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ek from '../../../../content/kisilik-ek.tr.json';
import { AppText } from '../../components';
import { BurcIkon, burcOf } from '../../components/burc';
import { IKON } from '../../components/harita/harita-svg';
import { KartCentik, cardCorners } from '../../components/KartCentik';
import { ALAN_IKON } from '../../components/kisilik/kisilik-ikon';
import { Olcek } from '../../components/kisilik/Olcek';
import { alanlarOf, arketip, isikGolgeOf, mizacOf, soruKartlari, type SoruKarti } from '../../data/kisilik-veri';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, space } from '../../theme';

/**
 * Ekran 6 · Kişilik (Figma 34:232). Sıra: başlık (Güneş arketipi + üçlü etiketleri) → Kişisel portren (sarı) →
 * Seni anlatan sorular (8 kart → /gezegen/[key], geri "Kişilik") → Mizacın (→ /mizac) → Işık ve gölge →
 * Hayatın alanlarında (yatay kaydırma, → /alan/[id]).
 * Kişisel portre Supabase Edge Function ile gelecek; istemci Claude API'yi çağırmaz. Şimdilik kart bir şey yapmaz.
 */
export default function Kisilik() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content chart={data.chart} />;
}

const PORTRE = ek.portre.kart;

function Content({ chart }: { chart: Chart }) {
  const insets = useSafeAreaInsets();
  const b = chart.bodies;
  const ucu: [string, string][] = [
    ['Güneş', b.sun.sign],
    ['Ay', b.moon.sign],
    ...(chart.timeKnown ? ([['Yükselen', chart.angles.asc.sign]] as [string, string][]) : []),
  ];
  const sorular = soruKartlari(chart);
  const satirlar: SoruKarti[][] = [];
  for (let i = 0; i < sorular.length; i += 2) satirlar.push(sorular.slice(i, i + 2));
  const m = mizacOf(chart);
  const ig = isikGolgeOf(chart);
  const alan = alanlarOf(chart);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 14, paddingBottom: insets.bottom + 110, paddingHorizontal: space.screenX }}>
      {/* Başlık */}
      <View style={styles.head}>
        <AppText style={styles.kicker}>Kişiliğin</AppText>
        <AppText accessibilityRole="header" style={styles.title}>
          {arketip(chart)}
        </AppText>
        <View style={styles.triad}>
          {ucu.map(([ad, burc]) => (
            <View key={ad} style={styles.triadChip}>
              <BurcIkon burc={burcOf(burc)} size={18} renk={color.accent} />
              <AppText style={styles.triadText}>{`${ad} ${burc}`}</AppText>
            </View>
          ))}
        </View>
      </View>

      {/* Kişisel portren: portre Supabase ile gelene kadar boş hâli; dokununca bir şey yapmaz */}
      <View style={styles.portrait}>
        <AppText style={styles.portraitLabel}>{PORTRE.baslik}</AppText>
        <AppText style={styles.portraitTitle}>{PORTRE.dugme}</AppText>
        <AppText style={styles.portraitText}>{PORTRE.bos}</AppText>
        <KartCentik sari />
      </View>

      {/* Seni anlatan sorular */}
      <View style={styles.section}>
        <AppText accessibilityRole="header" style={styles.sectionTitle}>
          Seni anlatan sorular
        </AppText>
        <AppText style={styles.sectionSub}>Her biri haritanda bir gezegenden</AppText>
      </View>
      <View style={styles.grid}>
        {satirlar.map((row, i) => (
          <View key={i} style={styles.gridRow}>
            {row.map((s) => (
              <SoruKart key={s.katman} s={s} />
            ))}
          </View>
        ))}
      </View>

      {/* Mizacın */}
      <View style={styles.section}>
        <AppText accessibilityRole="header" style={styles.sectionTitle}>
          Mizacın
        </AppText>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Mizacın, ayrıntıları aç" onPress={() => router.push('/mizac')} style={({ pressed }) => [styles.mizac, pressed && styles.pressed]}>
        <AppText style={styles.mizacTitle}>{m.baslik}</AppText>
        {m.olcekler.map((o) => (
          <Olcek key={o.id} sol={o.sol} sag={o.sag} deger={o.deger} />
        ))}
        <KartCentik />
      </Pressable>

      {/* Işık ve gölge */}
      <View style={styles.section}>
        <AppText accessibilityRole="header" style={styles.sectionTitle}>
          Işık ve gölge
        </AppText>
      </View>
      <View style={styles.lightShadow}>
        <AppText style={[styles.chipsLabel, { color: color.accent }]}>Işık tarafın</AppText>
        <View style={styles.chips}>
          {ig.isik.map((x) => (
            <View key={x} style={styles.chip}>
              <SvgXml xml={IKON.isik} width={12} height={12} />
              <AppText style={styles.chipText}>{x}</AppText>
            </View>
          ))}
        </View>
        <AppText style={[styles.chipsLabel, { color: color.muted, marginTop: 6 }]}>Gölge tarafın</AppText>
        <View style={styles.chips}>
          {ig.golge.map((x) => (
            <View key={x} style={[styles.chip, styles.chipShadow]}>
              <SvgXml xml={IKON.golge} width={12} height={12} />
              <AppText style={[styles.chipText, { color: color.muted }]}>{x}</AppText>
            </View>
          ))}
        </View>
      </View>

      {/* Hayatın alanlarında (yatay kaydırma) */}
      <View style={styles.section}>
        <AppText accessibilityRole="header" style={styles.sectionTitle}>
          Hayatın alanlarında
        </AppText>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.areasScroll} contentContainerStyle={styles.areas}>
        {alan.map((a) => (
          <Pressable
            key={a.id}
            accessibilityRole="button"
            accessibilityLabel={`${a.ad}: ${a.kisa}`}
            onPress={() => router.push(`/alan/${a.id}`)}
            style={({ pressed }) => [styles.area, pressed && styles.pressed]}
          >
            <SvgXml xml={ALAN_IKON[a.id](26)} width={26} height={26} />
            <AppText style={styles.areaTitle}>{a.ad}</AppText>
            <AppText style={styles.areaText}>{a.kisa}</AppText>
            <AppText style={styles.areaSource}>{a.kaynak}</AppText>
            <KartCentik />
          </Pressable>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

function SoruKart({ s }: { s: SoruKarti }) {
  // Saat yoksa Yükselen kartı Doğum bilgileri'ni açar (saat eklenince Yükselen hesaplanır)
  const go = () => (s.burc ? router.push(`/gezegen/${s.key}?geri=kisilik`) : router.push('/dogum-bilgileri'));
  return (
    <Pressable accessibilityRole="button" onPress={go} style={({ pressed }) => [styles.q, pressed && styles.pressed]}>
      <AppText style={styles.qText}>{s.soru}</AppText>
      <View style={styles.qFoot}>
        {s.burc ? (
          <>
            <View style={styles.qSign}>
              <BurcIkon burc={burcOf(s.burc)} size={18} renk={color.accent} />
              <AppText style={styles.qSignText} numberOfLines={1}>{`${s.ad} ${s.burc}`}</AppText>
            </View>
            {s.baslik ? <AppText style={styles.qSub}>{s.baslik}</AppText> : null}
          </>
        ) : (
          <>
            <AppText style={styles.qSignText}>{s.ad}</AppText>
            <AppText style={styles.qSub}>Doğum saatin gerekiyor</AppText>
          </>
        )}
      </View>
      <KartCentik />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  pressed: { opacity: 0.7 },

  head: { paddingHorizontal: 4, gap: 6 },
  kicker: { fontFamily: font.regular, fontSize: 14, lineHeight: 21.7, color: color.muted },
  title: { fontFamily: font.blackItalic, fontSize: 40, lineHeight: 42, letterSpacing: -0.8, color: color.text },
  triad: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 8 },
  triadChip: { height: 30, borderRadius: 15, paddingLeft: 8, paddingRight: 12, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 6 },
  triadText: { fontFamily: font.bold, fontSize: 12, lineHeight: 15.6, color: color.textSoft },

  portrait: { marginTop: 22, backgroundColor: color.accent, ...cardCorners, paddingTop: 22, paddingBottom: 24, paddingLeft: 20, paddingRight: 34, gap: 10 },
  portraitLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.onAccent },
  portraitTitle: { fontFamily: font.blackItalic, fontSize: 26, lineHeight: 28.6, letterSpacing: -0.26, color: color.onAccent },
  portraitText: { fontFamily: font.medium, fontSize: 14, lineHeight: 20.3, color: color.accentInk },

  section: { paddingTop: 28, paddingBottom: 12, paddingLeft: 4, gap: 3 },
  sectionTitle: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.text },
  sectionSub: { fontFamily: font.regular, fontSize: 13, lineHeight: 20, color: color.muted },

  grid: { gap: 10 },
  gridRow: { flexDirection: 'row', gap: 10 },
  q: { flex: 1, height: 160, backgroundColor: color.surface, ...cardCorners, paddingLeft: 16, paddingRight: 8, paddingVertical: 16, justifyContent: 'space-between' },
  qText: { fontFamily: font.blackItalic, fontSize: 15, lineHeight: 17.25, color: color.text },
  qFoot: { gap: 6, paddingRight: 22 },
  qSign: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  qSignText: { flexShrink: 1, fontFamily: font.bold, fontSize: 12, lineHeight: 15.6, color: color.accent },
  qSub: { fontFamily: font.medium, fontSize: 13, lineHeight: 17, color: color.muted },

  mizac: { backgroundColor: color.surface, ...cardCorners, paddingTop: 20, paddingBottom: 26, paddingLeft: 18, paddingRight: 30, gap: 18 },
  mizacTitle: { fontFamily: font.blackItalic, fontSize: 17, lineHeight: 20.4, color: color.text },

  lightShadow: { paddingLeft: 4, gap: 10 },
  chipsLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 17, paddingLeft: 10, paddingRight: 13, paddingVertical: 8, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 7, maxWidth: '100%' },
  chipShadow: { backgroundColor: 'transparent', borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.line },
  chipText: { flexShrink: 1, fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },

  areasScroll: { marginHorizontal: -space.screenX },
  areas: { paddingHorizontal: space.screenX, gap: 10 },
  area: { width: 182, backgroundColor: color.surface, ...cardCorners, paddingLeft: 16, paddingRight: 26, paddingVertical: 18, gap: 10 },
  areaTitle: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.text },
  areaText: { flexGrow: 1, fontFamily: font.medium, fontSize: 13, lineHeight: 18.2, color: color.textSoft },
  areaSource: { fontFamily: font.semibold, fontSize: 11, lineHeight: 14.3, color: color.muted },
});
