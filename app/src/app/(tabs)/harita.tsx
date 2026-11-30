import { router, useFocusEffect } from 'expo-router';
import { Basilir } from '../../components/Basilir';
import { useCallback, useEffect, useState } from 'react';
import { AppState, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { BurcIkon, burcOf } from '../../components/burc';
import { ELEMENT_AD, ELEMENT_RENK, denge, type Element } from '../../components/harita/harita-metin';
import { GOK, carkOnizleme, gokKonum, gokSvg, IKON } from '../../components/harita/harita-svg';
import { KartCentik, cardCorners } from '../../components/KartCentik';
import { AY_UZUN } from '../../data/content';
import { signDegree, type DetailKey } from '../../data/planet-detail';
import { PLANETS, todayReading } from '../../data/reading';
import { useBirthChart } from '../../data/use-birth-chart';
import { onbellekleriTemizle } from '../../data/onbellek';
import { cikisYap } from '../../data/oturum';
import { HizliMenu, type HizliMenuOgesi } from '../../components/HizliMenu';
import { HESAP_IKON } from '../../components/hesap/hesap-ikon';
import { okunmamisSayisi } from '../../data/arkadas';
import { giriseBasla } from '../../data/giris-akisi';
import { useOturum } from '../../data/hesap';
import type { BodyKey, Chart } from '../../engine';
import { color, font, space } from '../../theme';

/**
 * Ekran 5 · Harita — Figma "5 · Harita · yeni" (28:164).
 * Sıra: doğduğun anın göğü (saat biliniyorsa) → Güneş burcun → Büyük üçlü → Bugün → Gezegenlerin (2 sütun) → Dengen → Haritanın tamamı.
 * Kartlar detay sayfası açar (sağ alttaki çentik + ok): /gezegen/[key], /bugun, /harita-tamami. Dengen şimdilik bir yere gitmez.
 */
export default function Harita() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  // Üst barda kullanıcı adı (Figma'daki gibi @ olmadan); yoksa ad
  return <HaritaContent name={data.birth.kullaniciAdi || data.birth.name} chart={data.chart} />;
}

const GRID: Exclude<BodyKey, 'northNode'>[] = ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const openPlanet = (k: DetailKey) => router.push(`/gezegen/${k}`);
const openFull = () => router.push('/harita-tamami');

/** Zildeki sayı: Harita odaklanınca ve uygulama öne gelince yenilenir (yalnız oturum açıkken). */
function useOkunmamis(acik: boolean) {
  const [sayi, setSayi] = useState(0);
  const yenile = useCallback(() => {
    if (!acik) return setSayi(0);
    okunmamisSayisi().then(setSayi).catch(() => {});
  }, [acik]);
  useFocusEffect(yenile);
  useEffect(() => {
    const abone = AppState.addEventListener('change', (d) => d === 'active' && yenile());
    return () => abone.remove();
  }, [yenile]);
  return sayi;
}

