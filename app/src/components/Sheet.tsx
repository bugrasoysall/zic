import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  Easing, useAnimatedReaction, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';
import { color, font, radius, space } from '../theme';
import { arkaSahne, panelIcerik, yay } from '../theme/motion';
import { usePanelAcikligi } from './ArkaSahne';
import { AppText } from './AppText';
import { Button } from './Button';

/**
 * Alttan açılan seçim paneli (tarih, saat, şehir). Mor Sis: surface zemin, üst köşeler 28.
 * Hareket: yay fiziğiyle açılır, içerik kısa aralıklarla süzülür, arkadaki sayfa geri çekilir.
 * Tutamaçtan ya da panelin boş bir yerinden aşağı sürüklenip bırakılabilir; hızlı fırlatınca kapanır.
 */
type Props = {
  visible: boolean;
  /** Yoksa başlık çizilmez (ör. kişi menüsünde başlık yerine kişi satırı). */
  title?: string;
  /** Başlığın altında küçük açıklama (Kişi ekle paneli). */
  subtitle?: string;
  onClose: () => void;
  onDone?: () => void;
  doneLabel?: string;
  children: ReactNode;
  /** iOS'ta klavye açılınca panel yukarı kalksın (arama alanı olan paneller). */
  avoidKeyboard?: boolean;
};

const KAPANMA_HIZI = 600; // nokta/saniye
const KAPANMA_ORANI = 0.45; // panel yüksekliğinin bu kadarı aşağı inmişse kapanır

export function Sheet({ visible, title, subtitle, onClose, onDone, doneLabel = 'Tamam', children, avoidKeyboard }: Props) {
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const [acilisSayaci, setAcilisSayaci] = useState(0);
  const h = useSharedValue(0); // panel yüksekliği
  const y = useSharedValue(2000); // panelin aşağı kayma miktarı (0 = tam açık)
  const baslangic = useSharedValue(0);
  const acikligi = usePanelAcikligi();
  const acilacak = useRef(false);

  useEffect(() => {
    if (visible) {
      // Modal açılmadan önce odaktaki yazı alanını bırak: iOS panel kapanınca odağı ona geri verip klavyeyi açıyordu
      Keyboard.dismiss();
      TextInput.State?.currentlyFocusedInput?.()?.blur?.();
      // Panel kapanış yayı bitene kadar ekranda kalır; açılışta hemen yerleşmesi gerekiyor
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setMounted(true);
      acilacak.current = true;
      setAcilisSayaci((n) => n + 1);
      if (h.value > 0) { y.set(h.value); y.set(withSpring(0, yay.panelAc)); acilacak.current = false; }
    } else if (mounted) {
      y.set(withSpring(h.value || 600, yay.panelKapa, (bitti) => { if (bitti) scheduleOnRN(setMounted, false); }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // Arka sahneye açıklığı bildir
  useAnimatedReaction(
    () => (h.value > 0 ? 1 - y.value / h.value : 0),
    (p) => { if (acikligi) acikligi.set(Math.min(1, Math.max(0, p))); },
  );
  useEffect(() => () => { if (acikligi) acikligi.set(0); }, [acikligi]);

  const kapat = () => onClose();
  const surukle = Gesture.Pan()
    .onBegin(() => { baslangic.set(y.value); })
    .onUpdate((e) => {
      const n = baslangic.value + e.translationY;
      // Yukarı çekince lastik gibi direnir
      y.set(n < 0 ? -Math.sqrt(-n) * 3 : n);
    })
    .onEnd((e) => {
      if (e.velocityY > KAPANMA_HIZI || y.value > h.value * KAPANMA_ORANI) {
        y.set(withSpring(h.value, { ...yay.panelKapa, velocity: e.velocityY }));
        scheduleOnRN(kapat);
      } else {
        y.set(withSpring(0, { ...yay.panelAc, velocity: e.velocityY }));
      }
    });

  const panelSt = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const karartmaSt = useAnimatedStyle(() => {
    const p = h.value > 0 ? Math.min(1, Math.max(0, 1 - y.value / h.value)) : 0;
    return { opacity: p * arkaSahne.karartma };
  });

  if (!mounted) return null;
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <GestureHandlerRootView style={styles.root}>
        <KeyboardAvoidingView style={styles.root} behavior={avoidKeyboard && Platform.OS === 'ios' ? 'padding' : undefined} enabled={!!avoidKeyboard}>
          <Animated.View style={[styles.backdrop, karartmaSt]}>
            <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Kapat" />
          </Animated.View>
          <GestureDetector gesture={surukle}>
            <Animated.View
              style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.xxxl) }, panelSt]}
              onLayout={(e) => {
                const yeni = e.nativeEvent.layout.height;
                if (acilacak.current) { h.set(yeni); y.set(yeni); y.set(withSpring(0, yay.panelAc)); acilacak.current = false; }
                else h.set(yeni);
              }}
            >
              <View style={styles.handle} />
              {title ? (
                <View style={styles.baslik}>
                  <AppText variant="Heading/S" accessibilityRole="header" style={subtitle ? styles.buyukBaslik : undefined}>
                    {title}
                  </AppText>
                  {subtitle ? <AppText style={styles.altBaslik}>{subtitle}</AppText> : null}
                </View>
              ) : null}
              {Children.toArray(children).map((c, i) => (
                <Suzulen key={`${acilisSayaci}-${i}`} sira={i}>{c}</Suzulen>
              ))}
              {onDone ? (
                <Suzulen key={`${acilisSayaci}-btn`} sira={Children.count(children)}>
                  <Button label={doneLabel} onPress={onDone} />
                </Suzulen>
              ) : null}
            </Animated.View>
          </GestureDetector>
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

/** Panel açılışında içeriğin kısa aralıklarla aşağıdan süzülmesi. Yalnız açılış anında çalışır. */
function Suzulen({ sira, children }: { sira: number; children: ReactNode }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(panelIcerik.gecikme + sira * panelIcerik.aralik, withTiming(1, { duration: panelIcerik.sure, easing: Easing.bezier(0.22, 1, 0.36, 1) })));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const st = useAnimatedStyle(() => ({ opacity: p.value, transform: [{ translateY: (1 - p.value) * panelIcerik.mesafe }] }));
  return <Animated.View style={st}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: color.bg, opacity: 0 },
  sheet: {
    backgroundColor: color.surface,
    borderTopLeftRadius: radius.card,
    borderTopRightRadius: radius.card,
    paddingHorizontal: space.screenX,
    paddingTop: space.m,
    gap: space.l,
    maxHeight: '85%',
  },
  baslik: { gap: 4 },
  // Figma 10 · Kişi ekle paneli: 22 px başlık ve 14 px açıklama
  buyukBaslik: { fontFamily: font.extraboldItalic, fontSize: 22, lineHeight: 24 },
  altBaslik: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: color.muted },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: color.line },
});
