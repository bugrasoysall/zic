/**
 * Çıkış yap. Hesap (Supabase) gelene kadar "çıkış" = bu cihazdaki kayıtları silip Karşılama'ya dönmek.
 * Hesap geldiğinde: oturumu kapatır, bilgiler sunucuda kalır (bu dosya o adımda güncellenecek).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Alert, Platform } from 'react-native';

/** Eski adla bırakılan depolama anahtarlarının öneki (CLAUDE.md: değiştirme). */
const ONEK = 'zodia_';

export async function cihazKayitlariniSil() {
  const anahtarlar = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(ONEK));
  if (anahtarlar.length) await AsyncStorage.multiRemove(anahtarlar);
}

/** Onay sorar; onaylanırsa kayıtları siler ve Karşılama'ya döner. */
export function cikisYap(onTemizle?: () => void) {
  const cik = async () => {
    await cihazKayitlariniSil();
    onTemizle?.();
    if (router.canDismiss()) router.dismissAll();
    router.replace('/karsilama');
  };
  // Web'de Alert düğmeleri çalışmaz; tarayıcının onay penceresiyle aynı akış
  if (Platform.OS === 'web') {
    if (window.confirm('Bu cihazdaki haritan ve eklediğin kişiler silinecek. Yeni bir profille baştan başlarsın.')) void cik();
    return;
  }
  Alert.alert(
    'Çıkış yap',
    'Bu cihazdaki haritan ve eklediğin kişiler silinecek. Yeni bir profille baştan başlarsın.',
    [
      { text: 'Vazgeç', style: 'cancel' },
      {
        text: 'Çıkış yap',
        style: 'destructive',
        onPress: cik,
      },
    ],
  );
}
