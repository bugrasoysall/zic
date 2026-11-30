import { router, useFocusEffect } from 'expo-router';
import { Fragment, useCallback, useState } from 'react';
import { Share, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AppText, Button } from '../components';
import { HesapSayfasi, KisiSatiri, KucukButon } from '../components/hesap/HesapUi';
import { HESAP_IKON } from '../components/hesap/hesap-ikon';
import { arkadasligiBitir, bildirimler, bildirimleriOkunduYap, davetMetni, istegiYanitla, istekler, type Bildirim, type Istek } from '../data/arkadas';
import { hataMetni, profilim } from '../data/hesap';
import { bilgi, onceMetni } from '../data/onay';
import { color, font } from '../theme';

/**
 * 10b · Bildirimler (Figma 49:492): İstekler (gelen; Kabul et / Sil), Son hareketler (kabul edilenler → uyum raporu),
 * Gönderdiklerin (giden; Geri çek). Sayfa açılınca bildirimler okundu sayılır.
 */
export default function Bildirimler() {
  const [ist, setIst] = useState<Istek[] | null>(null);
  const [bil, setBil] = useState<Bildirim[]>([]);
  const [mesgul, setMesgul] = useState<string | null>(null);

  const yukle = useCallback(async () => {
    try {
      const [a, b] = await Promise.all([istekler(), bildirimler()]);
      setIst(a);
      setBil(b.filter((x) => x.tur === 'kabul'));
      void bildirimleriOkunduYap().catch(() => {});
    } catch (e) {
      setIst([]);
      bilgi('Bildirimler yüklenemedi', hataMetni(e));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void yukle();
    }, [yukle]),
  );

  const yap = async (anahtar: string, is: () => Promise<void>) => {
    setMesgul(anahtar);
    try {
      await is();
      await yukle();
    } catch (e) {
      bilgi('Olmadı', hataMetni(e));
    } finally {
      setMesgul(null);
    }
  };

  const davet = async () => {
    const p = await profilim().catch(() => null);
    if (p) void Share.share({ message: davetMetni(p.kullanici_adi) }).catch(() => {});
  };

  const gelen = (ist ?? []).filter((x) => x.yon === 'gelen');
  const giden = (ist ?? []).filter((x) => x.yon === 'giden');
  const bos = ist !== null && !gelen.length && !giden.length && !bil.length;

  return (
    <HesapSayfasi
      geri="Harita"
      baslik="Bildirimler"
      alt={!bos && ist ? <AppText style={styles.not}>Bir isteği silersen karşı tarafa bildirim gitmez.</AppText> : null}
    >
      {bos ? (
        <View style={styles.bos}>
          <AppText style={styles.bosYazi}>Henüz bildirimin yok. Arkadaşlarını kullanıcı adınla davet et.</AppText>
          <Button label="Davet bağlantısını paylaş" onPress={davet} />
        </View>
      ) : null}

      {gelen.length ? (
        <Bolum baslik="İstekler">
          {gelen.map((x, i) => (
            <KisiSatiri
              key={x.id}
              ad={x.kisi.gorunen_ad}
              alt={`@${x.kisi.kullanici_adi}   ${onceMetni(x.olusturma)}`}
              son={i === gelen.length - 1}
              sag={
                <View style={styles.ikili}>
                  <KucukButon etiket="Sil" tur="cerceve" mesgul={mesgul === `sil:${x.id}`} onPress={() => yap(`sil:${x.id}`, () => istegiYanitla(x.id, false))} />
                  <KucukButon etiket="Kabul et" tur="sari" mesgul={mesgul === `kabul:${x.id}`} onPress={() => yap(`kabul:${x.id}`, () => istegiYanitla(x.id, true))} />
                </View>
              }
            />
          ))}
        </Bolum>
      ) : null}

      {bil.length ? (
        <Bolum baslik="Son hareketler">
          {bil.map((x, i) => (
            <KisiSatiri
              key={x.id}
              kalin={false}
              ad={x.kisi.gorunen_ad}
              metin={`${x.kisi.gorunen_ad} isteğini kabul etti`}
              alt={`${onceMetni(x.olusturma)}, Uyumunuza bak`}
              son={i === bil.length - 1}
              onPress={() => router.push({ pathname: '/uyum/[ad]', params: { ad: `@${x.kisi.kullanici_adi}` } })}
              sag={<SvgXml xml={HESAP_IKON.ok()} width={16} height={16} />}
            />
          ))}
        </Bolum>
      ) : null}

      {giden.length ? (
        <Bolum baslik="Gönderdiklerin">
          {giden.map((x, i) => (
            <KisiSatiri
              key={x.id}
              ad={x.kisi.gorunen_ad}
              alt={`@${x.kisi.kullanici_adi}   bekliyor`}
              son={i === giden.length - 1}
              sag={<KucukButon etiket="Geri çek" tur="cerceve" mesgul={mesgul === `geri:${x.id}`} onPress={() => yap(`geri:${x.id}`, () => arkadasligiBitir(x.kisi.id))} />}
            />
          ))}
        </Bolum>
      ) : null}
    </HesapSayfasi>
  );
}

function Bolum({ baslik, children }: { baslik: string; children: React.ReactNode }) {
  return (
    <Fragment>
      <AppText accessibilityRole="header" style={styles.bolum}>{baslik}</AppText>
      <View style={styles.bolumIc}>{children}</View>
    </Fragment>
  );
}

const styles = StyleSheet.create({
  bolum: { marginTop: 24, fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 25, color: color.text },
  bolumIc: { marginTop: 4 },
  ikili: { flexDirection: 'row', gap: 8 },
  bos: { marginTop: 24, gap: 18 },
  bosYazi: { fontFamily: font.regular, fontSize: 15, lineHeight: 21, color: color.textSoft },
  not: { fontFamily: font.regular, fontSize: 12, lineHeight: 17, color: color.muted },
});
