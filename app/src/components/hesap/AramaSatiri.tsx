import { router } from 'expo-router';
import { useState } from 'react';
import { istekGonder, type AramaSonucu, type Iliski } from '../../data/arkadas';
import { hataMetni } from '../../data/hesap';
import { bilgi } from '../../data/onay';
import { KisiSatiri, KucukButon } from './HesapUi';

/**
 * 10a'daki kişi satırı. Durumlar: yok → "İstek gönder" (sarı), gonderildi → "İstek gönderildi",
 * gelen → "Kabul et" (karşı taraf zaten istemişse istek göndermek kabul demek), arkadas → "Arkadaşın" (dokununca uyum raporu).
 */
export function AramaSatiri({ k, son }: { k: AramaSonucu; son?: boolean }) {
  const [iliski, setIliski] = useState<Iliski>(k.iliski);
  const [mesgul, setMesgul] = useState(false);

  const gonder = async () => {
    setMesgul(true);
    try {
      await istekGonder(k.id);
      setIliski(iliski === 'gelen' ? 'arkadas' : 'gonderildi');
    } catch (e) {
      bilgi('İstek gönderilemedi', hataMetni(e));
    } finally {
      setMesgul(false);
    }
  };

  const sag =
    iliski === 'yok' ? <KucukButon etiket="İstek gönder" tur="sari" mesgul={mesgul} onPress={gonder} />
    : iliski === 'gelen' ? <KucukButon etiket="Kabul et" tur="sari" mesgul={mesgul} onPress={gonder} />
    : iliski === 'gonderildi' ? <KucukButon etiket="İstek gönderildi" tur="soluk" />
    : <KucukButon etiket="Arkadaşın" tur="soluk" />;

  return (
    <KisiSatiri
      ad={k.gorunen_ad}
      alt={`@${k.kullanici_adi}`}
      sag={sag}
      son={son}
      onPress={iliski === 'arkadas' ? () => router.push({ pathname: '/uyum/[ad]', params: { ad: `@${k.kullanici_adi}` } }) : undefined}
    />
  );
}
