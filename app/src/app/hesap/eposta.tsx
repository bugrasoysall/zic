import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { AppText, Button, InputField } from '../../components';
import { HesapSayfasi } from '../../components/hesap/HesapUi';
import { hataMetni, kodGonder } from '../../data/hesap';
import { color, font } from '../../theme';

/** 9b · E-posta (Figma 62:656): geçerli e-posta → 6 haneli kod gönderilir → 9c. */
const GECERLI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function Eposta() {
  const [eposta, setEposta] = useState('');
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);

  const gonder = async () => {
    const e = eposta.trim();
    if (!GECERLI.test(e)) {
      setHata('Geçerli bir e-posta adresi yaz.');
      return;
    }
    setHata('');
    setMesgul(true);
    try {
      await kodGonder(e);
      router.push({ pathname: '/hesap/kod', params: { eposta: e } });
    } catch (err) {
      setHata(hataMetni(err));
    } finally {
      setMesgul(false);
    }
  };

  return (
    <HesapSayfasi
      geri="Geri"
      baslik="E-postan"
      aciklama="Sana 6 haneli bir giriş kodu göndereceğiz. Şifre yok."
      alt={<Button label={mesgul ? 'Gönderiliyor' : 'Kodu gönder'} disabled={mesgul || !eposta.trim()} onPress={gonder} />}
    >
      <InputField
        label="E-posta adresin"
        containerStyle={styles.alan}
        value={eposta}
        onChangeText={(v) => { setEposta(v); if (hata) setHata(''); }}
        placeholder="ornek@eposta.com"
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus
        returnKeyType="send"
        onSubmitEditing={gonder}
      />
      {hata ? <AppText style={styles.hata}>{hata}</AppText> : null}
    </HesapSayfasi>
  );
}

const styles = StyleSheet.create({
  alan: { marginTop: 28 },
  hata: { marginTop: 10, fontFamily: font.bold, fontSize: 13, lineHeight: 18, color: color.accent2 },
});
