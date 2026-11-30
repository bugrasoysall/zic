/**
 * Giriş akışı (Figma 9 → 9b → 9c → 9a). Girişi başlatan yer akışı açar; akış bitince giriş ekranları kapanır,
 * kullanıcı başladığı yere döner, varsa hedef sayfa açılır (ör. "Kullanıcı adıyla bul").
 */
import { router } from 'expo-router';
import { chartFromBirth, loadBirth, saveBirth, type BirthInfo } from './birth';
import { dogumBilgimiGetir, haritayiPaylas } from './hesap';
import { supabaseHazir } from './supabase';
import { bilgi } from './onay';

type Akis = { geri: string; hedef?: string };
let akis: Akis = { geri: 'Geri' };

/** geri: 9'daki geri hapının yazısı ("Uyum", "Harita"…), hedef: giriş bitince açılacak sayfa. */
export function giriseBasla(geri: string, hedef?: string) {
  if (!supabaseHazir) {
    bilgi('Hesap şu an kullanılamıyor', 'Biraz sonra tekrar dene.');
    return;
  }
  akis = { geri, hedef };
  router.push('/hesap');
}

export const girisAkisi = () => akis;

type Nav = { getState: () => { routes: { name: string }[] } | undefined };

/** Giriş ekranlarını (hesap/…) kapatır, sonra hedefi açar. Yerel doğum bilgisi yoksa hesaptan getirir. */
export async function girisiBitir(nav: Nav) {
  const yerel = await loadBirth();
  const acik = (nav.getState()?.routes ?? []).filter((r) => r.name.startsWith('hesap')).length;
  if (acik) router.dismiss(acik);

  if (!yerel) {
    // Yeni cihaz: haritayı hesaptan getir; o da yoksa Doğum bilgileri
    const uzak = await dogumBilgimiGetir().catch(() => null);
    if (uzak) {
      await saveBirth(uzak);
      router.replace('/hesaplaniyor');
    } else {
      router.push('/dogum-bilgileri');
    }
    return;
  }
  if (akis.hedef) router.push(akis.hedef as never);
}

/** Oturum açıksa haritayı paylaşır; hata olursa sessizce geçer (bir sonraki kayıtta tekrar dener). */
export async function haritayiSessizcePaylas(b?: BirthInfo | null) {
  if (!supabaseHazir) return;
  try {
    const birth = b ?? (await loadBirth());
    if (birth) await haritayiPaylas(birth, chartFromBirth(birth));
  } catch {
    // ağ yoksa ya da oturum kapalıysa sonra
  }
}
