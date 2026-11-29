import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useId, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '../../components';
import { dalgaCumlesi, GEZEGEN, geriSayim, kisaSatir, kisaTarih, NOKTA, tarih } from '../../components/donguler/dongu-metin';
import { cizelgeSvg, dalgaSvg } from '../../components/donguler/dongu-svg';
import TransitSahnesi from '../../components/donguler/TransitSahnesi';
import { KesifBlok } from '../../components/KesifBlok';
import { donguKesifBlok } from '../../data/kesif';
import type { Chart } from '../../engine';
import { cachedCyclePeriods, getCyclePeriods, periodId, phaseLabel, sceneOf, type CyclePeriod } from '../../data/transits';
import { useBirthChart } from '../../data/use-birth-chart';
import { color, font, highlightCorners, minTouch, space } from '../../theme';

/**
 * Döngü detay sayfası — Figma "8a · Döngü detayı · üst" (23:164) ve "8b · aşağı kaydırınca" (23:241).
 * Üstte ruh hâli peyzajı (TransitSahnesi), kimlik, üç sayı, zaman çizelgesi, tema; altında Ne için uygun,
 * Nelere dikkat, Tam açı anları (dalga), sarı "Kendine sor" ve Premium kutusu (şimdilik yalnız görünüm).
 * Sayfanın içi karta bölünmez; gruplar ince line çizgileriyle ayrılır. Aşağı kaydırınca üstte geri + başlık şeridi çıkar.
 */
export default function DonguDetay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useBirthChart();
  const [state, setState] = useState<{ p: CyclePeriod | null; now: Date; list: CyclePeriod[] } | undefined>(undefined);

  useEffect(() => {
    if (!data) return;
    const now = new Date();
    const birthKey = JSON.stringify(data.birth);
    const hit = cachedCyclePeriods(birthKey, now);
    const t = setTimeout(() => {
      const list = hit ?? getCyclePeriods(birthKey, data.chart, now);
      setState({ p: list.find((p) => periodId(p) === decodeURIComponent(String(id))) ?? null, now, list });
    }, hit ? 0 : 50);
    return () => clearTimeout(t);
  }, [data, id]);

  if (state === undefined) return <View style={styles.screen} />;
  if (state.p === null || !data) return <NotFound />;
  return <Detail p={state.p} now={state.now} harita={data.chart} list={state.list} />;
}

const back = () => (router.canGoBack() ? router.back() : router.replace('/donguler'));

function BackPill({ label = true, style }: { label?: boolean; style?: object }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Döngüler'e dön" onPress={back} style={({ pressed }) => [styles.back, style, pressed && styles.pressed]}>
      <AppText style={styles.backText}>{label ? '‹ Döngüler' : '‹'}</AppText>
    </Pressable>
  );
}

// Gezegen etiketindeki nokta: gezegenin sahnedeki ana rengi (sahneSvg.ts ile aynı)
const PLANET_COLOR: Record<string, string> = {
  jupiter: '#E8A86B',
  saturn: '#E3C58E',
  uranus: '#8EDBD6',
  neptun: '#4E6CF2',
  pluton: '#C99A8E',
  mars: '#E8664A',
};

const DAY = 86400000;
const SCENE_H = 400;

