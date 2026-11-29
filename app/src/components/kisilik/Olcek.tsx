import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { color, font } from '../../theme';
import { AppText } from '../AppText';

type Props = { sol: string; sag: string; deger: number; buyuk?: boolean };

/**
 * Mizaç ölçeği (Figma 34:346 kart içi, 35:302 detay). deger 0 (sol kutup) … 1 (sağ kutup).
 * Eğilinen kutbun etiketi vurgulu, öteki soluk. Detayda (buyuk) işaretten ortaya Elektrik Mor çubuk.
 */
export function Olcek({ sol, sag, deger, buyuk = false }: Props) {
  const [w, setW] = useState(0);
  const v = Math.max(0, Math.min(1, deger));
  const yon = v < 0.45 ? 'sol' : v > 0.55 ? 'sag' : 'denge';
  const vurgu = buyuk ? color.accent : color.text;
  const nokta = buyuk ? 20 : 14;
  const x = v * (w - nokta) + nokta / 2; // işaretin merkezi
  const orta = w / 2;
  return (
    <View style={styles.wrap}>
      <View style={styles.labels}>
        <AppText style={[styles.label, { color: yon === 'sag' ? color.muted : vurgu }]}>{sol}</AppText>
        <AppText style={[styles.label, { color: yon === 'sol' ? color.muted : vurgu }]}>{sag}</AppText>
      </View>
      <View
        style={{ height: buyuk ? 20 : 14 }}
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        accessible
        accessibilityLabel={`${sol} ile ${sag} arasında, ${Math.round(v * 100)} yüzde ${sag} tarafında`}
      >
        {w > 0 ? (
          <>
            <View style={[styles.track, buyuk && styles.trackBig]} />
            {buyuk ? <View style={[styles.bar, { left: Math.min(x, orta), width: Math.abs(orta - x) }]} /> : null}
            <View style={[buyuk ? styles.tickBig : styles.tick, { left: orta - 1 }]} />
            <View style={[styles.dot, { width: nokta, height: nokta, borderRadius: nokta / 2, left: x - nokta / 2 }]} />
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8, alignSelf: 'stretch' },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontFamily: font.bold, fontSize: 13, lineHeight: 17 },
  track: { position: 'absolute', left: 0, right: 0, top: 6, height: 2, backgroundColor: color.line },
  trackBig: { top: 8, height: 4, borderRadius: 2 },
  bar: { position: 'absolute', top: 8, height: 4, backgroundColor: color.accent2 },
  tick: { position: 'absolute', top: 2, width: 2, height: 10, backgroundColor: color.line },
  tickBig: { position: 'absolute', top: 3, width: 2, height: 14, backgroundColor: color.muted },
  dot: { position: 'absolute', top: 0, backgroundColor: color.accent },
});
