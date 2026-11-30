import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText } from '../../components';
import { HesapSayfasi } from '../../components/hesap/HesapUi';
import { girisiBitir } from '../../data/giris-akisi';
import { hataMetni, kodGonder, koduDogrula, profilim } from '../../data/hesap';
import { color, font } from '../../theme';

/**
 * 9c · Giriş kodu (Figma 62:672): 6 kutu, tek gizli yazı alanı (iOS e-postadaki kodu klavyenin üstünde önerir).
 * 6 hane dolunca kendiliğinden doğrular. "Tekrar gönder" 60 saniyelik sayaçla.
 */
const HANE = 6;
const BEKLE = 60;

export default function Kod() {
  const { eposta = '' } = useLocalSearchParams<{ eposta: string }>();
  const navigation = useNavigation();
  const giris = useRef<ComponentRef<typeof TextInput>>(null);
  const [kod, setKod] = useState('');
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const [kalan, setKalan] = useState(BEKLE);
  const [odak, setOdak] = useState(true);

  useEffect(() => {
    if (kalan <= 0) return;
    const t = setTimeout(() => setKalan((k) => k - 1), 1000);
    return () => clearTimeout(t);
  }, [kalan]);

  const dogrula = async (k: string) => {
    setMesgul(true);
    setHata('');
    try {
      await koduDogrula(eposta, k);
      const p = await profilim();
      if (!p) router.push('/hesap/kullanici-adi');
      else await girisiBitir(navigation);
    } catch (err) {
      setHata(hataMetni(err));
      setKod('');
      giris.current?.focus();
    } finally {
      setMesgul(false);
    }
  };

  const yaz = (v: string) => {
    const temiz = v.replace(/\D/g, '').slice(0, HANE);
    setKod(temiz);
    if (hata) setHata('');
    if (temiz.length === HANE && !mesgul) void dogrula(temiz);
  };

  const tekrar = async () => {
    if (kalan > 0) return;
    try {
      await kodGonder(eposta);
      setKalan(BEKLE);
      setHata('');
    } catch (err) {
      setHata(hataMetni(err));
    }
  };

  const sayac = `${Math.floor(kalan / 60)}:${String(kalan % 60).padStart(2, '0')}`;

  return (
    <HesapSayfasi
      geri="Geri"
      baslik="Kodu gir"
      aciklama={`${eposta} adresine gönderdiğimiz 6 haneli kodu yaz.`}
      alt={<AppText style={styles.not}>{mesgul ? 'Kod kontrol ediliyor…' : 'Kodu yazınca kendiliğinden devam eder.'}</AppText>}
    >
      <Pressable accessibilityLabel="Giriş kodu" onPress={() => giris.current?.focus()} style={styles.kutular}>
        {Array.from({ length: HANE }, (_, i) => {
          const etkin = odak && (i === kod.length || (i === HANE - 1 && kod.length === HANE));
          return (
            <View key={i} style={[styles.kutu, etkin && styles.kutuEtkin]}>
              <AppText style={styles.hane}>{kod[i] ?? ''}</AppText>
            </View>
          );
        })}
        <TextInput
          ref={giris}
          value={kod}
          onChangeText={yaz}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          maxLength={HANE}
          autoFocus
          editable={!mesgul}
          caretHidden
          onFocus={() => setOdak(true)}
          onBlur={() => setOdak(false)}
          style={styles.gizli}
        />
      </Pressable>

      {hata ? <AppText style={styles.hata}>{hata}</AppText> : null}

      <View style={styles.tekrar}>
        <AppText style={styles.tekrarSoru}>Kod gelmedi mi?</AppText>
        <Pressable accessibilityRole="button" disabled={kalan > 0} onPress={tekrar} hitSlop={10}>
          <AppText style={[styles.tekrarBag, kalan > 0 && styles.soluk]}>{kalan > 0 ? `Tekrar gönder (${sayac})` : 'Tekrar gönder'}</AppText>
        </Pressable>
      </View>
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  kutular: { marginTop: 28, flexDirection: 'row', gap: 8 },
  kutu: { flex: 1, maxWidth: 50, height: 60, borderRadius: 16, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  kutuEtkin: { borderColor: color.accent },
  hane: { fontFamily: font.blackItalic, fontSize: 26, lineHeight: 28, color: color.text },
  // Kutuların üstünde görünmez yazı alanı: dokununca klavye açılır, iOS kodu önerir
  gizli: { ...StyleSheet.absoluteFill, opacity: 0.02, color: 'transparent' },
  hata: { marginTop: 14, fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.accent2 },
  tekrar: { marginTop: 16, flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  tekrarSoru: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.muted },
  tekrarBag: { fontFamily: font.bold, fontSize: 14, lineHeight: 20, color: color.accent2 },
  soluk: { opacity: 0.8 },
  not: { fontFamily: font.regular, fontSize: 12, lineHeight: 17, color: color.muted },
});