function Detail({ p, now, harita, list }: { p: CyclePeriod; now: Date; harita: Chart; list: CyclePeriod[] }) {
  const insets = useSafeAreaInsets();
  // Geçmiş ve sıradaki geçişleri motorla tarar (birkaç on ms)
  const kesif = useMemo(() => donguKesifBlok(harita, p, list), [harita, p, list]);
  const { width } = useWindowDimensions();
  const W = width - space.xxl * 2;
  const sceneUid = `s${useId().replace(/[^a-zA-Z0-9]/g, '')}`; // aynı ekranda birden fazla sahne olursa clipPath kimlikleri çakışmasın
  const [stuck, setStuck] = useState(false);
  const scene = sceneOf(p);
  const t = p.text;
  const aktif = p.status === 'active';

  const days = Math.max(0, Math.ceil(((aktif ? p.end : p.entersAt).getTime() - now.getTime()) / DAY));
  const sayac = geriSayim(aktif, days);
  const [birim, ...ek] = sayac.birim.split(' ');

  const chart = cizelgeSvg({
    start: p.start.getTime(),
    end: p.end.getTime(),
    peakStart: p.peakStart.getTime(),
    peakEnd: p.peakEnd.getTime(),
    exacts: p.exacts.map((d) => d.getTime()),
    today: now.getTime(),
    width: W,
  });
  const todayX = chart.x(now.getTime());
  const peakX = (chart.x(p.peakStart.getTime()) + chart.x(p.peakEnd.getTime())) / 2;

  const n = p.exacts.length;
  const gecmis = p.exacts.filter((d) => d.getTime() < now.getTime()).length;

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const s = e.nativeEvent.contentOffset.y > SCENE_H - insets.top - 40;
    if (s !== stuck) setStuck(s);
  };

  return (
    <View style={styles.screen}>
      <ScrollView onScroll={onScroll} scrollEventThrottle={32} contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}>
        <View>
          <TransitSahnesi {...scene} uid={sceneUid} />
          <BackPill style={[styles.backFloat, { top: insets.top + 4 }]} />
        </View>

        {/* Kimlik */}
        <View style={styles.kimlik}>
          <View style={styles.tag} accessibilityLabel={`${GEZEGEN[scene.gezegen]}, ${NOKTA[scene.nokta]}`}>
            <View style={[styles.tagDot, { backgroundColor: PLANET_COLOR[scene.gezegen] }]} />
            <AppText style={styles.tagText}>{GEZEGEN[scene.gezegen]}</AppText>
            <View style={styles.tagGap} />
            <View style={[styles.tagDot, { backgroundColor: color.accent }]} />
            <AppText style={styles.tagText}>{NOKTA[scene.nokta]}</AppText>
          </View>
          <AppText variant="Heading/XL" accessibilityRole="header">
            {t.baslik}
          </AppText>
          <AppText style={styles.sentence}>{kisaSatir(scene.gezegen, scene.grup, scene.nokta)}</AppText>
        </View>

        {/* Üç sayı */}
        <View style={styles.block}>
          <View style={styles.rule} />
          <View style={styles.stats}>
            <Stat value={`${sayac.sayi} ${birim}`} label={ek.join(' ')} />
            <Stat value={phaseLabel(p.phase)} label="şu anki faz" />
            <Stat value={String(n)} label="tam açı anı" />
          </View>
        </View>

        <KesifBlok blok={kesif} yatayBosluk={space.xxl} />

        {/* Zaman çizelgesi */}
        <View style={styles.timeline}>
          <View style={{ width: W, height: 66 }}>
            <SvgXml xml={chart.xml} width={W} height={66} />
            <AppText style={[styles.todayLabel, { left: Math.min(W - 44, Math.max(0, todayX - 22)) }]}>Bugün</AppText>
            <AppText style={[styles.peakLabel, { left: Math.min(W - 80, Math.max(0, peakX - 40)) }]}>Zirve dönemi</AppText>
          </View>
          <View style={styles.ends}>
            <View style={styles.end}>
              <AppText style={styles.endLabel}>{aktif ? 'Başladı' : 'Başlar'}</AppText>
              <AppText style={styles.endDate}>{tarih(p.start)}</AppText>
            </View>
            <View style={[styles.end, styles.endRight]}>
              <AppText style={styles.endLabel}>Biter</AppText>
              <AppText style={styles.endDate}>{tarih(p.end)}</AppText>
            </View>
          </View>
        </View>

        {/* Tema */}
        <View style={[styles.block, styles.tema]}>
          <View style={styles.rule} />
          <AppText style={styles.temaText}>{t.tema}</AppText>
          <AppText style={styles.body}>{t.nasilHissettirebilir}</AppText>
        </View>

        <View style={styles.lower}>
          <Section title="Ne için uygun">
            <List items={t.neIcinUygun} />
          </Section>
          <Section title="Nelere dikkat">
            <List items={t.nelereDikkat} />
          </Section>

          {n > 0 ? (
            <Section title="Tam açı anları">
              <AppText style={styles.waveText}>{dalgaCumlesi(scene.gezegen, scene.nokta, n)}</AppText>
              <View style={{ width: W, height: 80 }}>
                <SvgXml xml={dalgaSvg(n, gecmis, W)} width={W} height={80} />
                <AppText style={styles.waveLabel}>{NOKTA[scene.nokta]}</AppText>
              </View>
              <View style={styles.waveDates}>
                {p.exacts.map((d, i) => {
                  const next = i === gecmis;
                  return (
                    <View key={i} style={styles.waveDate}>
                      <AppText style={next ? styles.waveDateNext : styles.waveDateText}>{kisaTarih(d, now)}</AppText>
                      <AppText style={styles.waveCaption}>{i < gecmis ? 'geçti' : next ? 'sıradaki' : ' '}</AppText>
                    </View>
                  );
                })}
              </View>
            </Section>
          ) : null}

          <View style={styles.ask}>
            <AppText style={styles.askLabel}>Kendine sor</AppText>
            <AppText style={styles.askText}>{t.kendineSor}</AppText>
          </View>

          {/* Premium: şimdilik yalnız görünüm, dokununca bir şey yapmaz */}
          <View style={styles.premium}>
            <AppText style={styles.premiumLabel}>Premium</AppText>
            <AppText style={styles.premiumTitle}>Bu dönemi derinleştir</AppText>
            <AppText style={styles.premiumText}>Bu dönemin haritanda neye dokunduğunu sana özel bir okumayla öğren.</AppText>
          </View>
        </View>
      </ScrollView>

      {/* Aşağı kaydırınca: geri + başlık şeridi (Figma 8b) */}
      {stuck ? (
        <View style={[styles.sticky, { paddingTop: insets.top + 4 }]}>
          <BackPill label={false} />
          <AppText numberOfLines={1} style={styles.stickyTitle}>
            {t.baslik}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={styles.statValue}>
        {value}
      </AppText>
      <AppText style={styles.statLabel}>{label}</AppText>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <AppText accessibilityRole="header" style={styles.sectionTitle}>
        {title}
      </AppText>
      {children}
    </View>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <View style={styles.list}>
      {items.map((it, i) => (
        <AppText key={i} style={styles.body}>
          {it}
        </AppText>
      ))}
    </View>
  );
}

