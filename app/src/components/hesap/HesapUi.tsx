import type { ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { color, font, minTouch } from '../../theme';
import { AppText } from '../AppText';
import { BackPill } from '../BackPill';
import { Basilir } from '../Basilir';
import { HESAP_IKON } from './hesap-ikon';

/**
 * Hesap ve arkadaş ekranlarının ortak parçaları (Figma 9–10d):
 * sayfa iskeleti (geri hapı, 36 px başlık, açıklama), avatar, küçük hap butonlar, kişi satırı, ok'lu ayar satırı.
 */
export function HesapSayfasi({
  geri,
  geriYedek = '/harita',
  baslik,
  baslikBoy = 36,
  aciklama,
  children,
  alt,
  kaydir = true,
}: {
  geri: string;
  geriYedek?: string;
  baslik?: string;
  baslikBoy?: number;
  aciklama?: ReactNode;
  children?: ReactNode;
  /** Ekranın altına yapışan içerik (buton, not). */
  alt?: ReactNode;
  kaydir?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const icerik = (
    <>
      <BackPill label={geri} fallback={geriYedek} />
      {baslik ? (
        <AppText accessibilityRole="header" style={[styles.baslik, { fontSize: baslikBoy, lineHeight: baslikBoy * 1.08 }]}>
          {baslik}
        </AppText>
      ) : null}
      {aciklama ? <AppText style={styles.aciklama}>{aciklama}</AppText> : null}
      {children}
      <View style={styles.esnek} />
      {alt}
    </>
  );
  const pad = { paddingTop: insets.top + 6, paddingBottom: Math.max(insets.bottom, 34), paddingHorizontal: 24 };
  return (
    <KeyboardAvoidingView style={styles.ekran} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {kaydir ? (
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.dolgu, pad]}>
          {icerik}
        </ScrollView>
      ) : (
        <View style={[styles.ekran, pad]}>{icerik}</View>
      )}
    </KeyboardAvoidingView>
  );
}

export const ilkHarf = (s: string) => (s.trim().charAt(0) || '?').toLocaleUpperCase('tr');

export function Avatar({ ad, boy = 44, zemin = color.surface }: { ad: string; boy?: number; zemin?: string }) {
  return (
    <View style={[styles.avatar, { width: boy, height: boy, borderRadius: boy / 2, backgroundColor: zemin }]}>
      <AppText style={[styles.avatarHarf, { fontSize: boy * 0.41, lineHeight: boy * 0.5 }]}>{ilkHarf(ad)}</AppText>
    </View>
  );
}

type HapTur = 'sari' | 'cerceve' | 'soluk';
/** 36 px hap buton: sarı (İstek gönder, Kabul et), çerçeveli (Sil, Geri çek), soluk durum (İstek gönderildi, Arkadaşın). */
export function KucukButon({ etiket, tur, onPress, mesgul }: { etiket: string; tur: HapTur; onPress?: () => void; mesgul?: boolean }) {
  const st = tur === 'sari' ? styles.hapSari : tur === 'cerceve' ? styles.hapCerceve : styles.hapSoluk;
  const yazi = tur === 'sari' ? styles.hapYaziSari : tur === 'cerceve' ? styles.hapYaziCerceve : styles.hapYaziSoluk;
  const govde = (
    <View style={[styles.hap, st]}>
      {mesgul ? <ActivityIndicator size="small" color={tur === 'sari' ? color.onAccent : color.muted} /> : <AppText style={yazi}>{etiket}</AppText>}
    </View>
  );
  if (!onPress) return <View accessible accessibilityLabel={etiket}>{govde}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={etiket} disabled={mesgul} onPress={onPress} hitSlop={4} style={({ pressed }) => pressed && styles.basili}>
      {govde}
    </Pressable>
  );
}

/** Avatar + ad + alt satır + sağda eylemler. Satırlar arasında ince çizgi (son satırda yok). */
export function KisiSatiri({
  ad,
  metin,
  alt,
  sag,
  son,
  onPress,
  kalin = true,
}: {
  ad: string;
  /** Ad yerine gösterilecek cümle (avatar yine adın baş harfi). */
  metin?: string;
  alt?: string;
  sag?: ReactNode;
  son?: boolean;
  onPress?: () => void;
  /** false: bildirim cümlesi (15 px kalın, italik değil). */
  kalin?: boolean;
}) {
  const icerik = (
    <>
      <Avatar ad={ad} />
      <View style={styles.satirMetin}>
        <AppText style={kalin ? styles.satirAd : styles.satirCumle}>{metin ?? ad}</AppText>
        {alt ? <AppText style={styles.satirAlt}>{alt}</AppText> : null}
      </View>
      {sag}
    </>
  );
  const st = [styles.satir, !son && styles.cizgi];
  if (onPress)
    return (
      <Basilir accessibilityRole="button" onPress={onPress} style={st}>
        {icerik}
      </Basilir>
    );
  return <View style={st}>{icerik}</View>;
}

