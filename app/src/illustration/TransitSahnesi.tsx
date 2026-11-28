import { useId, useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { sceneXml, TUVAL, type Faz, type Gezegen, type Grup, type Nokta } from './scene';

/**
 * Döngü detay ekranının üst sahnesi ("ruh hâli peyzajı").
 * Tuval 390×400; ekran genişliğine orantılı ölçeklenir. Alt kenardaki ön tepe ekran zemini
 * rengindedir (#150A2B), böylece sahne alttan zemine karışır.
 */
type Props = { gezegen: Gezegen; nokta: Nokta; grup: Grup; faz: Faz; width?: number };

export function TransitSahnesi({ gezegen, nokta, grup, faz, width }: Props) {
  const screen = useWindowDimensions().width;
  const w = width ?? screen;
  const suffix = useId().replace(/[^a-zA-Z0-9]/g, '');
  const xml = useMemo(() => sceneXml(gezegen, nokta, grup, faz, suffix), [gezegen, nokta, grup, faz, suffix]);
  return <SvgXml xml={xml} width={w} height={(w * TUVAL.yukseklik) / TUVAL.genislik} aria-hidden />;
}
