import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText, Button } from '../../components';
import { AramaSatiri } from '../../components/hesap/AramaSatiri';
import { HesapSayfasi } from '../../components/hesap/HesapUi';
import { ara, type AramaSonucu } from '../../data/arkadas';
import { loadBirth } from '../../data/birth';
import { giriseBasla } from '../../data/giris-akisi';
import { useOturum } from '../../data/hesap';
import { color, font } from '../../theme';

/**
 * Davet bağlantısıyla açılış: zic://u/<ad>. Girişliyse o kişinin 10a satırı ("İstek gönder"), değilse önce 9.
 * (Expo Go'da zic:// şeması çalışmaz; gerçek kurulumda denenir.)
 */
export default function DavetAcilis() {
  const { ad: hamAd = '' } = useLocalSearchParams<{ ad: string }>();
  const ad = String(hamAd).replace(/^@+/, '').toLowerCase();
  const { oturum, hazir } = useOturum();
  const [kisi, setKisi] = useState<AramaSonucu | null | undefined>(undefined);

  useEffect(() => {
    if (!hazir || !oturum || !ad) return;
    ara(ad)
      .then((l) => setKisi(l.find((k) => k.kullanici_adi === ad) ?? null))
      .catch(() => setKisi(null));
  }, [hazir, oturum, ad]);

  const devam = async () => {
    // Haritası olmayan biri bağlantıyla geldiyse önce kendi haritası
    if (!(await loadBirth())) return router.replace('/karsilama');
    giriseBasla('Geri', `/u/${ad}`);
  };

  return (
    <HesapSayfasi geri="Harita" baslik={`@${ad}`} baslikBoy={32} aciklama="Seni Zic'te haritalarınızı birlikte okumaya çağırıyor.">
      <View style={styles.ic}>
        {!hazir ? null : !oturum ? (
          <Button label="Giriş yap ve istek gönder" onPress={devam} />
        ) : kisi === undefined ? null : kisi ? (
          <AramaSatiri k={kisi} son />
        ) : (
          <AppText style={styles.bos}>Bu kullanıcı bulunamadı.</AppText>
        )}
      </View>
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  ic: { marginTop: 24 },
  bos: { fontFamily: font.regular, fontSize: 15, lineHeight: 21, color: color.muted },
});
