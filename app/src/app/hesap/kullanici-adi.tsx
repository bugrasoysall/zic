import { router, useLocalSearchParams, useNavigation } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AppText, Button, InputField } from '../../components';
import { HesapSayfasi } from '../../components/hesap/HesapUi';
import { HESAP_IKON } from '../../components/hesap/hesap-ikon';
import { ZIC_ALAN_ADI } from '../../data/arkadas';
import { loadBirth, saveBirth } from '../../data/birth';
import { girisiBitir, haritayiSessizcePaylas } from '../../data/giris-akisi';
import { hataMetni, kullaniciAdiBosMu, profilim, profilKaydet } from '../../data/hesap';
import { kullaniciAdiHatasi, kullaniciAdiOner, kullaniciAdiYaz } from '../../data/kullanici-adi';
import { color, font } from '../../theme';

/**
 * 9a · Kullanıcı adı (Figma 48:428). İlk girişte profil yoksa açılır; Profilin'den "Kullanıcı adını değiştir" ile de (?degistir=1).
 * Ad yerel doğum kaydındaki kullanıcı adıyla dolu gelir. Yazarken 400 ms bekleyip sunucuya "boş mu" diye sorulur.
 */
type Durum = 'bos' | 'alinmis' | 'bakiliyor' | null;

export default function KullaniciAdi() {
  const { degistir } = useLocalSearchParams<{ degistir?: string }>();
  const navigation = useNavigation();
  const [ad, setAd] = useState('');
  const [gorunen, setGorunen] = useState('');
  const [durum, setDurum] = useState<Durum>(null);
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);

  useEffect(() => {
    (async () => {
      const p = degistir ? await profilim().catch(() => null) : null;
      const b = await loadBirth();
      setAd(p?.kullanici_adi ?? b?.kullaniciAdi ?? kullaniciAdiOner(b?.name ?? ''));
      setGorunen(p?.gorunen_ad ?? b?.name ?? '');
    })();
  }, [degistir]);

  const bicimHatasi = ad ? kullaniciAdiHatasi(ad) : null;

  useEffect(() => {
    if (!ad || kullaniciAdiHatasi(ad)) return;
    let on = true;
    const t = setTimeout(() => {
      setDurum('bakiliyor');
      kullaniciAdiBosMu(ad)
        .then((bos) => on && setDurum(bos ? 'bos' : 'alinmis'))
        .catch(() => on && setDurum(null));
    }, 400);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [ad]);

  const kaydet = async () => {
    if (!gorunen.trim()) {
      setHata('Görünen adını yaz.');
      return;
    }
    setMesgul(true);
    setHata('');
    try {
      const p = await profilKaydet(ad, gorunen.trim());
      // Cihazdaki doğum kaydı da aynı kullanıcı adını taşısın (Harita'daki profil adı)
      const b = await loadBirth();
      if (b) {
        const yeni = { ...b, kullaniciAdi: p.kullanici_adi };
        await saveBirth(yeni);
        await haritayiSessizcePaylas(yeni);
      }
      if (degistir) router.back();
      else await girisiBitir(navigation);
    } catch (err) {
      setHata(hataMetni(err));
    } finally {
      setMesgul(false);
    }
  };

  const durumSatiri =
    bicimHatasi ? <AppText style={styles.uyari}>{bicimHatasi}</AppText>
    : durum === 'bos' ? (
      <View style={styles.uygun}>
        <SvgXml xml={HESAP_IKON.tik()} width={16} height={16} />
        <AppText style={styles.uygunYazi}>Bu ad boş, senin olabilir</AppText>
      </View>
    )
    : durum === 'alinmis' ? <AppText style={styles.uyari}>Bu ad alınmış</AppText>
    : durum === 'bakiliyor' ? <AppText style={styles.not}>Bakılıyor…</AppText>
    : null;

  return (
    <HesapSayfasi
      geri="Geri"
      baslik="Kullanıcı adını seç"
      aciklama="Arkadaşların seni bu adla bulacak. Sonradan değiştirebilirsin."
      alt={<Button label={mesgul ? 'Kaydediliyor' : degistir ? 'Kaydet' : 'Devam et'} disabled={mesgul || durum !== 'bos' || !!bicimHatasi} onPress={kaydet} />}
    >
      <InputField
        label="Kullanıcı adın"
        containerStyle={styles.ilk}
        value={ad ? `@${ad}` : ''}
        onChangeText={(v) => {
          setAd(kullaniciAdiYaz(v));
          setDurum(null);
          setHata('');
        }}
        placeholder="@kullaniciadi"
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        autoComplete="username-new"
        textContentType="username"
        maxLength={21}
      />
      <View style={styles.durum}>{durumSatiri}</View>
      <AppText style={[styles.not, styles.kural]}>3–20 karakter. Küçük harf, rakam, nokta ve alt çizgi kullanabilirsin.</AppText>

      <InputField
        label="Görünen adın"
        containerStyle={styles.ikinci}
        value={gorunen}
        onChangeText={(v) => { setGorunen(v); setHata(''); }}
        placeholder="Adını yaz"
        autoCapitalize="words"
        maxLength={40}
      />
      <AppText style={[styles.not, styles.kural]}>Arkadaşların listesinde bu ad görünür.</AppText>

      {ad && !bicimHatasi ? (
        <View style={styles.davet}>
          <AppText style={styles.davetEtiket}>Davet bağlantın</AppText>
          <AppText style={styles.davetAdres}>{ZIC_ALAN_ADI ? `${ZIC_ALAN_ADI}/@${ad}` : `@${ad}`}</AppText>
        </View>
      ) : null}

      {hata ? <AppText style={[styles.uyari, { marginTop: 14 }]}>{hata}</AppText> : null}
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  ilk: { marginTop: 28 },
  ikinci: { marginTop: 22 },
  durum: { marginTop: 10, minHeight: 18 },
  uygun: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  uygunYazi: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.accent2 },
  uyari: { fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.accent2 },
  not: { fontFamily: font.regular, fontSize: 12, lineHeight: 17, color: color.muted },
  kural: { marginTop: 6 },
  davet: { marginTop: 22, borderRadius: 16, backgroundColor: color.surface, paddingHorizontal: 18, paddingVertical: 14, gap: 4 },
  davetEtiket: { fontFamily: font.medium, fontSize: 12, lineHeight: 17, color: color.muted },
  davetAdres: { fontFamily: font.boldItalic, fontSize: 15, lineHeight: 21, color: color.accent },
});