function HaritaContent({ name, chart }: { name: string; chart: Chart }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [now] = useState(() => new Date());
  const [today] = useState(() => todayReading(chart, now));
  const b = chart.bodies;
  const sun = b.sun.sign;
  const initial = (name || 'Z').charAt(0).toLocaleUpperCase('tr');
  const sky = chart.timeKnown;
  const skyH = (GOK.H * width) / GOK.W;
  const bal = denge(PLANETS.map((k) => b[k].sign));
  const { oturum } = useOturum();
  const okunmamis = useOkunmamis(!!oturum);
  const menu: HizliMenuOgesi[] = [
    ...(oturum ? [{ anahtar: 'bildirim', ad: 'Bildirimler', ikon: HESAP_IKON.zil, rozet: okunmamis, onPress: () => router.push('/bildirimler') }] : []),
    { anahtar: 'kisi', ad: 'Kişi ekle', ikon: IKON.kisiEkle, onPress: () => router.navigate({ pathname: '/uyum', params: { ekle: String(Date.now()) } }) },
    { anahtar: 'tam', ad: 'Haritanın tamamı', ikon: IKON.haritaTamami, onPress: openFull },
    { anahtar: 'cikis', ad: 'Çıkış yap', ikon: IKON.cikis, onPress: () => cikisYap(onbellekleriTemizle) },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: insets.bottom + 110 }} showsVerticalScrollIndicator={false}>
      {sky ? <Sky chart={chart} width={width} height={skyH} /> : <View style={{ height: insets.top + 44 + 28 }} />}

      {/* Üst bar: profil + kısa yollar */}
      <View style={[styles.bar, { top: insets.top + 4 }]}>
        <Basilir
          accessibilityRole="button"
          accessibilityLabel={oturum ? 'Profilin' : 'Hesap oluştur ya da giriş yap'}
          onPress={() => (oturum ? router.push('/profil') : giriseBasla('Harita'))}
          style={styles.profile}
        >
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>{initial}</AppText>
          </View>
          {name ? (
            <AppText numberOfLines={1} style={styles.userName}>
              {name}
            </AppText>
          ) : null}
        </Basilir>
        <HizliMenu ogeler={menu} yeniBildirim={okunmamis > 0} />
      </View>

      <View style={styles.content}>
        {/* Güneş burcun */}
        <View style={styles.hero}>
          <AppText style={styles.heroLabel}>Güneş burcun</AppText>
          <View style={styles.heroRow}>
            <BurcIkon burc={burcOf(sun)} size={54} renk={color.accent} />
            <AppText variant="Display/Sign" tone="accent" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} accessibilityRole="header" style={styles.heroSign}>
              {sun}
            </AppText>
          </View>
        </View>

        {/* Büyük üçlü */}
        <View style={styles.triad}>
          <TriadCard k="sun" label="Güneş" sign={sun} lon={b.sun.lon} />
          <TriadCard k="moon" label="Ay" sign={b.moon.sign} lon={b.moon.lon} />
          <TriadCard k="asc" label="Yükselen" sign={chart.angles.asc.sign} lon={chart.angles.asc.lon} accent estimated={!chart.timeKnown} />
        </View>

        {/* Bugün */}
        <Basilir
          accessibilityRole="button"
          accessibilityHint="Günün tam yorumunu açar"
          onPress={() => router.push('/bugun')}
          style={styles.today}
        >
          <View style={styles.todayTop}>
            <AppText style={styles.todayTitle}>Bugün</AppText>
            <AppText style={styles.todayDate}>{`${now.getDate()} ${AY_UZUN[now.getMonth()]}, ${GUNLER[now.getDay()]}`}</AppText>
          </View>
          <AppText style={styles.todayText}>{today.text}</AppText>
          <KartCentik sari />
        </Basilir>

        {/* Gezegenlerin */}
        <View style={styles.sectionHead}>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            Gezegenlerin
          </AppText>
          <AppText style={styles.sectionSub}>Dokun, sende nasıl çalıştığını oku</AppText>
        </View>
        <View style={styles.grid}>
          {[0, 2, 4, 6].map((i) => (
            <View key={i} style={styles.gridRow}>
              {GRID.slice(i, i + 2).map((k) => (
                <PlanetCard key={k} k={k} chart={chart} />
              ))}
            </View>
          ))}
        </View>

        {/* Dengen (şimdilik bir yere gitmez; çentik kalır) */}
        <View style={styles.sectionHead}>
          <AppText accessibilityRole="header" style={styles.sectionTitle}>
            Dengen
          </AppText>
        </View>
        <View style={styles.balance}>
          <AppText style={styles.cardTitle}>{bal.baslik}</AppText>
          <View style={styles.bar4}>
            {bal.sira
              .filter((e) => bal.say[e] > 0)
              .map((e) => (
                <View key={e} style={[styles.barSeg, { flex: bal.say[e], backgroundColor: ELEMENT_RENK[e] }]} />
              ))}
          </View>
          <View style={styles.legend}>
            {bal.sira.map((e: Element) => (
              <View key={e} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: ELEMENT_RENK[e] }]} />
                <AppText style={styles.legendText}>{`${ELEMENT_AD[e]} ${bal.say[e]}`}</AppText>
              </View>
            ))}
          </View>
          <AppText style={styles.balanceText}>{bal.metin}</AppText>
          <KartCentik />
        </View>

        {/* Haritanın tamamı */}
        <Basilir accessibilityRole="button" onPress={openFull} style={styles.full}>
          <SvgXml
            xml={carkOnizleme(chart.angles.asc.lon, PLANETS.map((k) => ({ lon: b[k].lon, vurgu: k === 'sun' })))}
            width={96}
            height={96}
          />
          <View style={styles.fullText}>
            <AppText style={styles.cardTitle}>Haritanın tamamı</AppText>
            <AppText style={styles.fullSub}>Çark, 12 ev ve gezegenlerin arasındaki açılar</AppText>
          </View>
          <KartCentik />
        </Basilir>
      </View>
    </ScrollView>
  );
}

