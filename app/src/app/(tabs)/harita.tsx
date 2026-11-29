import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { AppText, Button, ChartWheel, DecoWheel } from '../../components';
import { BurcIkon, burcOf } from '../../components/burc';
import { birthLine } from '../../data/birth';
import { PLANET_INFO } from '../../data/content';
import { aspectLine, degreeText, natalAspects, PLANETS, sunDescription, todayReading } from '../../data/reading';
import { useBirthChart } from '../../data/use-birth-chart';
import type { Body, BodyKey, Chart } from '../../engine';
import { color, font, highlightCorners, minTouch, space } from '../../theme';

/** Ekran 5 · Harita — Figma "5 · Harita". Altında "Tüm haritayı gör" ile açılan gerçek çark ve listeler. */
export default function Harita() {
  const data = useBirthChart();
  if (!data) return <View style={styles.screen} />;
  return <HaritaContent name={data.birth.name} meta={birthLine(data.birth)} chart={data.chart} />;
}

function HaritaContent({ name, meta, chart }: { name: string; meta: string; chart: Chart }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const scroll = useRef<ScrollViewInstance>(null);
  const fullY = useRef(0);
  const [now] = useState(() => new Date());
  const [today] = useState(() => todayReading(chart, now));
  const [open, setOpen] = useState(false);
  const aspects = natalAspects(chart);
  const b = chart.bodies;
  const sun = b.sun.sign;
  const initial = (name || 'Z').charAt(0).toLocaleUpperCase('tr');

  return (
    <ScrollView
      ref={scroll}
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.top}>
        <View style={[styles.deco, { top: Math.max(insets.top - 18, 12) }]} pointerEvents="none">
          <DecoWheel />
        </View>

        <View style={[styles.head, { paddingTop: insets.top + 4 }]}>
          <View style={styles.hello}>
            <View style={styles.flex}>
              <AppText style={styles.helloName}>{name ? `Merhaba, ${name}` : 'Merhaba'}</AppText>
              <AppText variant="Label/M" tone="muted" style={styles.helloMeta}>
                {meta}
              </AppText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Doğum bilgilerimi düzenle"
              onPress={() => router.push('/dogum-bilgileri')}
              style={styles.avatar}
            >
              <AppText tone="accent" style={styles.avatarText}>
                {initial}
              </AppText>
            </Pressable>
          </View>

          <View style={styles.hero}>
            <AppText variant="Body/M" tone="muted" style={styles.regular}>
              Güneş burcun
            </AppText>
            <AppText variant="Display/Sign" tone="accent" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} accessibilityRole="header">
              {sun}
            </AppText>
            <AppText variant="Body/M" style={[styles.regular, styles.desc]}>
              {sunDescription(chart)}
            </AppText>
          </View>
        </View>

        <View style={styles.triad}>
          <TriadCell label="Güneş" sign={sun} deg={degreeText(b.sun.lon)} />
          <TriadCell label="Ay" sign={b.moon.sign} deg={degreeText(b.moon.lon)} divider />
          <TriadCell
            label={chart.timeKnown ? 'Yükselen' : 'Yükselen (tahmini)'}
            sign={chart.angles.asc.sign}
            deg={degreeText(chart.angles.asc.lon)}
            divider
            highlight
          />
        </View>

        <View style={styles.today}>
          <View style={styles.todayTop}>
            <AppText variant="Heading/M" tone="onAccent" style={styles.todayTitle}>
              Bugün
            </AppText>
            <AppText variant="Label/M" tone="onAccent" style={styles.semibold}>
              {today.date}
            </AppText>
          </View>
          <AppText tone="onAccent" style={styles.todayText}>
            {today.text}
          </AppText>
          {open ? (
            <AppText tone="onAccent" style={styles.todayText}>
              {today.more}
            </AppText>
          ) : null}
          <Button styleType="OnAccent" label={open ? 'Daha az göster' : 'Yorumu derinleştir'} onPress={() => setOpen((o) => !o)} />
        </View>

        <View style={styles.strong}>
          <View style={styles.flex}>
            <AppText variant="Label/S" tone="muted">
              En güçlü açın
            </AppText>
            <AppText style={styles.strongText}>{aspects.length ? aspectLine(aspects[0]) : '—'}</AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => scroll.current?.scrollTo({ y: fullY.current - insets.top - space.m, animated: true })}
            style={styles.link}
          >
            <AppText variant="Button/M" tone="accent">
              Tüm haritayı gör
            </AppText>
          </Pressable>
        </View>
      </View>

      {/* Tüm harita */}
      <View style={styles.full} onLayout={(e) => (fullY.current = e.nativeEvent.layout.y)}>
        <AppText variant="Heading/S" accessibilityRole="header" style={styles.sectionBig}>
          Haritan
        </AppText>
        <View style={styles.wheel}>
          <ChartWheel chart={chart} size={Math.min(width - space.xxl * 2, 360)} />
        </View>
        <AppText variant="Label/S" tone="muted" style={styles.center}>
          {chart.timeKnown
            ? `Ev sistemi: ${chart.houses.system === 'placidus' ? 'Placidus' : 'Whole Sign'}`
            : 'Doğum saati girilmediği için evler ve yükselen tahminidir.'}
        </AppText>

        <AppText variant="Heading/S" accessibilityRole="header" style={styles.sectionTitle}>
          Gezegenler
        </AppText>
        <View>
          {PLANETS.map((k, i) => (
            <PlanetRow key={k} k={k} p={b[k]} last={i === PLANETS.length - 1} />
          ))}
        </View>

        <AppText variant="Heading/S" accessibilityRole="header" style={[styles.sectionTitle, { marginTop: space.xxxl }]}>
          Açılar
        </AppText>
        <View>
          {aspects.length ? (
            aspects.slice(0, 10).map((x, i, arr) => (
              <View key={i} style={[styles.row, i === arr.length - 1 && styles.rowLast]}>
                <AppText variant="Heading/XS" style={styles.flex}>
                  {aspectLine(x)}
                </AppText>
                <AppText variant="Label/M" tone="muted" style={styles.semibold}>
                  {x.asp.orb.toFixed(1)}° orb
                </AppText>
              </View>
            ))
          ) : (
            <AppText variant="Body/S" tone="muted">
              Belirgin bir açı yok.
            </AppText>
          )}
        </View>
        <AppText variant="Body/S" tone="muted" style={styles.note}>
          Açılar gezegenler arasındaki ilişkiyi gösterir. Üçgen ve sekstil akışı kolay enerjilerdir; kare ve karşıt zorlayıcı ama büyütücü gerilimler
          yaratır; kavuşumda iki enerji birleşir.
        </AppText>
      </View>
    </ScrollView>
  );
}

