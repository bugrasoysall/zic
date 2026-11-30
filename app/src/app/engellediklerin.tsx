import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../components';
import { HesapSayfasi, KisiSatiri, KucukButon } from '../components/hesap/HesapUi';
import { engeliKaldir, type Kisi } from '../data/arkadas';
import { engellediklerim } from '../data/arkadaslar';
import { hataMetni } from '../data/hesap';
import { bilgi } from '../data/onay';
import { color, font } from '../theme';

/** Profilin → Engellediklerin (Figma'da ayrı ekranı yok; 10b'nin satır diliyle). Engeli kaldırınca seni yeniden bulabilir. */
export default function Engellediklerin() {
  const [liste, setListe] = useState<Kisi[] | null>(null);
  const [mesgul, setMesgul] = useState<string | null>(null);

  const yukle = useCallback(() => {
    engellediklerim()
      .then(setListe)
      .catch((e) => {
        setListe([]);
        bilgi('Liste yüklenemedi', hataMetni(e));
      });
  }, []);
  useFocusEffect(yukle);

  const kaldir = async (k: Kisi) => {
    setMesgul(k.id);
    try {
      await engeliKaldir(k.id);
      setListe((l) => (l ?? []).filter((x) => x.id !== k.id));
    } catch (e) {
      bilgi('Engel kaldırılamadı', hataMetni(e));
    } finally {
      setMesgul(null);
    }
  };

  return (
    <HesapSayfasi geri="Profilin" geriYedek="/profil" baslik="Engellediklerin" aciklama="Engellediğin kişiler seni bulamaz ve istek gönderemez.">
      <View style={styles.liste}>
        {liste && !liste.length ? <AppText style={styles.bos}>Kimseyi engellemedin.</AppText> : null}
        {(liste ?? []).map((k, i) => (
          <KisiSatiri
            key={k.id}
            ad={k.gorunen_ad}
            alt={`@${k.kullanici_adi}`}
            son={i === (liste?.length ?? 0) - 1}
            sag={<KucukButon etiket="Engeli kaldır" tur="cerceve" mesgul={mesgul === k.id} onPress={() => kaldir(k)} />}
          />
        ))}
      </View>
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  liste: { marginTop: 18 },
  bos: { fontFamily: font.regular, fontSize: 15, lineHeight: 21, color: color.muted },
});
