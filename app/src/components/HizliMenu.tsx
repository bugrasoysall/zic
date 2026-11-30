import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { SvgXml } from 'react-native-svg';
import { color, font } from '../theme';
import { yay } from '../theme/motion';
import { AppText } from './AppText';
import { Basilir } from './Basilir';

/**
 * Harita'nın sağ üstündeki hızlı menü (Figma: "Üst bar · kapalı", "açılırken", "açık").
 * Kapalı: tek çizgili üç nokta butonu (yeni bildirim varsa köşede sarı nokta).
 * Açık: üç nokta çarpıya döner; altında aynı boyda sarı dolgulu, mor ikonlu butonlar yayla aşağı dizilir.
 * Dışarı ya da çarpıya dokununca ters sırayla toplanır. Bir butona basılı tutunca solunda adı görünür.
 */
export type HizliMenuOgesi = { anahtar: string; ad: string; ikon: string; onPress: () => void; rozet?: number };

const BOY = 44;
const ARA = 10;
// Çizgi ve dolgu renklerini değiştirir; "none" olanlar (boş dolgu, çizgisiz nokta) olduğu gibi kalır
const svgRenk = (svg: string, renk: string) =>
  svg.replace(/stroke="(?!none")[^"]*"/g, `stroke="${renk}"`).replace(/fill="(?!none")[^"]*"/g, `fill="${renk}"`);

const NOKTALAR = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="5" cy="11" r="1.3" stroke="#000" stroke-width="1.6"/><circle cx="11" cy="11" r="1.3" stroke="#000" stroke-width="1.6"/><circle cx="17" cy="11" r="1.3" stroke="#000" stroke-width="1.6"/></svg>';
const CARPI = '<svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M6 6l10 10M16 6L6 16" stroke="#000" stroke-width="1.6" stroke-linecap="round"/></svg>';

export function HizliMenu({ ogeler, yeniBildirim }: { ogeler: HizliMenuOgesi[]; yeniBildirim?: boolean }) {
  const [acik, setAcik] = useState(false);
  const [modal, setModal] = useState(false);
  const [yer, setYer] = useState({ x: 0, y: 0 });
  const [etiket, setEtiket] = useState<string | null>(null);
  const ana = useRef<ComponentRef<typeof View>>(null);

  const ac = () => {
    ana.current?.measureInWindow((x, y) => {
      setYer({ x, y });
      setModal(true);
      setAcik(true);
    });
  };
  const kapat = (sonra?: () => void) => {
    setAcik(false);
    setEtiket(null);
    // Toplanma bitince pencereyi kapat; varsa seçilen işi sonra yap
    setTimeout(() => { setModal(false); sonra?.(); }, 260);
  };

  return (
    <>
      <View ref={ana} collapsable={false} style={{ opacity: modal ? 0 : 1 }}>
        <AnaButon ikon={NOKTALAR} onPress={ac} etiketAd="Menüyü aç" acik={acik} nokta={yeniBildirim} />
      </View>
      <Modal visible={modal} transparent animationType="none" statusBarTranslucent onRequestClose={() => kapat()}>
        <Pressable style={StyleSheet.absoluteFill} onPress={() => kapat()} accessibilityLabel="Menüyü kapat" />
        <View pointerEvents="box-none" style={[styles.kolon, { left: yer.x, top: yer.y }]}>
          <AnaButon ikon={CARPI} onPress={() => kapat()} etiketAd="Menüyü kapat" acik={acik} />
          {ogeler.map((o, i) => (
            <Oge
              key={o.anahtar}
              o={o}
              sira={i}
              adet={ogeler.length}
              acik={acik}
              etiketAcik={etiket === o.anahtar}
              onEtiket={(v) => setEtiket(v ? o.anahtar : null)}
              onSec={() => kapat(o.onPress)}
            />
          ))}
        </View>
      </Modal>
    </>
  );
}

/** Çizgili (sarı halkalı) ana buton: kapalıyken üç nokta, açıkken çarpı. */
function AnaButon({ ikon, onPress, etiketAd, acik, nokta }: { ikon: string; onPress: () => void; etiketAd: string; acik: boolean; nokta?: boolean }) {
  return (
    <Basilir accessibilityRole="button" accessibilityLabel={etiketAd} accessibilityState={{ expanded: acik }} onPress={onPress} style={styles.cizgili}>
      <SvgXml xml={svgRenk(ikon, color.accent)} width={22} height={22} />
      {nokta ? <View style={styles.nokta} /> : null}
    </Basilir>
  );
}

function Oge({ o, sira, adet, acik, etiketAcik, onEtiket, onSec }: {
  o: HizliMenuOgesi; sira: number; adet: number; acik: boolean;
  etiketAcik: boolean; onEtiket: (v: boolean) => void; onSec: () => void;
}) {
  // Her buton kendi gecikmesiyle: açılırken yukarıdan aşağı, kapanırken aşağıdan yukarı
  const q = useSharedValue(0);
  useEffect(() => {
    const gecikme = acik ? sira * 40 : (adet - 1 - sira) * 30;
    q.set(withDelay(gecikme, withSpring(acik ? 1 : 0, acik ? yay.panelAc : yay.panelKapa)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [acik]);
  const st = useAnimatedStyle(() => {
    const v = q.value;
    return {
      opacity: Math.min(1, Math.max(0, v)),
      transform: [{ translateY: v * (BOY + ARA) * (sira + 1) }, { scale: 0.6 + 0.4 * v }],
    };
  });
  return (
    <Animated.View style={[styles.oge, st]}>
      {etiketAcik ? (
        <View style={styles.etiket} pointerEvents="none">
          <AppText style={styles.etiketMetin}>{o.ad}</AppText>
        </View>
      ) : null}
      <Basilir
        accessibilityRole="button"
        accessibilityLabel={o.rozet ? `${o.ad}, ${o.rozet} yeni` : o.ad}
        onPress={onSec}
        onLongPress={() => onEtiket(true)}
        onPressOut={() => onEtiket(false)}
        delayLongPress={300}
        style={styles.dolu}
      >
        <SvgXml xml={svgRenk(o.ikon, color.bg)} width={22} height={22} />
        {o.rozet ? (
          <View style={styles.rozet}>
            <AppText style={styles.rozetMetin}>{o.rozet > 9 ? '9+' : o.rozet}</AppText>
          </View>
        ) : null}
      </Basilir>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  kolon: { position: 'absolute', width: BOY },
  cizgili: { width: BOY, height: BOY, borderRadius: BOY / 2, backgroundColor: color.surface, borderWidth: 1.5, borderColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  dolu: { width: BOY, height: BOY, borderRadius: BOY / 2, backgroundColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  oge: { position: 'absolute', top: 0, left: 0, width: BOY, height: BOY },
  nokta: { position: 'absolute', top: -1, right: -1, width: 12, height: 12, borderRadius: 6, backgroundColor: color.accent, borderWidth: 2, borderColor: color.bg },
  rozet: { position: 'absolute', top: -4, right: -6, minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, backgroundColor: color.bg, borderWidth: 2, borderColor: color.accent, alignItems: 'center', justifyContent: 'center' },
  rozetMetin: { fontFamily: font.blackItalic, fontSize: 11, lineHeight: 13, color: color.accent },
  etiket: { position: 'absolute', right: BOY + 10, top: 8, height: 28, paddingHorizontal: 12, borderRadius: 14, backgroundColor: color.surface, justifyContent: 'center' },
  etiketMetin: { fontFamily: font.bold, fontSize: 13, lineHeight: 16, color: color.text },
});
