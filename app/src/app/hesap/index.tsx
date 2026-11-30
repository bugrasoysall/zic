import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AppText, Basilir, Button } from '../../components';
import { HesapSayfasi } from '../../components/hesap/HesapUi';
import { HESAP_IKON } from '../../components/hesap/hesap-ikon';
import { girisAkisi } from '../../data/giris-akisi';
import { bilgi } from '../../data/onay';
import { color, font } from '../../theme';

/**
 * 9 · Hesap (Figma 48:407). Hesap isteğe bağlı; harita hesapsız çalışır.
 * Şimdilik yalnız e-posta çalışır: Apple geliştirici üyeliği gelince, Google bir sonraki pakette.
 */
export default function Hesap() {
  const yakinda = (ne: string) => bilgi(`${ne} ile giriş yakında`, 'Şimdilik e-posta ile devam edebilirsin.');
  return (
    <HesapSayfasi
      geri={girisAkisi().geri}
      baslik="Hesabını oluştur"
      aciklama="Arkadaşların seni kullanıcı adınla bulsun, haritan her cihazında seninle olsun. Haritanı hesaplamak için hesap gerekmez."
      alt={
        <View style={styles.alt}>
          <Basilir accessibilityRole="button" onPress={() => yakinda('Apple')} style={styles.apple}>
            <SvgXml xml={HESAP_IKON.apple} width={18} height={18} />
            <AppText style={styles.appleYazi}>Apple ile devam et</AppText>
          </Basilir>
          <Basilir accessibilityRole="button" onPress={() => yakinda('Google')} style={styles.google}>
            <SvgXml xml={HESAP_IKON.google} width={18} height={18} />
            <AppText style={styles.googleYazi}>Google ile devam et</AppText>
          </Basilir>
          <Button styleType="Secondary" label="E-posta ile devam et" onPress={() => router.push('/hesap/eposta')} />
          <AppText style={styles.yasal}>{"Devam ederek Kullanım Koşulları'nı ve KVKK Aydınlatma Metni'ni okuduğunu kabul edersin."}</AppText>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  alt: { gap: 10 },
  // Apple ve Google butonları kendi marka kurallarıyla (beyaz / koyu gri), Mor Sis dışında
  apple: { height: 56, borderRadius: 999, backgroundColor: '#FFFFFF', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  appleYazi: { fontFamily: font.semibold, fontSize: 17, lineHeight: 24, color: '#000000' },
  google: { height: 56, borderRadius: 999, backgroundColor: '#131314', borderWidth: 1, borderColor: '#8E918F', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  googleYazi: { fontFamily: font.medium, fontSize: 16, lineHeight: 22, color: '#E3E3E3' },
  yasal: { marginTop: 8, fontFamily: font.regular, fontSize: 12, lineHeight: 17, color: color.muted },
});
