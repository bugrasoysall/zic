import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, BackButton, Button, CityField, DateTimeField, InputField } from '../components';
import { chartFromBirth, loadBirth, saveBirth, validDate, type CityKey } from '../data/birth';
import { haritayiSessizcePaylas } from '../data/giris-akisi';
import { kullaniciAdiHatasi, kullaniciAdiOner, kullaniciAdiYaz } from '../data/kullanici-adi';
import { color, space } from '../theme';

/** Ekran 3 · Doğum bilgileri — Figma "3 · Doğum bilgileri" */
const NEXT = '/hesaplaniyor';

type Errors = Partial<Record<'kullaniciAdi' | 'date' | 'time' | 'city' | 'form', string>>;

export default function DogumBilgileri() {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [kullaniciAdi, setKullaniciAdi] = useState('');
  // Kullanıcı alanı elle değiştirene kadar adı yazdıkça öneri dolar
  const [adElle, setAdElle] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [city, setCity] = useState<CityKey | null>(null);
  const [errors, setErrors] = useState<Errors>({});

  // Daha önce kaydedilmiş bilgiler varsa form dolu gelsin (düzenleme için).
  useEffect(() => {
    loadBirth().then((b) => {
      if (!b) return;
      setName(b.name);
      if (b.kullaniciAdi) { setKullaniciAdi(b.kullaniciAdi); setAdElle(true); }
      setDate(b.date);
      setTime(b.time);
      setCity(b.city);
    });
  }, []);

  const submit = async () => {
    const e: Errors = {};
    const adHata = kullaniciAdiHatasi(kullaniciAdi);
    if (adHata) e.kullaniciAdi = adHata;
    if (!date) e.date = 'Doğum tarihini seç.';
    else if (!validDate(date)) e.date = '1910 ile bugün arasında bir tarih seç.';
    if (!time) e.time = 'Saatini seç.';
    if (!city) e.city = 'Şehrini seç.';
    setErrors(e);
    if (Object.keys(e).length || !city) return;

    const birth = { name: name.trim(), kullaniciAdi, date, time, city };
    try {
      chartFromBirth(birth); // hesap gerçekten çalışıyor mu, kaydetmeden önce dene
      await saveBirth(birth);
      // Oturum açıksa haritayı hesaba da yaz (arkadaşlar güncel haritayı görsün); beklemeden devam
      void haritayiSessizcePaylas(birth);
      router.push(NEXT);
    } catch {
      setErrors({ form: 'Harita hesaplanamadı. Bilgileri kontrol edip tekrar dene.' });
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 6, paddingBottom: Math.max(insets.bottom, space.screenBottom) }]}
      >
        <BackButton />

        <AppText variant="Heading/XL" accessibilityRole="header" style={styles.title}>
          Doğum bilgilerin
        </AppText>
        <AppText variant="Body/L" tone="muted" style={styles.intro}>
          Haritanı hesaplamak için doğduğun anı ve yeri bilmemiz gerekiyor.
        </AppText>

        <View style={styles.form}>
          <InputField
            label="Adın"
            value={name}
            onChangeText={(v) => {
              setName(v);
              if (!adElle) setKullaniciAdi(kullaniciAdiOner(v));
            }}
            placeholder="Adını yaz"
            autoComplete="given-name"
            textContentType="givenName"
            autoCapitalize="words"
            maxLength={40}
            returnKeyType="done"
          />
          <View style={styles.adGrubu}>
            <InputField
              label="Kullanıcı adın"
              value={kullaniciAdi ? `@${kullaniciAdi}` : ''}
              onChangeText={(v) => {
                setAdElle(true);
                setKullaniciAdi(kullaniciAdiYaz(v));
                setErrors((x) => ({ ...x, kullaniciAdi: undefined }));
              }}
              placeholder="@kullaniciadi"
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              autoComplete="username-new"
              textContentType="username"
              maxLength={21}
              returnKeyType="done"
              error={errors.kullaniciAdi}
            />
            <AppText variant="Body/S" tone="muted" style={styles.note}>
              Arkadaşların seni bu adla bulur. Küçük harf, rakam, nokta ve alt çizgi.
            </AppText>
          </View>
          <DateTimeField
            mode="date"
            label="Doğum tarihin"
            value={date}
            defaultValue="1990-01-01"
            error={errors.date}
            onChange={(v) => {
              setDate(v);
              setErrors((x) => ({ ...x, date: undefined }));
            }}
          />
          <View style={styles.row}>
            <DateTimeField
              mode="time"
              label="Saat"
              value={time}
              defaultValue="12:00"
              error={errors.time}
              style={styles.half}
              onChange={(v) => {
                setTime(v);
                setErrors((x) => ({ ...x, time: undefined }));
              }}
            />
            <CityField
              value={city}
              error={errors.city}
              style={styles.half}
              onChange={(c) => {
                setCity(c);
                setErrors((x) => ({ ...x, city: undefined }));
              }}
            />
          </View>
          <AppText variant="Body/S" tone="muted" style={styles.note}>
            {"Saatini bilmiyorsan 12:00 seç. Güneş ve gezegenlerin burçları çoğunlukla doğru çıkar; Ay'ın burcu nadiren değişebilir, Yükselen ve evler ise tahmini olur."}
          </AppText>
          {errors.form ? (
            <AppText variant="Body/S" tone="accent2" accessibilityRole="alert" style={styles.note}>
              {errors.form}
            </AppText>
          ) : null}
        </View>

        <View style={styles.spacer} />

        <Button label="Haritamı hesapla" onPress={submit} />
        <AppText variant="Label/S" tone="muted" style={styles.fine}>
          Bilgilerin yalnızca haritanı hesaplamak için kullanılır.
        </AppText>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  content: { flexGrow: 1, paddingHorizontal: space.xxl },
  title: { marginTop: space.l, fontSize: 34, lineHeight: 36 },
  intro: { marginTop: 10 },
  form: { marginTop: space.xxxl, gap: space.l },
  adGrubu: { gap: 6 },
  row: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  half: { flex: 1 },
  note: { paddingLeft: space.xxs },
  spacer: { flexGrow: 1, minHeight: space.xxxl },
  fine: { marginTop: space.m, textAlign: 'center' },
});
