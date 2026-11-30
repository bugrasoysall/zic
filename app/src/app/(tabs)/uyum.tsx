import { router, useLocalSearchParams } from 'expo-router';
import { Basilir } from '../../components/Basilir';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, CityField, DateTimeField, InputField } from '../../components';
import { BurcIkon, burcOf } from '../../components/burc';
import { KartCentik, cardCorners } from '../../components/KartCentik';
import { skorHalkaSvg } from '../../components/uyum/uyum-svg';
import type { BirthInfo, CityKey } from '../../data/birth';
import { KisiEklePaneli } from '../../components/hesap/KisiEklePaneli';
import { arkadasAnahtari, useArkadaslar } from '../../data/arkadaslar';
import { compat, compatHarita, removePerson, upsertPerson, type CompatResult, type Person } from '../../data/compat';
import { useOturum } from '../../data/hesap';
import { usePeople } from '../../data/use-people';
import { baglantiMaddeleri, ciftMetni } from '../../data/uyum-hesap';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, space } from '../../theme';

/**
 * Ekran 7 · Uyum — liste (Figma 36:292). Kişiler skora göre azalan; en yüksek skorlu kişinin kartı sarı.
 * Kart → /uyum/[ad] raporu. "Kişi ekle" ve "Birini ekle" Kişi ekle panelini açar (Figma 48:462; Harita'dan /uyum?ekle=<zaman> ile de);
 * paneldeki "Bilgileri elle gir" ve rapordaki Düzenle (/uyum?duzenle=<ad>) kişi formunu açar.
 * Oturum açıksa kabul edilmiş arkadaşlar da listeye katılır (paylaştıkları haritayla; doğum tarihi yok), kartta küçük "@ad".
 */
export default function Uyum() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <Content me={data.birth} chart={data.chart} />;
}

const KISI_EKLE_IKON = `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="${color.text}" stroke-width="1.28" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7.33a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 0 1 6.6 0z"/><path d="M2.57 18.33c.55-3.39 3.11-5.4 6.14-5.4s5.59 2.01 6.14 5.4"/><path d="M17.42 6.88v5.5M14.67 9.63h5.5"/></svg>`;

const ilkHarf = (s: string) => s.trim().charAt(0).toLocaleUpperCase('tr');
const kucukIlk = (s: string) => s.charAt(0).toLocaleLowerCase('tr') + s.slice(1);

function Content({ me, chart }: { me: BirthInfo; chart: Chart }) {
  const insets = useSafeAreaInsets();
  const [people, setPeople] = usePeople();
  const { oturum } = useOturum();
  const arkadaslar = useArkadaslar(!!oturum);

  // Formu açan parametreler: ?ekle=<zaman> (Harita, Hızlı uyum), ?duzenle=<ad> (rapor)
  // (t: her açılışta yeni zaman, aynı kişi tekrar düzenlenebilsin)
  const { ekle, duzenle, t } = useLocalSearchParams<{ ekle?: string; duzenle?: string; t?: string }>();
  const istek = duzenle ? `d:${duzenle}:${t}` : ekle ? `e:${ekle}` : '';
  const [form, setForm] = useState<{ edit?: string } | null>(duzenle ? { edit: duzenle } : null);
  const [panel, setPanel] = useState(!duzenle && !!ekle);
  const [seen, setSeen] = useState(istek);
  if (istek !== seen) {
    setSeen(istek);
    if (duzenle) setForm({ edit: duzenle });
    else if (ekle) setPanel(true);
  }

  const liste = useMemo(
    () =>
      [
        ...(people ?? []).map((p) => ({ anahtar: p.name, ad: p.name, kullaniciAdi: undefined as string | undefined, r: compat(me.name, chart, p) })),
        ...arkadaslar.map((a) => ({ anahtar: arkadasAnahtari(a.kisi), ad: a.kisi.gorunen_ad, kullaniciAdi: a.kisi.kullanici_adi, r: compatHarita(me.name, chart, a.harita, a.kisi.gorunen_ad) })),
      ].sort((x, y) => y.r.score - x.r.score),
    [people, arkadaslar, me.name, chart],
  );

  const editing = form?.edit ? people?.find((p) => p.name === form.edit) : undefined;

  const onSaved = (list: Person[], name: string) => {
    setPeople(list);
    setForm(null);
    router.push({ pathname: '/uyum/[ad]', params: { ad: name } });
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingTop: insets.top + 4, paddingBottom: insets.bottom + 110, paddingHorizontal: space.screenX }}>
        <View style={styles.head}>
          <View style={styles.headText}>
            <AppText accessibilityRole="header" style={styles.title}>
              Uyum
            </AppText>
            <AppText style={styles.sub}>Haritanı sevdiklerininkiyle birlikte oku</AppText>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Kişi ekle" onPress={() => setPanel(true)} style={({ pressed }) => [styles.addBtn, pressed && styles.pressed]}>
            <SvgXml xml={KISI_EKLE_IKON} width={22} height={22} />
          </Pressable>
        </View>

        {form && people ? (
          <AddPerson
            key={form.edit ?? 'yeni'}
            initial={editing}
            existing={people}
            onCancel={() => setForm(null)}
            onSaved={onSaved}
          />
        ) : (
          <>
            <View style={styles.section}>
              <AppText style={styles.sectionTitle}>Kişilerin</AppText>
              {liste.length > 1 ? <AppText style={styles.sectionSub}>Uyumu en yüksek olan en üstte</AppText> : null}
            </View>
            <View style={styles.cards}>
              {liste.map((k, i) => (
                <KisiKarti key={k.anahtar} anahtar={k.anahtar} ad={k.ad} kullaniciAdi={k.kullaniciAdi} r={k.r} sari={i === 0} />
              ))}
              {people ? (
                <Pressable accessibilityRole="button" onPress={() => setPanel(true)} style={({ pressed }) => [styles.addBox, pressed && styles.pressed]}>
                  <AppText style={styles.addPlus}>+</AppText>
                  <AppText style={styles.addText}>Birini ekle</AppText>
                </Pressable>
              ) : null}
            </View>

            <View style={styles.section}>
              <AppText style={styles.sectionTitle}>Burçlar arası</AppText>
            </View>
            <Basilir accessibilityRole="button" onPress={() => router.push('/uyum/hizli')} style={styles.quick}>
              <View style={styles.quickIcons}>
                <View style={[styles.quickCircle, { borderColor: color.accent, marginRight: -10 }]}>
                  <BurcIkon burc={burcOf(chart.bodies.sun.sign)} size={26} renk={color.accent} />
                </View>
                <View style={[styles.quickCircle, { borderColor: color.accent2 }]}>
                  <BurcIkon burc={burcOf(liste[0]?.r.bSun ?? chart.bodies.moon.sign)} size={26} renk={color.accent2} />
                </View>
              </View>
              <View style={styles.flex}>
                <AppText style={styles.quickTitle}>Hızlı burç uyumu</AppText>
                <AppText style={styles.quickText}>İki burç seç, doğum bilgisi gerekmeden bak</AppText>
              </View>
              <KartCentik />
            </Basilir>
          </>
        )}
      </ScrollView>
      <KisiEklePaneli visible={panel} oturumAcik={!!oturum} onClose={() => setPanel(false)} onElle={() => setForm({})} />
    </KeyboardAvoidingView>
  );
}

