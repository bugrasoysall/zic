import { router } from 'expo-router';
import { Share, View } from 'react-native';
import { davetMetni } from '../../data/arkadas';
import { giriseBasla } from '../../data/giris-akisi';
import { profilim } from '../../data/hesap';
import { Sheet } from '../Sheet';
import { PanelSatiri } from './HesapUi';
import { HESAP_IKON } from './hesap-ikon';

/**
 * 10 · Kişi ekle paneli (Figma 48:462). Uyum'daki kişi ekle ikonu, "Birini ekle" kartı ve hızlı menüdeki Kişi ekle açar.
 * Kullanıcı adıyla bul ve Davet bağlantısı gönder hesap ister: girişsizse önce 9 · Hesap.
 */
export function KisiEklePaneli({ visible, onClose, onElle, oturumAcik }: { visible: boolean; onClose: () => void; onElle: () => void; oturumAcik: boolean }) {
  const bul = () => {
    onClose();
    if (oturumAcik) router.push('/arkadas-bul');
    else giriseBasla('Uyum', '/arkadas-bul');
  };
  const davet = async () => {
    onClose();
    if (!oturumAcik) return giriseBasla('Uyum');
    const p = await profilim().catch(() => null);
    if (!p) return router.push('/hesap/kullanici-adi');
    void Share.share({ message: davetMetni(p.kullanici_adi) }).catch(() => {});
  };
  const elle = () => {
    onClose();
    onElle();
  };
  return (
    <Sheet visible={visible} title="Birini ekle" subtitle="Haritalarınızı yan yana okumak için." onClose={onClose}>
      <View>
        <PanelSatiri ikon={HESAP_IKON.ara()} baslik="Kullanıcı adıyla bul" aciklama="Zic kullanan biri; istek gönderirsin" onPress={bul} />
        <PanelSatiri ikon={HESAP_IKON.baglanti()} baslik="Davet bağlantısı gönder" aciklama="Henüz Zic kullanmayan biri için" onPress={davet} />
        <PanelSatiri ikon={HESAP_IKON.kalem()} baslik="Bilgileri elle gir" aciklama="Doğum bilgilerini sen yazarsın" onPress={elle} son />
      </View>
    </Sheet>
  );
}
