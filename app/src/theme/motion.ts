/**
 * Zodia hareket dili (Mor Sis). Tüm animasyonlar buradaki yaylardan beslenir.
 * Yaylar Reanimated ile telefonun arayüz iş parçacığında çalışır; JS meşgulken bile takılmaz.
 * "Hareketi azalt" açıksa Reanimated yayları kendiliğinden atlar (ReduceMotion.System).
 */
import { ReduceMotion, type WithSpringConfig } from 'react-native-reanimated';

const yayOlustur = (stiffness: number, damping: number, mass = 1): WithSpringConfig => ({
  stiffness, damping, mass, overshootClamping: false, reduceMotion: ReduceMotion.System,
});

export const yay = {
  /** Alttan panel açılırken: hafif yaylanarak oturur. */
  panelAc: yayOlustur(230, 24),
  /** Alttan panel kapanırken: sıkı ve hızlı, bekletmez. */
  panelKapa: yayOlustur(300, 32),
  /** Açılır kart ve keşif satırı açılırken. */
  kartAc: yayOlustur(210, 23),
  /** Açılır kart kapanırken. */
  kartKapa: yayOlustur(260, 30),
  /** Ok simgesinin dönüşü. */
  ok: yayOlustur(260, 22),
  /** Basınca içe göçme. */
  bas: yayOlustur(500, 30),
  /** Bırakınca hafif sekmeyle geri dönme. */
  birak: yayOlustur(320, 16),
  /** Alt menüde sarı pill'in kayması. */
  pill: yayOlustur(320, 26),
} as const;

/** Sabit süreli küçük geçişler (milisaniye). */
export const sure = { kisa: 180, orta: 280, uzun: 380 } as const;

/** Panel açılırken içindeki öğelerin süzülmesi. */
export const panelIcerik = { gecikme: 90, aralik: 40, sure: 420, mesafe: 14 } as const;

/** Panel açıkken arka sahnenin geri çekilmesi. */
export const arkaSahne = { kucul: 0.06, asagi: 14, kose: 28, solukluk: 0.15, karartma: 0.62 } as const;

/** Basınca küçülme oranı. */
export const basOlcek = 0.97;
