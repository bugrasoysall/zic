import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { AppText, OrbitLoader } from '../components';
import { birthLine, chartFromBirth, loadBirth } from '../data/birth';
import { color, font, space } from '../theme';

/** Ekran 4 · Hesaplanıyor — Figma "4 · Hesaplanıyor" */

const STEPS = [
  "Güneş'in yerini buluyoruz",
  "Ay'ın yerini buluyoruz",
  'Yükselen burcunu hesaplıyoruz',
  'Evleri ve açıları çiziyoruz',
  'Kişilik profilini hazırlıyoruz',
];
const ORD = ["1'i", "2'si", "3'ü", "4'ü", "5'i"]; // "5 adımdan 2'si"
const STEP_MS = 520;
const BAR_W = 180;

export default function Hesaplaniyor() {
  const [meta, setMeta] = useState('');
  const [step, setStep] = useState(0);
  const [bar] = useState(() => new Animated.Value(0));

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    let alive = true;

    loadBirth().then((b) => {
      if (!alive) return;
      if (!b) return router.replace('/dogum-bilgileri'); // kayıt yoksa forma dön
      setMeta(birthLine(b));
      let ok = true;
      try {
        chartFromBirth(b); // asıl hesap (birkaç ms); adımlar kullanıcıya ne yapıldığını gösterir
      } catch {
        ok = false;
      }
      let i = 0;
      timer = setInterval(() => {
        i++;
        if (i < STEPS.length) setStep(i);
        else {
          clearInterval(timer);
          if (!ok) return router.replace('/dogum-bilgileri');
          // Karşılama ve form geride kalmasın: yığını temizle, panel tek ekran olsun
          if (router.canDismiss()) router.dismissAll();
          router.replace('/harita');
        }
      }, STEP_MS);
    });

    return () => {
      alive = false;
      if (timer) clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    Animated.timing(bar, { toValue: ((step + 1) / STEPS.length) * BAR_W, duration: 300, useNativeDriver: false }).start();
  }, [step, bar]);

  return (
    <View style={styles.screen} accessibilityLabel="Haritan hesaplanıyor">
      <OrbitLoader />
      <AppText variant="Heading/M" accessibilityLiveRegion="polite" style={styles.title}>
        {STEPS[step]}
      </AppText>
      <AppText variant="Body/M" tone="muted" style={styles.meta}>
        {meta}
      </AppText>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { width: bar }]} />
      </View>
      <AppText variant="Label/S" tone="muted" style={styles.step}>
        {STEPS.length} adımdan {ORD[step]}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.bg, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  title: { marginTop: 36, textAlign: 'center' },
  meta: { marginTop: 10, textAlign: 'center', fontFamily: font.regular, minHeight: 21 },
  track: { marginTop: space.xxxl, width: BAR_W, height: 6, borderRadius: 3, backgroundColor: color.surface, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3, backgroundColor: color.accent },
  step: { marginTop: space.m },
});
