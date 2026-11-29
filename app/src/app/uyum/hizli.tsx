import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { BackPill } from '../../components/BackPill';
import { BurcIkon, burcOf } from '../../components/burc';
import { miniVennSvg } from '../../components/uyum/uyum-svg';
import { EL_COMPAT } from '../../data/compat';
import { useBirthChart } from '../../data/use-birth-chart';
import { hizliUyum } from '../../data/uyum-hesap';
import { color, font, space } from '../../theme';

const BURCLAR = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];

/**
 * Hızlı burç uyumu (Figma 39:334): iki burç seç, doğum bilgisi gerekmeden genel uyum.
 * Dokunulan burç sırayla birinci / ikinci seçime yazılır. Birinci seçim başta senin Güneş burcun.
 */
export default function Hizli() {
  const insets = useSafeAreaInsets();
  const data = useBirthChart();
  const [secim, setSecim] = useState<[string | null, string | null] | null>(null);
  const [sira, setSira] = useState<0 | 1>(1);
  const [a, b] = secim ?? [data?.chart.bodies.sun.sign ?? null, null];

  const sec = (burc: string) => {
    const next: [string | null, string | null] = [a, b];
    next[sira] = burc;
    setSecim(next);
    setSira(sira === 0 ? 1 : 0);
  };

  const sonuc = a && b ? hizliUyum(a, b, EL_COMPAT) : null;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 40, paddingHorizontal: space.screenX }}>
      <BackPill label="Uyum" fallback="/uyum" />
      <View style={styles.head}>
        <AppText accessibilityRole="header" style={styles.title}>
          Hızlı burç uyumu
        </AppText>
        <AppText style={styles.sub}>İki burç seç; doğum bilgisi gerekmeden genel bir uyuma bakalım.</AppText>
      </View>

      <View style={styles.picked}>
        <Secilen etiket="Birinci burç" burc={a} renk={color.accent} aktif={sira === 0} onPress={() => setSira(0)} />
        <Secilen etiket="İkinci burç" burc={b} renk={color.accent2} aktif={sira === 1} onPress={() => setSira(1)} />
      </View>

      <View style={styles.grid}>
        {[0, 1, 2].map((satir) => (
          <View key={satir} style={styles.gridRow}>
            {BURCLAR.slice(satir * 4, satir * 4 + 4).map((burc) => {
              const secili = burc === a ? color.accent : burc === b ? color.accent2 : null;
              return (
                <Pressable
                  key={burc}
                  accessibilityRole="button"
                  accessibilityState={{ selected: !!secili }}
                  onPress={() => sec(burc)}
                  style={({ pressed }) => [styles.cell, secili ? { borderColor: secili } : null, pressed && styles.pressed]}
                >
                  <BurcIkon burc={burcOf(burc)} size={24} />
                  <AppText style={[styles.cellText, secili ? { color: color.text } : null]}>{burc}</AppText>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {sonuc && a && b ? (
        <View style={styles.result}>
          <View style={styles.venn} accessible accessibilityLabel={`${a} ve ${b}, yüzde ${sonuc.puan} uyum`}>
            <SvgXml xml={miniVennSvg()} width={240} height={150} />
            <View style={[styles.abs, { left: 42, top: 60 }]}>
              <BurcIkon burc={burcOf(a)} size={30} renk={color.bg} />
            </View>
            <View style={[styles.abs, { left: 168, top: 60 }]}>
              <BurcIkon burc={burcOf(b)} size={30} renk={color.bg} />
            </View>
            <View style={styles.score}>
              <AppText style={styles.scorePct}>%</AppText>
              <AppText style={styles.scoreNum}>{sonuc.puan}</AppText>
            </View>
          </View>
          <View style={styles.text}>
            <View style={styles.chip}>
              <AppText style={styles.chipText}>{sonuc.iliski}</AppText>
            </View>
            <AppText style={styles.resultTitle}>{sonuc.baslik}</AppText>
            {sonuc.paragraflar.map((p) => (
              <AppText key={p} style={styles.body}>
                {p}
              </AppText>
            ))}
            <AppText style={styles.note}>Bu genel bir burç uyumu. Kişiyi eklersen haritalarınızın tamamına göre okuruz.</AppText>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.navigate({ pathname: '/uyum', params: { ekle: String(Date.now()) } })}
              style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}
            >
              <AppText style={styles.addText}>Kişi olarak ekle</AppText>
            </Pressable>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

function Secilen({ etiket, burc, renk, aktif, onPress }: { etiket: string; burc: string | null; renk: string; aktif: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${etiket}: ${burc ?? 'seçilmedi'}`}
      accessibilityState={{ selected: aktif }}
      onPress={onPress}
      style={[styles.box, { borderColor: aktif || burc ? renk : color.line }]}
    >
      <View style={[styles.boxIcon, { backgroundColor: burc ? renk : color.line }]}>{burc ? <BurcIkon burc={burcOf(burc)} size={26} renk={color.bg} /> : null}</View>
      <View style={styles.boxText}>
        <AppText style={styles.boxLabel}>{etiket}</AppText>
        <AppText style={[styles.boxSign, !burc && { color: color.muted }]} numberOfLines={1}>
          {burc ?? 'Seç'}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  pressed: { opacity: 0.7 },
  abs: { position: 'absolute' },
  head: { marginTop: 22, paddingLeft: 4, gap: 6 },
  title: { fontFamily: font.blackItalic, fontSize: 32, lineHeight: 33.6, letterSpacing: -0.64, color: color.text },
  sub: { fontFamily: font.regular, fontSize: 14, lineHeight: 21.7, color: color.muted },
  picked: { marginTop: 22, flexDirection: 'row', gap: 10 },
  box: { flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 24, borderWidth: 1.5, backgroundColor: color.surface },
  boxIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  boxText: { flex: 1, gap: 2 },
  boxLabel: { fontFamily: font.semibold, fontSize: 11, lineHeight: 14.3, color: color.muted },
  boxSign: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 21.6, color: color.text },
  grid: { marginTop: 14, gap: 8 },
  gridRow: { flexDirection: 'row', gap: 8 },
  cell: { flex: 1, minWidth: 0, alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 10, borderRadius: 18, borderWidth: 1.5, borderColor: 'transparent', backgroundColor: color.surface },
  cellText: { fontFamily: font.semibold, fontSize: 11, lineHeight: 14.3, color: color.muted },
  result: { marginTop: 26, gap: 10 },
  venn: { alignSelf: 'center', width: 240, height: 150 },
  score: { position: 'absolute', left: 0, right: 0, top: 55, flexDirection: 'row', justifyContent: 'center', alignItems: 'baseline', gap: 1 },
  scorePct: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.accent },
  scoreNum: { fontFamily: font.blackItalic, fontSize: 38, lineHeight: 40, letterSpacing: -0.76, color: color.text },
  text: { paddingHorizontal: 4, gap: 8 },
  chip: { alignSelf: 'flex-start', height: 28, borderRadius: 14, paddingHorizontal: 12, backgroundColor: color.surface, justifyContent: 'center' },
  chipText: { fontFamily: font.bold, fontSize: 12, lineHeight: 15.6, color: color.textSoft },
  resultTitle: { fontFamily: font.blackItalic, fontSize: 24, lineHeight: 27.6, letterSpacing: -0.24, color: color.text },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 23.25, color: color.textSoft },
  note: { fontFamily: font.regular, fontSize: 12, lineHeight: 17.4, color: color.muted },
  addBtn: { marginTop: 4, alignSelf: 'flex-start', height: 48, borderRadius: 24, borderWidth: 1.5, borderColor: color.accent, paddingHorizontal: 22, justifyContent: 'center' },
  addText: { fontFamily: font.blackItalic, fontSize: 17, lineHeight: 20.4, color: color.accent },
});
