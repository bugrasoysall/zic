import * as Clipboard from 'expo-clipboard';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SvgXml } from 'react-native-svg';
import { AppText, Button } from '../components';
import { AyarSatiri, Avatar, HesapSayfasi } from '../components/hesap/HesapUi';
import { HESAP_IKON } from '../components/hesap/hesap-ikon';
import { davetMetni, istekler, uygulamaBaglantisi, ZIC_ALAN_ADI } from '../data/arkadas';
import { profilim, type Profil } from '../data/hesap';
import { onbellekleriTemizle } from '../data/onbellek';
import { bilgi } from '../data/onay';
import { cikisYap, hesabimiSil } from '../data/oturum';
import { useBirthChart } from '../data/use-birth-chart';
import { color, font } from '../theme';

/**
 * 10c · Profilin (Figma 49:534): kimlik, Güneş/Ay/Yükselen, QR (okutan sana istek gönderebilir), davet bağlantısı,
 * ayar satırları. "Doğum bilgilerini düzenle" Figma'da yok; İstekler'in altına aynı satır stiliyle eklendi.
 */
export default function ProfilEkrani() {
  const data = useBirthChart();
  const [p, setP] = useState<Profil | null>(null);
  const [yeni, setYeni] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let on = true;
      profilim()
        .then((x) => {
          if (!on) return;
          // Girişte kullanıcı adı seçmeden çıkıldıysa önce onu seçsin
          if (!x) router.replace('/hesap/kullanici-adi');
          else setP(x);
        })
        .catch(() => {});
      istekler()
        .then((l) => on && setYeni(l.filter((i) => i.yon === 'gelen').length))
        .catch(() => {});
      return () => {
        on = false;
      };
    }, []),
  );

  const c = data?.chart;
  const uclu = c ? [`Güneş ${c.bodies.sun.sign}`, `Ay ${c.bodies.moon.sign}`, c.timeKnown ? `Yükselen ${c.angles.asc.sign}` : null].filter(Boolean).join(', ') : '';
  // Alan adı alınana kadar bağlantı yerine kullanıcı adı gösterilir ve o kopyalanır
  const gorunenBag = p ? (ZIC_ALAN_ADI ? `${ZIC_ALAN_ADI}/@${p.kullanici_adi}` : `@${p.kullanici_adi}`) : '';

  const kopyala = async () => {
    await Clipboard.setStringAsync(gorunenBag);
    bilgi('Kopyalandı', gorunenBag);
  };
  const paylas = () => {
    if (p) void Share.share({ message: davetMetni(p.kullanici_adi) }).catch(() => {});
  };

  return (
    <HesapSayfasi geri="Harita">
      <View style={styles.kimlik}>
        <Avatar ad={p?.gorunen_ad ?? data?.birth.name ?? ''} boy={72} />
        <View style={styles.ad}>
          <AppText accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.gorunen}>
            {p?.gorunen_ad ?? ''}
          </AppText>
          {p ? <AppText style={styles.kullanici}>@{p.kullanici_adi}</AppText> : null}
        </View>
      </View>
      {uclu ? <AppText style={styles.uclu}>{uclu}</AppText> : null}

      <View style={styles.davet}>
        <View style={styles.qr}>
          {p ? <QRCode value={uygulamaBaglantisi(p.kullanici_adi)} size={144} color={color.bg} backgroundColor={color.text} ecl="M" /> : null}
        </View>
        <AppText style={styles.qrNot}>Okutan kişi sana doğrudan istek gönderebilir.</AppText>
        <Pressable accessibilityRole="button" accessibilityLabel="Bağlantıyı kopyala" onPress={kopyala} style={({ pressed }) => [styles.bag, pressed && styles.basili]}>
          <AppText numberOfLines={1} style={styles.bagYazi}>{gorunenBag}</AppText>
          <SvgXml xml={HESAP_IKON.kopya()} width={20} height={20} />
        </Pressable>
      </View>

      <Button label="Davet bağlantısını paylaş" onPress={paylas} style={styles.paylas} />

      <View style={styles.satirlar}>
        <AyarSatiri ust etiket="İstekler" rozet={yeni ? `${yeni} yeni` : undefined} onPress={() => router.push('/bildirimler')} />
        <AyarSatiri etiket="Doğum bilgilerini düzenle" onPress={() => router.push('/dogum-bilgileri')} />
        <AyarSatiri etiket="Kullanıcı adını değiştir" onPress={() => router.push({ pathname: '/hesap/kullanici-adi', params: { degistir: '1' } })} />
        <AyarSatiri etiket="Engellediklerin" onPress={() => router.push('/engellediklerin')} />
        <AyarSatiri etiket="Çıkış yap" onPress={() => cikisYap(onbellekleriTemizle)} />
        <AyarSatiri etiket="Hesabımı sil" soluk onPress={() => hesabimiSil(onbellekleriTemizle)} />
      </View>
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  kimlik: { marginTop: 24, flexDirection: 'row', alignItems: 'center', gap: 16 },
  ad: { flex: 1, gap: 2 },
  gorunen: { fontFamily: font.blackItalic, fontSize: 26, lineHeight: 28, color: color.text },
  kullanici: { fontFamily: font.medium, fontSize: 14, lineHeight: 20, color: color.muted },
  uclu: { marginTop: 8, fontFamily: font.extraboldItalic, fontSize: 15, lineHeight: 21, color: color.accent },
  davet: { marginTop: 24, borderRadius: 28, backgroundColor: color.surface, padding: 22, gap: 14, alignItems: 'center' },
  qr: { width: 168, height: 168, borderRadius: 16, backgroundColor: color.text, alignItems: 'center', justifyContent: 'center' },
  qrNot: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted, textAlign: 'center' },
  bag: { alignSelf: 'stretch', height: 48, borderRadius: 16, backgroundColor: color.bg, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 12 },
  bagYazi: { flex: 1, fontFamily: font.boldItalic, fontSize: 15, lineHeight: 21, color: color.accent },
  basili: { opacity: 0.7 },
  paylas: { marginTop: 14 },
  satirlar: { marginTop: 26 },
});