// ── Doğduğun anın göğü ──

/** Güneş/Ay'ın gökteki hâli: Yükselen'den ekliptik boyunca kaç derece yukarıda olduğuna göre. */
function skyState(asc: number, lon: number) {
  const d = (((asc - lon) % 360) + 360) % 360;
  if (d > 180) return 'ufkun altında';
  if (d < 30) return 'yeni doğmuş';
  if (d > 150) return 'batmak üzere';
  return 'gökyüzünde';
}

const LABEL_W = 132;
const LABEL_H = 36;

function Sky({ chart, width, height }: { chart: Chart; width: number; height: number }) {
  const s = width / GOK.W;
  const asc = chart.angles.asc.lon;
  const { sun, moon } = chart.bodies;
  const g = gokKonum(asc, sun.lon);
  const a = gokKonum(asc, moon.lon);
  const items = [
    { key: 'sun', x: g.x, y: g.y, r: 24, label: `Güneş, ${skyState(asc, sun.lon)}`, value: `${sun.sign} ${signDegree(sun.lon)}` },
    { key: 'asc', x: GOK.cx - GOK.R, y: GOK.hy, r: 10, label: 'Yükselen, doğu ufku', value: `${chart.angles.asc.sign} ${signDegree(asc)}` },
    { key: 'moon', x: a.x, y: a.y, r: 16, label: `Ay, ${skyState(asc, moon.lon)}`, value: `${moon.sign} ${signDegree(moon.lon)}` },
  ];
  // Etiket öğenin sağında; ekranın sağına taşarsa solda. Üst üste binenler aşağı kaydırılır.
  const placed = items
    .map((it) => {
      const x = it.x * s;
      let left = x + it.r * s + 8;
      let alignRight = false;
      if (left + LABEL_W > width - 8) {
        left = x - it.r * s - 8 - LABEL_W;
        alignRight = true;
      }
      return { ...it, left, top: it.y * s - LABEL_H / 2, alignRight };
    })
    .sort((p, q) => p.top - q.top);
  for (let i = 1; i < placed.length; i++) {
    for (let j = 0; j < i; j++) {
      const p = placed[j];
      const q = placed[i];
      const overlapX = q.left < p.left + LABEL_W && p.left < q.left + LABEL_W;
      if (overlapX && q.top < p.top + LABEL_H) q.top = p.top + LABEL_H;
    }
  }
  return (
    <View style={{ width, height }}>
      <SvgXml xml={gokSvg(asc, sun.lon, moon.lon)} width={width} height={height} />
      {placed.map((p) => (
        <View key={p.key} style={[styles.skyLabel, { left: p.left, top: p.top, width: LABEL_W }, p.alignRight && styles.skyLabelRight]}>
          <AppText numberOfLines={1} style={styles.skyLabelSmall}>
            {p.label}
          </AppText>
          <AppText numberOfLines={1} style={styles.skyLabelBig}>
            {p.value}
          </AppText>
        </View>
      ))}
    </View>
  );
}

// ── Kartlar ──

function TriadCard({ k, label, sign, lon, accent, estimated }: { k: DetailKey; label: string; sign: string; lon: number; accent?: boolean; estimated?: boolean }) {
  return (
    <Basilir accessibilityRole="button" accessibilityLabel={`${label}, ${sign} ${signDegree(lon)}`} onPress={() => openPlanet(k)} style={styles.triadCard}>
      <AppText numberOfLines={1} style={styles.small}>
        {label}
      </AppText>
      <BurcIkon burc={burcOf(sign)} size={30} renk={accent ? color.accent : color.text} />
      <View style={styles.triadText}>
        <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.triadSign, accent && { color: color.accent }]}>
          {sign}
        </AppText>
        <AppText style={styles.small}>{estimated ? 'tahmini' : signDegree(lon)}</AppText>
      </View>
      <KartCentik />
    </Basilir>
  );
}

