import { StyleSheet } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { centikSvg } from './donguler/dongu-svg';

/**
 * Figma KartCentik (27:172): detay sayfası açan kartların sağ alt köşesi.
 * Kartın köşeleri 28 28 0 28 olmalı (cardCorners). Sarı kartta sarı ok (aktif), mor kartta mor ok.
 */
export function KartCentik({ sari = false }: { sari?: boolean }) {
  return <SvgXml xml={centikSvg(sari)} width={41} height={41} style={styles.notch} />;
}

export const cardCorners = { borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 0, overflow: 'hidden' } as const;

const styles = StyleSheet.create({ notch: { position: 'absolute', right: 0, bottom: 0 } });
