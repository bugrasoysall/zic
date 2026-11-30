import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { arkadasligiBitir, engelle, sikayetEt, type Kisi } from '../../data/arkadas';
import { arkadasOnbelleginiTemizle } from '../../data/arkadaslar';
import { hataMetni } from '../../data/hesap';
import { bilgi, onayla } from '../../data/onay';
import { color, font } from '../../theme';
import { AppText } from '../AppText';
import { Sheet } from '../Sheet';
import { Avatar, PanelSatiri } from './HesapUi';

/**
 * 10d · Kişi menüsü (Figma 49:806): arkadaşın uyum raporundaki "···".
 * Uyumu paylaş (şimdilik Yakında), Arkadaşlıktan çıkar ve Engelle (onaylı), Şikâyet et (kısa neden seçimi).
 */
const NEDENLER = ['Uygunsuz kullanıcı adı', 'Rahatsız edici davranış', 'Diğer'];

export function KisiMenusu({ visible, kisi, onClose }: { visible: boolean; kisi: Kisi; onClose: () => void }) {
  const [sikayet, setSikayet] = useState(false);
  const ad = kisi.gorunen_ad;

  const kapat = () => {
    onClose();
    setSikayet(false);
  };
  const uyumaDon = () => {
    arkadasOnbelleginiTemizle();
    if (router.canGoBack()) router.back();
    else router.replace('/uyum');
  };

  const cikar = async () => {
    kapat();
    if (!(await onayla('Arkadaşlıktan çıkar', `${ad} ile ikiniz de birbirinizin listesinden kalkarsınız.`, 'Çıkar'))) return;
    try {
      await arkadasligiBitir(kisi.id);
      uyumaDon();
    } catch (e) {
      bilgi('Olmadı', hataMetni(e));
    }
  };
  const engelleOnayli = async () => {
    kapat();
    if (!(await onayla('Engelle', `${ad} seni bulamaz ve istek gönderemez. Arkadaşlığınız da biter.`, 'Engelle'))) return;
    try {
      await engelle(kisi.id);
      uyumaDon();
    } catch (e) {
      bilgi('Olmadı', hataMetni(e));
    }
  };
  const sikayetGonder = async (neden: string) => {
    kapat();
    try {
      await sikayetEt(kisi.id, neden);
      bilgi('Şikâyetin bize ulaştı', 'İnceleyeceğiz. İstersen bu kişiyi engelleyebilirsin.');
    } catch (e) {
      bilgi('Şikâyet gönderilemedi', hataMetni(e));
    }
  };

  return (
    <Sheet visible={visible} onClose={kapat}>
      <View style={styles.kisi}>
        <Avatar ad={ad} zemin={color.bg} />
        <View style={styles.adlar}>
          <AppText style={styles.ad}>{ad}</AppText>
          <AppText style={styles.kullanici}>@{kisi.kullanici_adi}</AppText>
        </View>
      </View>
      {sikayet ? (
        <View>
          <AppText style={styles.soru}>Neden şikâyet ediyorsun?</AppText>
          {NEDENLER.map((n, i) => (
            <PanelSatiri key={n} ince ok={false} baslik={n} aciklama={i === 2 ? 'Bize kısaca bildirmiş olursun' : `${ad} hakkında`} onPress={() => sikayetGonder(n)} son={i === NEDENLER.length - 1} />
          ))}
        </View>
      ) : (
        <View>
          <PanelSatiri ince ok={false} baslik="Uyumu paylaş" aciklama="Raporu görsel olarak gönder" onPress={() => { kapat(); bilgi('Yakında', 'Uyum raporunu görsel olarak paylaşma bir sonraki sürümde gelecek.'); }} />
          <PanelSatiri ince ok={false} baslik="Arkadaşlıktan çıkar" aciklama="İkiniz de listeden kalkarsınız" onPress={cikar} />
          <PanelSatiri ince ok={false} baslik="Engelle" aciklama="Seni bulamaz, istek gönderemez" onPress={engelleOnayli} />
          <PanelSatiri ince ok={false} soluk baslik="Şikâyet et" aciklama="Uygunsuz ad ya da davranış" onPress={() => setSikayet(true)} son />
        </View>
      )}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  kisi: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  adlar: { gap: 2 },
  ad: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 25, color: color.text },
  kullanici: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
  soru: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.muted, marginBottom: 2 },
});