/** Kişi kartı: skor halkası, baş harf, ad, Güneş ve Ay burcu, en güçlü bağ. */
function KisiKarti({ anahtar, ad, kullaniciAdi, r, sari }: { anahtar: string; ad: string; kullaniciAdi?: string; r: CompatResult; sari: boolean }) {
  const g = baglantiMaddeleri(r.baglantilar, ad).guclendiren[0];
  const bag = g ? `En güçlü bağ: ${kucukIlk(g.baslik)}` : ciftMetni(r.aSun, r.bSun).altBaslik;
  const ink = sari ? color.onAccent : color.text;
  const burcRenk = sari ? color.accentInk : color.accent;
  return (
    <Basilir
      accessibilityRole="button"
      accessibilityLabel={`${ad}, yüzde ${r.score} uyum`}
      onPress={() => router.push({ pathname: '/uyum/[ad]', params: { ad: anahtar } })}
      style={[styles.card, { backgroundColor: sari ? color.accent : color.surface }]}
    >
      <View style={styles.ring}>
        <SvgXml xml={skorHalkaSvg(r.score, sari)} width={72} height={72} style={StyleSheet.absoluteFill} />
        <AppText style={[styles.ringText, { color: ink }]}>%{r.score}</AppText>
      </View>
      <View style={styles.cardBody}>
        <View style={styles.nameRow}>
          <View style={[styles.initial, { backgroundColor: sari ? color.onAccent : color.line }]}>
            <AppText style={[styles.initialText, { color: sari ? color.accent : color.text }]}>{ilkHarf(ad)}</AppText>
          </View>
          <AppText style={[styles.name, { color: ink }]} numberOfLines={1}>
            {ad}
          </AppText>
          {kullaniciAdi ? (
            <AppText style={[styles.handle, { color: sari ? color.accentInk : color.muted }]} numberOfLines={1}>
              @{kullaniciAdi}
            </AppText>
          ) : null}
        </View>
        <View style={styles.signRow}>
          <BurcIkon burc={burcOf(r.bSun)} size={16} renk={burcRenk} />
          <AppText style={[styles.signText, { color: burcRenk }]}>Güneş {r.bSun}</AppText>
          <View style={{ width: 4 }} />
          <BurcIkon burc={burcOf(r.bMoon)} size={16} renk={burcRenk} />
          <AppText style={[styles.signText, { color: burcRenk }]}>Ay {r.bMoon}</AppText>
        </View>
        <AppText style={[styles.bag, { color: sari ? color.line : color.muted }]}>{bag}</AppText>
      </View>
      <KartCentik sari={sari} />
    </Basilir>
  );
}

