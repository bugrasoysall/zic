/**
 * Çıkış ve hesap silme.
 * Oturum açıksa: oturum kapanır, haritan ve arkadaşların hesapta kalır; bu cihazdaki kayıtlar silinir.
 * Oturum yoksa: bu cihazdaki kayıtlar silinip Karşılama'ya dönülür (tekrar giriş yapılacak bir hesap yok).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { hataMetni, hesabiSil, oturumuKapat } from './hesap';
import { bilgi, onayla } from './onay';
import { supabase, supabaseHazir } from './supabase';

/** Eski adla bırakılan depolama anahtarlarının öneki (CLAUDE.md: değiştirme). */
const ONEK = 'zodia_';

export async function cihazKayitlariniSil() {
  const anahtarlar = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(ONEK));
  if (anahtarlar.length) await AsyncStorage.multiRemove(anahtarlar);
}

async function oturumVar() {
  if (!supabaseHazir) return false;
  const { data } = await supabase.auth.getSession();
  return !!data.session;
}

function karsilamayaDon() {
  if (router.canDismiss()) router.dismissAll();
  router.replace('/karsilama');
}

/** Onay sorar; onaylanırsa çıkar ve Karşılama'ya döner. */
export async function cikisYap(onTemizle?: () => void) {
  const hesapli = await oturumVar();
  const tamam = await onayla(
    'Çıkış yap',
    hesapli
      ? 'Hesabından çıkış yapacaksın. Haritan ve arkadaşların hesabında kalır; tekrar giriş yapınca geri gelir.'
      : 'Bu cihazdaki haritan ve eklediğin kişiler silinecek. Yeni bir profille baştan başlarsın.',
    'Çıkış yap',
  );
  if (!tamam) return;
  if (hesapli) await oturumuKapat().catch(() => {});
  await cihazKayitlariniSil();
  onTemizle?.();
  karsilamayaDon();
}

/** İki aşamalı onay; hesap, harita ve arkadaşlıklar kalıcı olarak silinir (App Store kuralı). */
export async function hesabimiSil(onTemizle?: () => void) {
  const metin = 'Hesabın, haritan ve arkadaşlıkların kalıcı olarak silinecek. Bu geri alınamaz.';
  if (!(await onayla('Hesabımı sil', metin, 'Devam et'))) return;
  if (!(await onayla('Emin misin?', 'Silinen hesap geri getirilemez.', 'Hesabımı sil'))) return;
  try {
    await hesabiSil();
  } catch (e) {
    bilgi('Hesap silinemedi', hataMetni(e));
    return;
  }
  await cihazKayitlariniSil();
  onTemizle?.();
  karsilamayaDon();
}
