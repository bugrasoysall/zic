import { router, useLocalSearchParams } from 'expo-router';
import { Basilir } from '../../components/Basilir';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, Button, Sheet } from '../../components';
import { BackPill } from '../../components/BackPill';
import { BurcIkon, burcOf } from '../../components/burc';
import { KartCentik, cardCorners } from '../../components/KartCentik';
import { KesifBlok } from '../../components/KesifBlok';
import { uyumKesifBlok } from '../../data/kesif';
import { KATEGORI_IKON, raporVennSvg } from '../../components/uyum/uyum-svg';
import { compatHarita } from '../../data/compat';
import { confirmRemove } from '../../data/use-people';
import { useUyumKisisi, type UyumKisisi } from '../../data/use-uyum-kisisi';
import { KisiMenusu } from '../../components/hesap/KisiMenusu';
import { KATEGORI_ID, KATEGORI_RENK, baglantiMaddeleri, ciftMetni, kategoriMetni } from '../../data/uyum-hesap';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Chart } from '../../engine';
import { color, font, highlightCorners, minTouch, space } from '../../theme';

/**
 * Uyum raporu (Figma 38:328): Venn + skor, kimlik, element çifti metni, 3 kategori, güçlendirenler / özen isteyenler,
 * Gezegen bağlantıları kartı (→ /uyum/[ad]/baglantilar), Birlikte sorun, Premium (şimdilik yalnız görünüm).
 * "···": elle eklenen kişide Düzenle (Uyum'daki formu açar) ve Sil (onaylı); arkadaşta 10 · Kişi menüsü (Figma 49:806).
 * Adres: elle eklenen kişi /uyum/<ad>, arkadaş /uyum/@<kullanıcı adı> (haritası paylaşılan, doğum tarihi yok).
 */
export default function Rapor() {
  const { ad } = useLocalSearchParams<{ ad: string }>();
  const data = useBirthChart();
  const kisi = useUyumKisisi(String(ad));
  if (!data || kisi === undefined) return <View style={styles.screen} />;
  if (!kisi) return <NotFound />;
  return <Content myName={data.birth.name} chart={data.chart} kisi={kisi} anahtar={String(ad)} />;
}

const PARILTI = `<svg width="14" height="14" viewBox="0 0 14 14"><path d="M7 0.5C7.6 5 9 6.4 13.5 7C9 7.6 7.6 9 7 13.5C6.4 9 5 7.6 0.5 7C5 6.4 6.4 5 7 0.5Z" fill="${color.accent}"/></svg>`;
const HILAL = `<svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 1.2A6 6 0 1 0 12.8 9 5.5 5.5 0 0 1 5 1.2Z" stroke="${color.muted}" stroke-width="1.4"/></svg>`;

