import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import type { Kesif, KesifBlok as Blok } from '../data/kesif';
import { color, font, highlightCorners } from '../theme';
import { AcilirAlan, DonenOk, useAcilma } from './Acilir';

/**
 * "Senin haritanda fark ettiklerimiz" bloğu (Figma: KesifBalon 46:360, KesifSatiri 46:364).
 * Balon ekrandaki tek sarı bloktur. Satıra dokununca açıklaması altında yayla açılır.
 * yatayBosluk: ekranın içerik yığını kenar boşluğu vermiyorsa 24 ver.
 */
export function KesifBlok({ blok, yatayBosluk = 0 }: { blok: Blok | null; yatayBosluk?: number }) {
  if (!blok || (!blok.balon && !blok.satirlar.length)) return null;
  return (
    <View style={[styles.wrap, { paddingHorizontal: yatayBosluk }]}>
      <AppText accessibilityRole="header" style={styles.baslik}>{blok.baslik}</AppText>
      {blok.balon ? (
        <View style={styles.balon} accessible accessibilityLabel={`${blok.balon.etiket}. ${blok.balon.bulgu}. ${blok.balon.anlami}`}>
          <AppText style={styles.etiket}>{blok.balon.etiket}</AppText>
          <AppText style={styles.bulgu}>{blok.balon.bulgu}</AppText>
          <AppText style={styles.anlami}>{blok.balon.anlami}</AppText>
        </View>
      ) : null}
      <View style={{ height: 6 }} />
      {blok.satirlar.map((k) => <Satir key={k.id} k={k} />)}
    </View>
  );
}

function Satir({ k }: { k: Kesif }) {
  const [acik, setAcik] = useState(false);
  const p = useAcilma(acik);
  const acilir = !!k.anlami && k.anlami !== k.satir;
  const ust = (
    <View style={styles.satirUst}>
      <View style={styles.isaret} />
      <View style={{ flex: 1, gap: 3 }}>
        <AppText style={styles.satirBaslik}>{k.satirBaslik}</AppText>
        <AppText style={styles.satirMetin}>{k.satir}</AppText>
      </View>
      {acilir ? <DonenOk ilerleme={p} renk={color.muted} /> : null}
    </View>
  );
  if (!acilir) return <View style={styles.satir}>{ust}</View>;
  return (
    <Pressable
      style={styles.satir}
      accessibilityRole="button"
      accessibilityState={{ expanded: acik }}
      accessibilityHint={acik ? 'Açıklamayı kapatır' : 'Açıklamayı açar'}
      onPress={() => setAcik((a) => !a)}
    >
      {ust}
      <AcilirAlan ilerleme={p}>
        <AppText style={styles.acilan}>{k.anlami}</AppText>
      </AcilirAlan>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingTop: 28, paddingBottom: 8 },
  baslik: { fontFamily: font.extraboldItalic, fontSize: 22, lineHeight: 24, color: color.text, marginBottom: 14 },
  balon: { backgroundColor: color.accent, ...highlightCorners, padding: 22, gap: 8 },
  etiket: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.onAccent },
  bulgu: { fontFamily: font.blackItalic, fontSize: 26, lineHeight: 28.6, color: color.onAccent },
  anlami: { fontFamily: font.regular, fontSize: 14, lineHeight: 19.6, color: color.onAccent },
  satir: { minHeight: 44, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: color.line },
  satirUst: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  isaret: { width: 8, height: 8, borderRadius: 4, backgroundColor: color.accent2 },
  satirBaslik: { fontFamily: font.extraboldItalic, fontSize: 16, lineHeight: 19, color: color.text },
  satirMetin: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
  acilan: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.textSoft, paddingTop: 10, paddingLeft: 20 },
});
