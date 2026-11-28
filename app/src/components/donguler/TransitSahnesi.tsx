// Zodia — Döngü detay ekranının üst illüstrasyonu.
// Gerekli tek paket: react-native-svg  (kurulum: npx expo install react-native-svg)
import React, { useMemo } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { sahneSvg, Gezegen, Nokta, Grup, Faz } from './sahneSvg';

type Props = { gezegen: Gezegen; nokta: Nokta; grup: Grup; faz: Faz; uid?: string };

export default function TransitSahnesi({ gezegen, nokta, grup, faz, uid = 's' }: Props) {
  const { width } = useWindowDimensions();
  const xml = useMemo(() => sahneSvg(gezegen, nokta, grup, faz, uid), [gezegen, nokta, grup, faz, uid]);
  const height = Math.round((width * 400) / 390);
  return (
    <View style={{ width, height, backgroundColor: '#150A2B' }}>
      <SvgXml xml={xml} width={width} height={height} />
    </View>
  );
}