/** Profil ve panel satırı: yazı + (rozet) + ok. */
export function AyarSatiri({ etiket, onPress, rozet, soluk, ust, style }: { etiket: string; onPress: () => void; rozet?: string; soluk?: boolean; ust?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.ayar, ust && styles.ayarUst, style, pressed && styles.basili]}>
      <AppText style={[styles.ayarYazi, soluk && styles.ayarSoluk]}>{etiket}</AppText>
      {rozet ? (
        <View style={styles.rozet}>
          <AppText style={styles.rozetYazi}>{rozet}</AppText>
        </View>
      ) : null}
      <SvgXml xml={HESAP_IKON.ok()} width={16} height={16} />
    </Pressable>
  );
}

/** Kişi ekle paneli ve kişi menüsündeki satır: (ikon) + başlık + açıklama + (ok). */
export function PanelSatiri({ ikon, baslik, aciklama, onPress, son, ok = true, soluk, ince }: {
  ikon?: string; baslik: string; aciklama: string; onPress: () => void; son?: boolean; ok?: boolean; soluk?: boolean;
  /** true: başlık 16 px kalın düz (kişi menüsü); false: 16 px kalın italik (kişi ekle paneli). */
  ince?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={baslik} onPress={onPress} style={({ pressed }) => [styles.panelSatir, !son && styles.cizgi, pressed && styles.basili]}>
      {ikon ? (
        <View style={styles.panelIkon}>
          <SvgXml xml={ikon} width={22} height={22} />
        </View>
      ) : null}
      <View style={styles.satirMetin}>
        <AppText style={[ince ? styles.panelBaslikDuz : styles.panelBaslik, soluk && { color: color.muted }]}>{baslik}</AppText>
        <AppText style={styles.satirAlt}>{aciklama}</AppText>
      </View>
      {ok ? <SvgXml xml={HESAP_IKON.ok()} width={16} height={16} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ekran: { flex: 1, backgroundColor: color.bg },
  dolgu: { flexGrow: 1 },
  esnek: { flexGrow: 1, minHeight: 24 },
  baslik: { marginTop: 28, fontFamily: font.blackItalic, color: color.text },
  aciklama: { marginTop: 10, fontFamily: font.regular, fontSize: 15, lineHeight: 21, color: color.textSoft },
  avatar: { alignItems: 'center', justifyContent: 'center' },
  avatarHarf: { fontFamily: font.blackItalic, color: color.accent },
  hap: { height: 36, minWidth: 44, borderRadius: 999, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  hapSari: { backgroundColor: color.accent },
  hapCerceve: { borderWidth: 1.5, borderColor: color.line },
  hapSoluk: { backgroundColor: color.surface },
  hapYaziSari: { fontFamily: font.blackItalic, fontSize: 13, lineHeight: 18, color: color.onAccent },
  hapYaziCerceve: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.text },
  hapYaziSoluk: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.muted },
  basili: { opacity: 0.7 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  cizgi: { borderBottomWidth: 1, borderBottomColor: color.line },
  satirMetin: { flex: 1, gap: 2 },
  satirAd: { fontFamily: font.extraboldItalic, fontSize: 16, lineHeight: 22, color: color.text },
  satirCumle: { fontFamily: font.bold, fontSize: 15, lineHeight: 21, color: color.text },
  satirAlt: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
  ayar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 15, minHeight: minTouch, borderBottomWidth: 1, borderBottomColor: color.line },
  ayarUst: { borderTopWidth: 1, borderTopColor: color.line },
  ayarYazi: { flex: 1, fontFamily: font.bold, fontSize: 15, lineHeight: 21, color: color.text },
  ayarSoluk: { fontFamily: font.medium, color: color.muted },
  rozet: { height: 26, borderRadius: 999, paddingHorizontal: 14, backgroundColor: color.accent, justifyContent: 'center' },
  rozetYazi: { fontFamily: font.blackItalic, fontSize: 13, lineHeight: 18, color: color.onAccent },
  panelSatir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14 },
  panelIkon: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center' },
  panelBaslik: { fontFamily: font.extraboldItalic, fontSize: 16, lineHeight: 22, color: color.text },
  panelBaslikDuz: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: color.text },
});
