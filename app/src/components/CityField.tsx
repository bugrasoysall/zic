import { Fragment, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';
import { sehir, sehirAra, sehirEtiketi, type CityKey } from '../data/cities';
import { color, font, minTouch, radius, space } from '../theme';
import { AppText } from './AppText';
import { InputField } from './InputField';
import { Sheet } from './Sheet';

/**
 * Şehir alanı: dokununca alttan şehir seçimi açılır.
 * Arama boşken "Türkiye" (81 il, alfabe sırası, sağda plaka) ve "Yurt dışı" (ülkeye göre gruplu, sağda ülke adı).
 * Arama yazınca sehirAra sonucu aynı iki bölümde; boş bölüm gizlenir. Seçili satır sarı.
 */
type Props = {
  value: CityKey | null;
  onChange: (c: CityKey) => void;
  error?: string;
  style?: StyleProp<ViewStyle>;
};

export function CityField({ value, onChange, error, style }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const { height } = useWindowDimensions();
  const sonuc = useMemo(() => sehirAra(q), [q]);
  const aramada = q.trim().length > 0;

  const kapat = () => {
    setOpen(false);
    setQ('');
  };
  const sec = (k: CityKey) => {
    onChange(k);
    kapat();
  };

  // Yurt dışı: ardışık aynı ülkeler bir grup (DUNYA_ORDER ülkeye göre sıralı; aramada sonuç sırası korunur)
  const gruplar: { ulke: string; sehirler: CityKey[] }[] = [];
  for (const k of sonuc.dunya) {
    const u = sehir(k).ulke ?? '';
    const son = gruplar[gruplar.length - 1];
    if (son && son.ulke === u) son.sehirler.push(k);
    else gruplar.push({ ulke: u, sehirler: [k] });
  }

  const satir = (k: CityKey, ilk: boolean, sag: string) => {
    const selected = k === value;
    return (
      <Pressable
        key={k}
        accessibilityRole="button"
        accessibilityLabel={sehirEtiketi(k)}
        accessibilityState={{ selected }}
        onPress={() => sec(k)}
        style={({ pressed }) => [styles.row, !ilk && styles.divider, pressed && styles.pressed]}
      >
        <AppText variant={selected ? 'Heading/XS' : 'Body/L'} tone={selected ? 'accent' : 'text'} style={styles.rowLabel}>
          {sehir(k).label}
        </AppText>
        <AppText style={styles.rowRight}>{sag}</AppText>
      </Pressable>
    );
  };

  const bos = sonuc.turkiye.length === 0 && sonuc.dunya.length === 0;

  return (
    <View style={style}>
      <InputField
        label="Şehir"
        onPress={() => setOpen(true)}
        focused={open}
        error={error}
        displayValue={value ? sehirEtiketi(value) : 'Seç'}
        showPlaceholder={!value}
      />
      <Sheet visible={open} title="Doğduğun şehir" onClose={kapat} avoidKeyboard>
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Şehir, ülke ya da plaka ara"
          placeholderTextColor={color.muted}
          selectionColor={color.accent}
          autoCorrect={false}
          accessibilityLabel="Şehir ara"
          style={styles.search}
        />
        <ScrollView style={{ height: height * 0.5 }} keyboardShouldPersistTaps="handled">
          {sonuc.turkiye.length ? (
            <>
              <AppText style={styles.section}>Türkiye</AppText>
              {sonuc.turkiye.map((k, i) => satir(k, i === 0, String(sehir(k).plaka ?? '')))}
            </>
          ) : null}
          {gruplar.length ? (
            <>
              <AppText style={[styles.section, sonuc.turkiye.length ? styles.sectionGap : null]}>Yurt dışı</AppText>
              {gruplar.map((g) => (
                <Fragment key={g.ulke}>
                  <AppText style={styles.country}>{g.ulke}</AppText>
                  {g.sehirler.map((k, i) => satir(k, i === 0, g.ulke))}
                </Fragment>
              ))}
            </>
          ) : null}
          {bos && aramada ? <AppText style={styles.empty}>Bu adla bir şehir bulamadık.</AppText> : null}
          <AppText style={styles.note}>Şehrin listede yoksa aynı ülkedeki en yakın şehri seç.</AppText>
        </ScrollView>
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  search: {
    height: 48,
    borderRadius: radius.input,
    borderWidth: 1.5,
    borderColor: color.line,
    backgroundColor: color.bg,
    paddingHorizontal: space.l,
    fontFamily: font.regular,
    fontSize: 15,
    color: color.text,
  },
  section: { paddingTop: space.xs, paddingBottom: space.xs, fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.text },
  sectionGap: { paddingTop: space.xl },
  country: { paddingTop: space.m, paddingBottom: 2, fontFamily: font.bold, fontSize: 12, lineHeight: 15.6, color: color.muted },
  row: { minHeight: minTouch + 8, flexDirection: 'row', alignItems: 'center', gap: space.m },
  rowLabel: { flex: 1 },
  rowRight: { fontFamily: font.regular, fontSize: 13, lineHeight: 17, color: color.muted },
  divider: { borderTopWidth: 1, borderTopColor: color.line },
  empty: { paddingVertical: space.l, fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: color.textSoft },
  note: { paddingTop: space.l, paddingBottom: space.s, fontFamily: font.regular, fontSize: 12, lineHeight: 16, color: color.muted },
});
