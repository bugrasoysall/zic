import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import { AppText, Button, Chip, CityField, DateTimeField, InputField } from '../../components';
import { BurcIkon, burcOf } from '../../components/burc';
import type { BirthInfo, CityKey } from '../../data/birth';
import { compat, loadPeople, removePerson, upsertPerson, type Person } from '../../data/compat';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, minTouch, radius, space } from '../../theme';

/**
 * Ekran 7 · Uyum — Figma "7 · Uyum".
 * Başlık + "Kişi ekle", kişi chip'leri, skor paneli (Sen / kişi, %skor, 3 kategori),
 * öne çıkan bağlantı ve "Detaylı raporu aç". Kişiler yalnızca bu cihazda saklanır.
 */
export default function Uyum() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content me={data.birth} chart={data.chart} />;
}

function Content({ me, chart }: { me: BirthInfo; chart: Chart }) {
  const insets = useSafeAreaInsets();
  const [people, setPeople] = useState<Person[] | null>(null);
  const [active, setActive] = useState<string | null>(null);
  // Harita'daki "Kişi ekle" kısa yolu: /uyum?ekle=<zaman> ile gelir, kişi ekleme formunu açar
  const { ekle } = useLocalSearchParams<{ ekle?: string }>();
  const [adding, setAdding] = useState(!!ekle);
  const [seenEkle, setSeenEkle] = useState(ekle);
  if (ekle !== seenEkle) {
    setSeenEkle(ekle);
    if (ekle) setAdding(true);
  }

  useEffect(() => {
    loadPeople().then((list) => {
      setPeople(list);
      setActive(list[0]?.name ?? null);
    });
  }, []);

  const person = people?.find((p) => p.name === active) ?? null;
  const showForm = adding || (people !== null && people.length === 0);

  const onSaved = (list: Person[], name: string) => {
    setPeople(list);
    setActive(name);
    setAdding(false);
  };

  const onDelete = (p: Person) => {
    const run = () =>
      removePerson(p.name).then((list) => {
        setPeople(list);
        setActive(list[0]?.name ?? null);
      });
    if (Platform.OS === 'web') {
      if (window.confirm(`${p.name} kişisini silmek istiyor musun?`)) run();
    } else {
      Alert.alert('Kişiyi sil', `${p.name} kişisini silmek istiyor musun?`, [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Sil', style: 'destructive', onPress: run },
      ]);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 110 }}>
        <View style={styles.head}>
          <AppText variant="Heading/L" accessibilityRole="header">
            Uyum
          </AppText>
          <Pressable accessibilityRole="button" onPress={() => setAdding(true)} style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
            <AppText variant="Label/M" tone="accent" style={styles.addText}>
              Kişi ekle
            </AppText>
          </Pressable>
        </View>

        {people && people.length > 0 ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.people}>
            {people.map((p) => (
              <Chip
                key={p.name}
                label={p.name}
                selected={!adding && p.name === active}
                onPress={() => {
                  setAdding(false);
                  setActive(p.name);
                }}
              />
            ))}
          </ScrollView>
        ) : null}

        {showForm ? (
          <AddPerson existing={people ?? []} onCancel={people && people.length ? () => setAdding(false) : undefined} onSaved={onSaved} />
        ) : person ? (
          <Result key={person.name} myName={me.name} chart={chart} person={person} onDelete={() => onDelete(person)} />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Result({ myName, chart, person, onDelete }: { myName: string; chart: Chart; person: Person; onDelete: () => void }) {
  const r = useMemo(() => compat(myName, chart, person), [myName, chart, person]);
  const [open, setOpen] = useState(false);
  return (
    <>
      <View style={styles.panel}>
        <View style={styles.vs}>
          <View style={styles.vsSide}>
            <AppText variant="Label/S" tone="muted">
              Sen
            </AppText>
            <View style={styles.vsSignRow}>
              <BurcIkon burc={burcOf(r.aSun)} size={22} />
              <AppText style={styles.vsSign}>{r.aSun}</AppText>
            </View>
          </View>
          <Svg width={64} height={28} viewBox="0 0 64 28" fill="none" aria-hidden>
            <Circle cx={22} cy={14} r={12} stroke={color.accent} strokeWidth={2} />
            <Circle cx={42} cy={14} r={12} stroke={color.accent2} strokeWidth={2} />
          </Svg>
          <View style={[styles.vsSide, styles.vsRight]}>
            <AppText variant="Label/S" tone="muted" numberOfLines={1}>
              {person.name}
            </AppText>
            <View style={styles.vsSignRow}>
              <AppText style={styles.vsSign}>{r.bSun}</AppText>
              <BurcIkon burc={burcOf(r.bSun)} size={22} />
            </View>
          </View>
        </View>

        <View style={styles.score}>
          <AppText variant="Display/Sign" tone="accent">
            %{r.score}
          </AppText>
          <AppText variant="Body/M" tone="textSoft" style={styles.regular}>
            genel uyum
          </AppText>
        </View>

        <View style={styles.cats}>
          {r.cats.map((c) => (
            <View key={c.name} style={styles.cat}>
              <View style={styles.catTop}>
                <AppText variant="Label/M">{c.name}</AppText>
                <AppText variant="Label/M" tone="muted" style={styles.regular}>
                  %{c.value}
                </AppText>
              </View>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${c.value}%`, backgroundColor: c.alt ? color.accent2 : color.accent }]} />
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.insight}>
        <AppText variant="Heading/S">{r.insightTitle}</AppText>
        <AppText variant="Body/M" tone="textSoft" style={styles.paragraph}>
          {r.insightText}
        </AppText>
        <View style={styles.actions}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen((o) => !o)} style={styles.link}>
            <AppText variant="Button/M" tone="accent">
              {open ? 'Raporu kapat' : 'Detaylı raporu aç'}
            </AppText>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onDelete} style={styles.link}>
            <AppText variant="Label/M" tone="muted" style={styles.regular}>
              Kişiyi sil
            </AppText>
          </Pressable>
        </View>
      </View>

      {open ? (
        <View style={styles.report}>
          <AppText variant="Heading/S" style={styles.reportTitle}>
            Gezegen bağlantıları
          </AppText>
          {r.rows.length === 0 ? (
            <AppText variant="Body/S" tone="muted">
              Belirgin bir gezegen bağlantısı yok.
            </AppText>
          ) : (
            r.rows.map((row, i) => (
              <View key={row.key} style={[styles.row, i === r.rows.length - 1 && styles.rowLast]}>
                <View style={styles.rowText}>
                  <AppText variant="Heading/XS">
                    {row.aN} {row.aspectName} {row.bN}
                  </AppText>
                  {row.desc ? (
                    <AppText variant="Body/S" tone="muted">
                      {row.desc}
                    </AppText>
                  ) : null}
                </View>
                <AppText variant="Label/M" tone="muted" style={styles.regular}>
                  {row.orb.toFixed(1)}°
                </AppText>
              </View>
            ))
          )}
        </View>
      ) : null}
    </>
  );
}

/** Kişi ekleme formu (Figma'da yok; Doğum bilgileri ekranının alanlarıyla aynı). */
function AddPerson({ existing, onCancel, onSaved }: { existing: Person[]; onCancel?: () => void; onSaved: (list: Person[], name: string) => void }) {
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('12:00');
  const [city, setCity] = useState<CityKey | null>(null);
  const [err, setErr] = useState<Partial<Record<'name' | 'date' | 'city', string>>>({});

  const submit = async () => {
    const e: typeof err = {};
    if (!name.trim()) e.name = 'Bir isim yaz.';
    if (!date) e.date = 'Doğum tarihini seç.';
    if (!city) e.city = 'Şehri seç.';
    setErr(e);
    if (Object.keys(e).length || !city) return;
    const p = { name: name.trim(), date, time, city };
    onSaved(await upsertPerson(p), p.name);
  };

  return (
    <View style={styles.form}>
      <AppText variant="Heading/S">Kimi ekleyelim?</AppText>
      <AppText variant="Label/S" tone="muted">
        Bilgileri bu cihazda kişi olarak kaydedilir.
      </AppText>
      <View style={styles.fields}>
        <InputField label="Adı" value={name} onChangeText={setName} placeholder="Adını yaz" maxLength={40} error={err.name} />
        <DateTimeField mode="date" label="Doğum tarihi" value={date} defaultValue="1990-01-01" error={err.date} onChange={setDate} />
        <View style={styles.row2}>
          <DateTimeField mode="time" label="Saat" value={time} defaultValue="12:00" onChange={setTime} style={styles.half} />
          <CityField value={city} error={err.city} onChange={setCity} style={styles.half} />
        </View>
        {existing.some((p) => p.name === name.trim()) ? (
          <AppText variant="Label/S" tone="muted">
            Bu isimde biri kayıtlı; bilgileri güncellenecek.
          </AppText>
        ) : null}
        <Button label="Uyumu hesapla" onPress={submit} />
        {onCancel ? <Button styleType="Secondary" label="Vazgeç" onPress={onCancel} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  regular: { fontFamily: font.regular },
  pressed: { opacity: 0.7 },
  head: { paddingHorizontal: space.xxl, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  add: {
    minHeight: minTouch,
    paddingHorizontal: 17,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: color.accent,
    justifyContent: 'center',
  },
  addText: { fontFamily: font.extraboldItalic },
  people: { paddingHorizontal: space.xxl, paddingTop: space.xl, gap: space.s },
  panel: { marginTop: 18, marginHorizontal: space.screenX, borderRadius: radius.card, backgroundColor: color.surface, paddingVertical: 22, paddingHorizontal: 20, gap: 18 },
  vs: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  vsSide: { gap: 2, flex: 1 },
  vsRight: { alignItems: 'flex-end' },
  vsSignRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  vsSign: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.text },
  score: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  cats: { gap: space.m },
  cat: { gap: space.xs },
  catTop: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, backgroundColor: color.line, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  insight: { marginTop: space.l, marginHorizontal: space.xxl, gap: space.xs },
  paragraph: { fontFamily: font.regular, lineHeight: 22 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { minHeight: minTouch, justifyContent: 'center' },
  report: { marginTop: space.s, marginHorizontal: space.xxl },
  reportTitle: { paddingBottom: space.s },
  row: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: color.line, flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  rowLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  rowText: { flex: 1, gap: 3 },
  form: { marginTop: space.xl, marginHorizontal: space.xxl, gap: space.xxs },
  fields: { marginTop: space.l, gap: space.l },
  row2: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
  half: { flex: 1 },
});
