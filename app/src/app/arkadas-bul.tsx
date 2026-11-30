import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { AppText } from '../components';
import { AramaSatiri } from '../components/hesap/AramaSatiri';
import { HesapSayfasi } from '../components/hesap/HesapUi';
import { HESAP_IKON } from '../components/hesap/hesap-ikon';
import { ara, type AramaSonucu } from '../data/arkadas';
import { hataMetni } from '../data/hesap';
import { color, font } from '../theme';

/** 10a · Kullanıcı adıyla bul (Figma 49:451). Arama 2 karakterden sonra, 300 ms bekleyerek. */
export default function ArkadasBul() {
  const [q, setQ] = useState('');
  const [sonuc, setSonuc] = useState<AramaSonucu[] | null>(null);
  const [hata, setHata] = useState('');
  const [odak, setOdak] = useState(false);
  const alan = useRef<ComponentRef<typeof TextInput>>(null);

  const temiz = q.replace(/^@+/, '').trim();
  useEffect(() => {
    if (temiz.length < 2) return;
    let on = true;
    const t = setTimeout(() => {
      ara(temiz)
        .then((l) => { if (on) { setSonuc(l); setHata(''); } })
        .catch((e) => on && setHata(hataMetni(e)));
    }, 300);
    return () => {
      on = false;
      clearTimeout(t);
    };
  }, [temiz]);

  const liste = temiz.length >= 2 ? sonuc : null;

  return (
    <HesapSayfasi
      geri="Uyum"
      geriYedek="/uyum"
      baslik="Kullanıcı adıyla bul"
      baslikBoy={32}
      alt={
        <View style={styles.not}>
          <AppText style={styles.notBaslik}>Ne paylaşılır?</AppText>
          <AppText style={styles.notYazi}>
            İstek kabul edilince ikiniz de birbirinizin haritasını ve uyumunuzu görürsünüz. Doğum tarihin, saatin ve şehrin paylaşılmaz.
          </AppText>
        </View>
      }
    >
      <View style={[styles.arama, odak && styles.aramaOdak]}>
        <SvgXml xml={HESAP_IKON.ara(color.muted)} width={20} height={20} />
        <TextInput
          ref={alan}
          value={q}
          onChangeText={(v) => { setQ(v); if (v.replace(/^@+/, '').trim().length < 2) setSonuc(null); }}
          placeholder="@kullaniciadi"
          placeholderTextColor={color.muted}
          selectionColor={color.accent}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoFocus
          returnKeyType="search"
          accessibilityLabel="Kullanıcı adı ara"
          onFocus={() => setOdak(true)}
          onBlur={() => setOdak(false)}
          style={styles.aramaYazi}
        />
      </View>

      <View style={styles.liste}>
        {hata ? <AppText style={styles.bos}>{hata}</AppText>
        : liste && liste.length === 0 ? <AppText style={styles.bos}>{`"@${temiz}" ile başlayan biri bulunamadı.`}</AppText>
        : liste?.map((k, i) => <AramaSatiri key={k.id} k={k} son={i === liste.length - 1} />)}
      </View>
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  arama: { marginTop: 18, height: 52, borderRadius: 16, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16 },
  aramaOdak: { borderColor: color.accent },
  aramaYazi: { flex: 1, height: '100%', fontFamily: font.medium, fontSize: 16, color: color.text },
  liste: { marginTop: 10 },
  bos: { marginTop: 14, fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.muted },
  not: { borderRadius: 16, backgroundColor: color.surface, paddingHorizontal: 18, paddingVertical: 16, gap: 6 },
  notBaslik: { fontFamily: font.extraboldItalic, fontSize: 15, lineHeight: 21, color: color.text },
  notYazi: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.textSoft },
});