function NotFound() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { paddingTop: insets.top + 4, paddingHorizontal: space.xxl, gap: space.m }]}>
      <BackPill />
      <AppText variant="Heading/L" style={styles.notFoundTitle}>
        Bu dönem artık listede yok
      </AppText>
      <AppText variant="Body/M" tone="muted" style={styles.regular}>
        Döngüler her gün yeniden hesaplanıyor. Güncel listeye dönüp tekrar seç.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  regular: { fontFamily: font.regular },
  pressed: { opacity: 0.7 },
  notFoundTitle: { marginTop: space.xl },

  back: { alignSelf: 'flex-start', height: minTouch, paddingHorizontal: 16, borderRadius: 22, backgroundColor: color.surface, justifyContent: 'center' },
  backFloat: { position: 'absolute', left: space.screenX },
  backText: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },

  kimlik: { paddingTop: 8, paddingHorizontal: space.xxl, gap: 10 },
  tag: { alignSelf: 'flex-start', height: 26, borderRadius: 13, paddingHorizontal: 10, backgroundColor: color.surface, flexDirection: 'row', alignItems: 'center', gap: 6 },
  tagDot: { width: 9, height: 9, borderRadius: 4.5 },
  tagGap: { width: 2 },
  tagText: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.textSoft },
  sentence: { fontFamily: font.regular, fontSize: 14, lineHeight: 22, color: color.muted },

  block: { paddingTop: 22, paddingHorizontal: space.xxl, gap: 18 },
  rule: { height: 1, backgroundColor: color.line },
  stats: { flexDirection: 'row', gap: space.s },
  stat: { flex: 1, gap: 4 },
  statValue: { fontFamily: font.blackItalic, fontSize: 22, lineHeight: 26, color: color.text },
  statLabel: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.muted },

  timeline: { paddingTop: 16, paddingHorizontal: space.xxl, gap: 4 },
  todayLabel: { position: 'absolute', top: 0, width: 44, textAlign: 'center', fontFamily: font.extraboldItalic, fontSize: 11, lineHeight: 14, color: color.accent },
  peakLabel: { position: 'absolute', top: 46, width: 80, textAlign: 'center', fontFamily: font.bold, fontSize: 11, lineHeight: 14, color: color.accent2 },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  end: { gap: 2 },
  endRight: { alignItems: 'flex-end' },
  endLabel: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.muted },
  endDate: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.text },

  tema: { gap: 16 },
  temaText: { fontFamily: font.bold, fontSize: 15, lineHeight: 22.5, color: color.text },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 22.5, color: color.textSoft },

  lower: { marginTop: 22, paddingHorizontal: space.xxl },
  section: { borderTopWidth: 1, borderTopColor: color.line, paddingVertical: 16, gap: 8 },
  sectionTitle: { fontFamily: font.extraboldItalic, fontSize: 18, lineHeight: 22.5, color: color.text },
  list: { gap: 6 },

  waveText: { fontFamily: font.regular, fontSize: 14, lineHeight: 22, color: color.textSoft },
  waveLabel: { position: 'absolute', left: 0, top: 16, fontFamily: font.bold, fontSize: 11, lineHeight: 14, color: color.accent },
  waveDates: { flexDirection: 'row', paddingHorizontal: 20 },
  waveDate: { flex: 1, alignItems: 'center', gap: 2 },
  waveDateText: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.muted, textAlign: 'center' },
  waveDateNext: { fontFamily: font.blackItalic, fontSize: 13, lineHeight: 17, color: color.text, textAlign: 'center' },
  waveCaption: { fontFamily: font.medium, fontSize: 10, lineHeight: 13, color: color.accent2 },

  ask: { marginTop: 8, backgroundColor: color.surface, ...highlightCorners, paddingTop: 20, paddingBottom: 22, paddingHorizontal: 20, gap: 8 },
  askLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.muted },
  askText: { fontFamily: font.blackItalic, fontSize: 20, lineHeight: 24, color: color.accent },

  premium: { marginTop: 14, borderWidth: 1, borderColor: color.line, borderRadius: 28, paddingHorizontal: 20, paddingVertical: 18, gap: 6 },
  premiumLabel: { fontFamily: font.bold, fontSize: 13, lineHeight: 17, color: color.accent2 },
  premiumTitle: { fontFamily: font.extraboldItalic, fontSize: 17, lineHeight: 21, color: color.text },
  premiumText: { fontFamily: font.medium, fontSize: 12, lineHeight: 16, color: color.muted },

  sticky: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: color.bg,
    paddingHorizontal: space.xxl,
    paddingBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: color.line,
  },
  stickyTitle: { flex: 1, fontFamily: font.extraboldItalic, fontSize: 16, lineHeight: 20, color: color.text },
});