function TriadCell({ label, sign, deg, divider, highlight }: { label: string; sign: string; deg: string; divider?: boolean; highlight?: boolean }) {
  return (
    <View style={[styles.cell, divider && styles.cellDivider]}>
      <AppText variant="Label/S" tone="muted">
        {label}
      </AppText>
      <View style={styles.cellSignRow}>
        <BurcIkon burc={burcOf(sign)} size={22} renk={highlight ? color.accent : color.text} />
        <AppText tone={highlight ? 'accent' : 'text'} numberOfLines={1} adjustsFontSizeToFit style={styles.cellSign}>
          {sign}
        </AppText>
      </View>
      <AppText variant="Label/S" tone={highlight ? 'muted' : 'muted'}>
        {deg}
      </AppText>
    </View>
  );
}

/** Gezegen satırı: dokununca açıklaması açılır. */
function PlanetRow({ k, p, last }: { k: BodyKey; p: Body; last: boolean }) {
  const [open, setOpen] = useState(false);
  const info = PLANET_INFO[k];
  return (
    <View style={[styles.planet, last && styles.rowLast]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen((o) => !o)}
        style={[styles.row, styles.rowNoBorder]}
      >
        <View style={styles.flex}>
          <View style={styles.planetName}>
            <AppText variant="Heading/XS">{p.name}</AppText>
            {p.retrograde ? (
              <View style={styles.rx} accessibilityLabel="Geri hareket">
                <AppText style={styles.rxText}>Rx</AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="Body/S" tone="muted" style={styles.planetSub}>
            {p.sign}, {p.house}. ev
          </AppText>
        </View>
        <View style={styles.planetRight}>
          <AppText variant="Label/M" tone="muted" style={styles.semibold}>
            {degreeText(p.lon)}
          </AppText>
          <Svg width={16} height={16} viewBox="0 0 24 24" fill="none" style={open ? styles.chevOpen : undefined} aria-hidden>
            <Path d="M6 9l6 6 6-6" stroke={color.muted} strokeWidth={2} />
          </Svg>
        </View>
      </Pressable>
      {open ? (
        <View style={styles.detail}>
          <AppText variant="Body/M" tone="textSoft" style={styles.regular}>
            {info.what}
          </AppText>
          <AppText variant="Label/S" tone="accent" style={styles.detailHead}>
            {p.sign} burcunda, {p.house}. evde
          </AppText>
          <AppText variant="Body/M" tone="textSoft" style={styles.regular}>
            {info.in(p.sign)}
            {p.retrograde ? ' Doğduğunda geri hareket ediyordu: bu gezegenin temaları sende daha içe dönük ve düşünülerek yaşanır.' : ''}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg },
  flex: { flex: 1 },
  regular: { fontFamily: font.regular },
  semibold: { fontFamily: font.semibold },
  center: { textAlign: 'center', marginTop: space.s },
  top: { overflow: 'hidden', paddingBottom: space.xxs },
  deco: { position: 'absolute', right: -162 },
  head: { paddingHorizontal: space.xxl },
  hello: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: space.m },
  helloName: { fontFamily: font.bold, fontSize: 17, lineHeight: 21 },
  helloMeta: { fontFamily: font.regular, marginTop: 4 },
  avatar: {
    width: minTouch,
    height: minTouch,
    borderRadius: minTouch / 2,
    borderWidth: 1.5,
    borderColor: color.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: font.blackItalic, fontSize: 16, lineHeight: 19 },
  hero: { paddingTop: 40, gap: space.xs },
  desc: { paddingTop: space.xs, maxWidth: 300 },
  triad: {
    marginTop: 30,
    marginHorizontal: space.screenX,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: color.line,
    flexDirection: 'row',
  },
  cell: { flex: 1, gap: 2 },
  cellDivider: { borderLeftWidth: 1, borderLeftColor: color.line, paddingLeft: 11 },
  cellSign: { flexShrink: 1, fontFamily: font.extraboldItalic, fontSize: 20, lineHeight: 24 },
  cellSignRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  today: { marginTop: 18, marginHorizontal: space.screenX, backgroundColor: color.accent, ...highlightCorners, padding: 20, paddingBottom: 18, gap: 10 },
  todayTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  todayTitle: { fontSize: 24, lineHeight: 26 },
  todayText: { fontFamily: font.medium, fontSize: 15, lineHeight: 23 },
  strong: { marginTop: space.l, marginHorizontal: space.xxl, flexDirection: 'row', alignItems: 'center', gap: space.m },
  strongText: { fontFamily: font.bold, fontSize: 16, lineHeight: 20, marginTop: 2 },
  link: { minHeight: minTouch, justifyContent: 'center' },
  full: { marginTop: 36, marginHorizontal: space.xxl },
  sectionBig: { fontSize: 20, lineHeight: 24 },
  wheel: { alignItems: 'center', marginTop: space.l },
  sectionTitle: { marginTop: space.xxl, paddingBottom: space.s },
  row: {
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: color.line,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.m,
  },
  rowNoBorder: { borderTopWidth: 0 },
  rowLast: { borderBottomWidth: 1, borderBottomColor: color.line },
  planet: { borderTopWidth: 1, borderTopColor: color.line },
  planetName: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  planetSub: { marginTop: 3 },
  planetRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  chevOpen: { transform: [{ rotate: '180deg' }] },
  rx: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 9, backgroundColor: color.accent2 },
  rxText: { fontFamily: font.extraboldItalic, fontSize: 11, lineHeight: 14, color: color.bg },
  detail: { paddingBottom: space.l },
  detailHead: { fontFamily: font.bold, marginTop: 10, marginBottom: 4 },
  note: { marginTop: space.m, lineHeight: 20 },
});
