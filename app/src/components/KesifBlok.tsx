import { useState } from 'react';
import { LayoutAnimation, Platform, Pressable, StyleSheet, UIManager, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AppText } from './AppText';
import type { Kesif, KesifBlok as Blok } from '../data/kesif';
import { color, font, highlightCorners } from '../theme';

if (Platform.OS === 'android') UIManager.setLayoutAnimationEnabledExperimental?.(true);

const ok = (renk: string) =>
  `<svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="${renk}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/**
 * "Senin haritanda fark ettiklerimiz" bloğu (Figma: KesifBalon 46:360, KesifSatiri 46:364).
 * Balon ekrandaki tek sarı bloktur. Satıra dokununca açıklaması altında açılır.
 * yatayBosluk: ekranın içerik yığını kenar boşluğu vermiyorsa 24 ver (Gezegen detayı, Uyum raporu, Döngü detayı).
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
  const acilir = !!k.anlami && k.anlami !== k.satir;
  const icerik = (
    <>
      <View style={styles.satirUst}>
        <View style={styles.isaret} />
        <View style={{ flex: 1, gap: 3 }}>
          <AppText style={styles.satirBaslik}>{k.satirBaslik}</AppText>
          <AppText style={styles.satirMetin}>{acik ? k.anlami : k.satir}</AppText>
        </View>
        {acilir ? (
          <View style={{ transform: [{ rotate: acik ? '90deg' : '0deg' }] }}>
            <SvgXml xml={ok(color.muted)} width={16} height={16} />
          </View>
        ) : null}
      </View>
    </>
  );
  if (!acilir) return <View style={styles.satir}>{icerik}</View>;
  return (
    <Pressable
      style={styles.satir}
      accessibilityRole="button"
      accessibilityState={{ expanded: acik }}
      accessibilityHint={acik ? 'Açıklamayı kapatır' : 'Açıklamayı açar'}
      onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setAcik(!acik); }}
    >
      {icerik}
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
});
