import React from 'react';
import { SvgXml } from 'react-native-svg';
import { Burc, burcIkonSvg, burcRozetSvg } from './burcSvg';
import { color as colors } from '../../theme'; // Mor Sis renkleri (tema dosyası: src/theme)

/** A · çizgi ikon. Varsayılan renk color/text. */
export function BurcIkon({ burc, size = 24, renk = colors.text }: { burc: Burc; size?: number; renk?: string }) {
  return <SvgXml xml={burcIkonSvg(burc, renk, size)} width={size} height={size} />;
}

/** C · Ay ısırığı rozeti. Sadece vurgu anlarında (Güneş burcu kartı, paylaşım, burç seçimi). */
export function BurcRozet({ burc, size = 64 }: { burc: Burc; size?: number }) {
  return <SvgXml xml={burcRozetSvg(burc, size)} width={size} height={size} />;
}