function Content({ myName, chart, kisi, anahtar }: { myName: string; chart: Chart; kisi: UyumKisisi; anahtar: string }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const s = Math.min(width, 480) / 390; // Venn tuvali 390×300, ekrana orantılı
  const [menu, setMenu] = useState(false);
  const ad = kisi.ad;
  const r = useMemo(() => compatHarita(myName, chart, kisi.harita, ad), [myName, chart, kisi.harita, ad]);
  const kesif = useMemo(() => uyumKesifBlok(chart, kisi.harita), [chart, kisi.harita]);
  const cift = ciftMetni(r.aSun, r.bSun);
  const m = baglantiMaddeleri(r.baglantilar, ad);

  const sil = () => {
    setMenu(false);
    confirmRemove(ad, () => (router.canGoBack() ? router.back() : router.replace('/uyum')));
  };
  const duzenle = () => {
    setMenu(false);
    router.navigate({ pathname: '/uyum', params: { duzenle: ad, t: String(Date.now()) } });
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingTop: Math.max(0, insets.top - 50), paddingBottom: insets.bottom + 40 }}>
        <View style={{ width: 390 * s, height: 300 * s, alignSelf: 'center' }}>
          <SvgXml xml={raporVennSvg()} width={390 * s} height={300 * s} />
          <View style={[styles.abs, { left: 87 * s, top: 150 * s }]}>
            <BurcIkon burc={burcOf(r.aSun)} size={40 * s} renk={color.bg} />
          </View>
          <View style={[styles.abs, { left: 263 * s, top: 150 * s }]}>
            <BurcIkon burc={burcOf(r.bSun)} size={40 * s} renk={color.bg} />
          </View>
          <View style={[styles.score, { top: 139.5 * s }]} accessible accessibilityLabel={`Yüzde ${r.score} uyum`}>
            <View style={styles.scoreRow}>
              <AppText style={styles.scorePct}>%</AppText>
              <AppText style={styles.scoreNum}>{r.score}</AppText>
            </View>
            <AppText style={styles.scoreLabel}>uyum</AppText>
          </View>
        </View>

        <View style={styles.pad}>
          <View style={styles.idRow}>
            <AppText style={[styles.idText, { color: color.accent }]}>Sen, {r.aSun}</AppText>
            <AppText style={[styles.idText, { color: color.accent2 }]} numberOfLines={1}>
              {ad}, {r.bSun}
            </AppText>
          </View>
          <AppText accessibilityRole="header" style={styles.title}>
            Sen ve {ad}
          </AppText>
          <AppText style={styles.alt}>{cift.altBaslik}</AppText>
          <AppText style={styles.body}>{cift.ozet}</AppText>
        </View>

        <KesifBlok blok={kesif} yatayBosluk={24} />

        <View style={[styles.pad, { paddingTop: 22 }]}>
          {r.cats.map((c) => {
            const id = KATEGORI_ID[c.name];
            const renk = KATEGORI_RENK[id];
            return (
              <View key={c.name} style={styles.cat}>
                <View style={styles.catTop}>
                  <View style={styles.catName}>
                    <SvgXml xml={KATEGORI_IKON[id](renk)} width={18} height={18} />
                    <AppText style={styles.catTitle}>{c.name}</AppText>
                  </View>
                  <AppText style={[styles.catValue, { color: renk }]}>%{c.value}</AppText>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${c.value}%`, backgroundColor: renk }]} />
                </View>
                <AppText style={styles.catText}>{kategoriMetni(id, c.value, ad)}</AppText>
              </View>
            );
          })}
          <View style={styles.rule} />
        </View>

        {m.guclendiren.length ? <Maddeler baslik="Sizi güçlendirenler" renk={color.accent} ikon={PARILTI} items={m.guclendiren} /> : null}
        {m.ozen.length ? <Maddeler baslik="Özen isteyenler" renk={color.muted} ikon={HILAL} items={m.ozen} soft /> : null}

        <View style={styles.cards}>
          <Basilir
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/uyum/[ad]/baglantilar', params: { ad: anahtar } })}
            style={styles.linkCard}
          >
            <AppText style={styles.linkTitle}>Gezegen bağlantıları</AppText>
            <AppText style={styles.linkText}>
              {r.rows.length ? `Haritalarınız arasındaki ${r.rows.length} bağlantı, tek tek` : 'Haritalarınız arasındaki bağlantılar'}
            </AppText>
            <KartCentik />
          </Basilir>
          <View style={styles.ask}>
            <AppText style={styles.askLabel}>Birlikte sorun</AppText>
            <AppText style={styles.askText}>{cift.birlikteSorun}</AppText>
          </View>
          <View style={styles.premium}>
            <AppText style={styles.premiumLabel}>Premium</AppText>
            <AppText style={styles.premiumTitle}>İlişkinizi derinlemesine oku</AppText>
            <AppText style={styles.premiumText}>İki haritanın birlikte nasıl çalıştığını anlatan, size özel bir okuma.</AppText>
            <View style={styles.premiumBtn}>
              <AppText style={styles.premiumBtnText}>Derin analizi aç</AppText>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={[styles.topBar, { top: insets.top + 4 }]} pointerEvents="box-none">
        <BackPill label="Uyum" fallback="/uyum" />
        <Pressable accessibilityRole="button" accessibilityLabel="Seçenekler" onPress={() => setMenu(true)} style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
          <AppText style={styles.moreText}>···</AppText>
        </Pressable>
      </View>

      {kisi.arkadas ? (
        <KisiMenusu visible={menu} kisi={kisi.arkadas} onClose={() => setMenu(false)} />
      ) : (
        <Sheet visible={menu} title={ad} onClose={() => setMenu(false)}>
          <View style={styles.menu}>
            <Button styleType="Secondary" label="Düzenle" onPress={duzenle} />
            <Button styleType="Secondary" label="Kişiyi sil" onPress={sil} />
          </View>
        </Sheet>
      )}
    </View>
  );
}

function Maddeler({ baslik, renk, ikon, items, soft }: { baslik: string; renk: string; ikon: string; items: { baslik: string; cumle: string }[]; soft?: boolean }) {
  return (
    <View style={[styles.pad, styles.list]}>
      <AppText style={[styles.listTitle, { color: renk }]}>{baslik}</AppText>
      {items.map((x) => (
        <View key={x.baslik} style={styles.item}>
          <SvgXml xml={ikon} width={14} height={14} style={styles.itemIcon} />
          <View style={styles.itemBody}>
            <AppText style={[styles.itemTitle, { color: soft ? color.textSoft : color.text }]}>{x.baslik}</AppText>
            <AppText style={styles.itemText}>{x.cumle}</AppText>
          </View>
        </View>
      ))}
    </View>
  );
}

function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 4, paddingHorizontal: space.screenX, gap: space.m }]}>
      <BackPill label="Uyum" fallback="/uyum" />
      <AppText variant="Heading/L">Bu kişi bulunamadı</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  pressed: { opacity: 0.7 },
  abs: { position: 'absolute' },
  score: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  scoreRow: { flexDirection: 'row', alignItems: 'baseline', gap: 2 },
  scorePct: { fontFamily: font.blackItalic, fontSize: 32, lineHeight: 35, letterSpacing: -0.32, color: color.accent },
  scoreNum: { fontFamily: font.blackItalic, fontSize: 52, lineHeight: 50, letterSpacing: -1.04, color: color.text },
  scoreLabel: { fontFamily: font.bold, fontSize: 12, lineHeight: 15.6, color: color.muted },
  pad: { paddingHorizontal: 24 },
  idRow: { paddingTop: 16, flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  idText: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, flexShrink: 1 },
  title: { marginTop: 8, fontFamily: font.blackItalic, fontSize: 34, lineHeight: 35.7, letterSpacing: -0.68, color: color.text },
  alt: { marginTop: 8, fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.accent },
  body: { marginTop: 8, fontFamily: font.regular, fontSize: 15, lineHeight: 23.25, color: color.textSoft },
  cat: { borderTopWidth: 1, borderTopColor: color.line, paddingVertical: 16, gap: 8 },
  catTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  catName: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  catTitle: { fontFamily: font.blackItalic, fontSize: 16, lineHeight: 19.2, color: color.text },
  catValue: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 21.6 },
  track: { height: 8, borderRadius: 4, backgroundColor: color.line, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  catText: { fontFamily: font.regular, fontSize: 14, lineHeight: 21, color: color.textSoft },
  rule: { height: 1, backgroundColor: color.line },
  list: { paddingTop: 18, gap: 12 },
  listTitle: { fontFamily: font.blackItalic, fontSize: 16, lineHeight: 19.2 },
  item: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  itemIcon: { marginTop: 2 },
  itemBody: { flex: 1, gap: 3 },
  itemTitle: { fontFamily: font.extraboldItalic, fontSize: 14, lineHeight: 18.2 },
  itemText: { fontFamily: font.regular, fontSize: 14, lineHeight: 20.3, color: color.muted },
  cards: { paddingTop: 22, paddingHorizontal: 20, gap: 10 },
  linkCard: { ...cardCorners, backgroundColor: color.surface, paddingTop: 16, paddingBottom: 18, paddingLeft: 18, paddingRight: 34, gap: 6 },
  linkTitle: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 21.6, color: color.text },
  linkText: { fontFamily: font.regular, fontSize: 13, lineHeight: 16.9, color: color.muted },
  ask: { backgroundColor: color.surface, ...highlightCorners, paddingTop: 20, paddingBottom: 22, paddingHorizontal: 20, gap: 8 },
  askLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.muted },
  askText: { fontFamily: font.blackItalic, fontSize: 19, lineHeight: 22.8, color: color.accent },
  premium: { borderWidth: 1.5, borderColor: color.accent2, borderRadius: 28, padding: 20, gap: 10 },
  premiumLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.accent2 },
  premiumTitle: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.text },
  premiumText: { fontFamily: font.regular, fontSize: 13, lineHeight: 18.85, color: color.muted },
  premiumBtn: { alignSelf: 'flex-start', height: 48, borderRadius: 24, paddingHorizontal: 22, backgroundColor: color.accent2, justifyContent: 'center' },
  premiumBtnText: { fontFamily: font.blackItalic, fontSize: 17, lineHeight: 20.4, color: color.bg },
  topBar: { position: 'absolute', left: space.screenX, right: space.screenX, flexDirection: 'row', justifyContent: 'space-between' },
  more: { width: minTouch, height: minTouch, borderRadius: 22, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  moreText: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },
  menu: { gap: space.s },
});