/** Kişi ekleme / düzenleme formu (Figma'da yok; Doğum bilgileri ekranının alanlarıyla aynı). */
function AddPerson({
  initial,
  existing,
  onCancel,
  onSaved,
}: {
  initial?: Person;
  existing: Person[];
  onCancel: () => void;
  onSaved: (list: Person[], name: string) => void;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [date, setDate] = useState(initial?.date ?? '');
  const [time, setTime] = useState(initial?.time ?? '12:00');
  const [city, setCity] = useState<CityKey | null>((initial?.city as CityKey) ?? null);
  const [err, setErr] = useState<Partial<Record<'name' | 'date' | 'city', string>>>({});

  const submit = async () => {
    const e: typeof err = {};
    if (!name.trim()) e.name = 'Bir isim yaz.';
    if (!date) e.date = 'Doğum tarihini seç.';
    if (!city) e.city = 'Şehri seç.';
    setErr(e);
    if (Object.keys(e).length || !city) return;
    const p = { name: name.trim(), date, time, city };
    // Düzenlemede ad değiştiyse eski kayıt kaldırılır
    if (initial && initial.name !== p.name) await removePerson(initial.name);
    onSaved(await upsertPerson(p), p.name);
  };

  const clash = existing.some((p) => p.name === name.trim() && p.name !== initial?.name);

  return (
    <View style={styles.form}>
      <AppText variant="Heading/S">{initial ? `${initial.name} kişisini düzenle` : 'Kimi ekleyelim?'}</AppText>
      <AppText variant="Label/S" tone="muted">
        Bilgileri yalnızca bu cihazda saklanır.
      </AppText>
      <View style={styles.fields}>
        <InputField label="Adı" value={name} onChangeText={setName} placeholder="Adını yaz" maxLength={40} error={err.name} />
        <DateTimeField mode="date" label="Doğum tarihi" value={date} defaultValue="1990-01-01" error={err.date} onChange={setDate} />
        <View style={styles.row2}>
          <DateTimeField mode="time" label="Saat" value={time} defaultValue="12:00" onChange={setTime} style={styles.flex} />
          <CityField value={city} error={err.city} onChange={setCity} style={styles.flex} />
        </View>
        {clash ? (
          <AppText variant="Label/S" tone="muted">
            Bu adla biri zaten kayıtlı; kaydedersen bilgileri güncellenir.
          </AppText>
        ) : null}
        <Button label={initial ? 'Kaydet' : 'Uyumu hesapla'} onPress={submit} />
        <Button styleType="Secondary" label="Vazgeç" onPress={onCancel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  pressed: { opacity: 0.7 },
  head: { paddingLeft: 4, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  headText: { gap: 6, flexShrink: 1 },
  title: { fontFamily: font.blackItalic, fontSize: 36, lineHeight: 37.8, letterSpacing: -0.72, color: color.text },
  sub: { fontFamily: font.regular, fontSize: 14, lineHeight: 21.7, color: color.muted },
  addBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  section: { paddingLeft: 4, paddingTop: 28, paddingBottom: 12, gap: 3 },
  sectionTitle: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.text },
  sectionSub: { fontFamily: font.regular, fontSize: 13, lineHeight: 20.15, color: color.muted },
  cards: { gap: 10 },
  card: { ...cardCorners, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 14, paddingRight: 26, paddingVertical: 16 },
  ring: { width: 72, height: 72, alignItems: 'center', justifyContent: 'center' },
  ringText: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24 },
  cardBody: { flex: 1, gap: 5 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  initial: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  initialText: { fontFamily: font.blackItalic, fontSize: 12, lineHeight: 15 },
  name: { flexShrink: 1, fontFamily: font.blackItalic, fontSize: 19, lineHeight: 22.8 },
  handle: { flexShrink: 2, fontFamily: font.medium, fontSize: 12, lineHeight: 15.6 },
  signRow: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  signText: { fontFamily: font.extraboldItalic, fontSize: 12, lineHeight: 15.6 },
  bag: { fontFamily: font.medium, fontSize: 12, lineHeight: 15.6 },
  addBox: { height: 64, borderRadius: 28, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  addPlus: { fontFamily: font.bold, fontSize: 20, lineHeight: 24, color: color.muted },
  addText: { fontFamily: font.bold, fontSize: 15, lineHeight: 19.5, color: color.muted },
  quick: { ...cardCorners, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 14, paddingLeft: 16, paddingRight: 30, paddingVertical: 16 },
  quickIcons: { flexDirection: 'row' },
  quickCircle: { width: 48, height: 48, borderRadius: 24, borderWidth: 1.5, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center' },
  quickTitle: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 21.6, color: color.text },
  quickText: { marginTop: 4, fontFamily: font.regular, fontSize: 13, lineHeight: 18.2, color: color.muted },
  form: { marginTop: space.xl, gap: space.xxs },
  fields: { marginTop: space.l, gap: space.l },
  row2: { flexDirection: 'row', gap: space.m, alignItems: 'flex-start' },
});