function PlanetCard({ k, chart }: { k: Exclude<BodyKey, 'northNode'>; chart: Chart }) {
  const p = chart.bodies[k];
  return (
    <Basilir
      accessibilityRole="button"
      accessibilityLabel={`${p.name}, ${p.sign} ${signDegree(p.lon)}, ${p.house}. ev${p.retrograde ? ', geri hareket' : ''}`}
      onPress={() => openPlanet(k)}
      style={styles.planet}
    >
      <View style={styles.planetHead}>
        <AppText numberOfLines={1} style={styles.planetName}>
          {p.name}
        </AppText>
        {p.retrograde ? (
          <View style={styles.rx}>
            <AppText style={styles.rxText}>Rx</AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.planetSign}>
        <BurcIkon burc={burcOf(p.sign)} size={20} renk={color.accent} />
        <AppText numberOfLines={1} style={styles.planetSignText}>{`${p.sign} ${signDegree(p.lon)}`}</AppText>
      </View>
      <AppText style={styles.small}>{`${p.house}. ev`}</AppText>
      <KartCentik />
    </Basilir>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  pressed: { opacity: 0.7 },

  skyLabel: { position: 'absolute', gap: 1 },
  skyLabelRight: { alignItems: 'flex-end' },
  skyLabelSmall: { fontFamily: font.semibold, fontSize: 11, lineHeight: 14, color: color.muted },
  skyLabelBig: { fontFamily: font.blackItalic, fontSize: 15, lineHeight: 19, color: color.text },

  bar: { position: 'absolute', left: space.screenX, right: space.screenX, height: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  avatar: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: font.blackItalic, fontSize: 16, lineHeight: 19, color: color.accent },
  userName: { flexShrink: 1, fontFamily: font.bold, fontSize: 15, lineHeight: 19, color: color.text },

  content: { paddingHorizontal: space.screenX },
  hero: { paddingLeft: 4, paddingTop: 4, gap: 4 },
  heroLabel: { fontFamily: font.regular, fontSize: 14, lineHeight: 22, color: color.muted },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroSign: { flexShrink: 1, lineHeight: 64 },

  triad: { marginTop: 22, flexDirection: 'row', gap: 10 },
  triadCard: { flex: 1, backgroundColor: color.surface, ...cardCorners, paddingTop: 16, paddingBottom: 18, paddingHorizontal: 14, gap: 8 },
  triadText: { gap: 1 },
  triadSign: { fontFamily: font.blackItalic, fontSize: 18, lineHeight: 22, color: color.text },
  small: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.muted },

  today: { marginTop: 12, backgroundColor: color.accent, ...cardCorners, paddingTop: 20, paddingBottom: 22, paddingLeft: 20, paddingRight: 30, gap: 8 },
  todayTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  todayTitle: { fontFamily: font.blackItalic, fontSize: 24, lineHeight: 26, letterSpacing: -0.24, color: color.onAccent },
  todayDate: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.accentInk },
  todayText: { fontFamily: font.medium, fontSize: 15, lineHeight: 22.5, color: color.onAccent },

  sectionHead: { paddingLeft: 4, paddingTop: 26, paddingBottom: 12, gap: 3 },
  sectionTitle: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.text },
  sectionSub: { fontFamily: font.regular, fontSize: 13, lineHeight: 20, color: color.muted },

  grid: { gap: 10 },
  gridRow: { flexDirection: 'row', gap: 10 },
  planet: { flex: 1, backgroundColor: color.surface, ...cardCorners, paddingVertical: 16, paddingLeft: 16, paddingRight: 22, gap: 10 },
  planetHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  planetName: { flexShrink: 1, fontFamily: font.blackItalic, fontSize: 17, lineHeight: 20, color: color.text },
  rx: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 9, backgroundColor: color.accent2 },
  rxText: { fontFamily: font.extraboldItalic, fontSize: 10, lineHeight: 12, color: color.bg },
  planetSign: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  planetSignText: { flexShrink: 1, fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.accent },

  cardTitle: { fontFamily: font.blackItalic, fontSize: 19, lineHeight: 23, color: color.text },
  balance: { backgroundColor: color.surface, ...cardCorners, paddingTop: 18, paddingBottom: 20, paddingLeft: 18, paddingRight: 30, gap: 12 },
  bar4: { flexDirection: 'row', gap: 4 },
  barSeg: { height: 14, borderRadius: 7 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 9, height: 9, borderRadius: 4.5 },
  legendText: { fontFamily: font.semibold, fontSize: 13, lineHeight: 17, color: color.textSoft },
  balanceText: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: color.muted },

  full: { marginTop: 12, backgroundColor: color.surface, ...cardCorners, paddingVertical: 16, paddingLeft: 16, paddingRight: 30, flexDirection: 'row', alignItems: 'center', gap: 16 },
  fullText: { flex: 1, gap: 6 },
  fullSub: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: color.muted },
});
