/**
 * Döngü detay sahnesi: katmanları BENİOKU'daki sırayla tek bir SVG'de birleştirir.
 * Kaynak kurallar: assets/illustrasyon/expo (yerlesim.ts doğrudan oradan kullanılır).
 *
 * Sıra: 1 faz arka planı, 2 gezegen, 3 manzara (arka), 4 tepe-arka, 5 manzara (orta), 6 tepe-on, 7 manzara (on)
 */
import {
  FAZ_ARKAPLAN,
  MANZARA as MANZARA_KURALI,
  TUVAL,
  yerlesim,
  type Faz,
  type Gezegen,
  type Grup,
  type Nokta,
} from '../../../assets/illustrasyon/expo/yerlesim';
import { FAZ, GEZEGEN, MANZARA, ZEMIN } from './layers';

export { TUVAL };
export type { Faz, Gezegen, Grup, Nokta };

/**
 * Bir katmandaki tüm id="…" kimliklerini ve onlara yapılan url(#…) / href="#…" başvurularını
 * ekle benzersiz yapar. Aynı ekranda birden fazla sahne/gezegen olduğunda clipPath'ler çakışmasın.
 */
export function uniqueIds(xml: string, suffix: string): string {
  const ids = [...xml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  let out = xml;
  for (const id of new Set(ids)) {
    const esc = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    out = out
      .replace(new RegExp(`\\bid="${esc}"`, 'g'), `id="${id}-${suffix}"`)
      .replace(new RegExp(`url\\(#${esc}\\)`, 'g'), `url(#${id}-${suffix})`)
      .replace(new RegExp(`href="#${esc}"`, 'g'), `href="#${id}-${suffix}"`);
  }
  return out;
}

/** Sahnenin tam SVG metni (390×400 tuval). suffix: bu sahneye özel kimlik eki. */
export function sceneXml(g: Gezegen, n: Nokta, grup: Grup, faz: Faz, suffix: string): string {
  const { x, y, yaricap } = yerlesim(g, n, grup);
  const k = MANZARA_KURALI[n].katman;
  const layer = (name: string, xml: string) => uniqueIds(xml, `${suffix}-${name}`);
  const manzara = layer('manzara', MANZARA[n]);
  const parts = [
    layer('faz', FAZ[FAZ_ARKAPLAN[faz]]),
    `<g transform="translate(${x} ${y}) scale(${yaricap / 100})">${layer('gezegen', GEZEGEN[g])}</g>`,
    k === 'arka' ? manzara : '',
    layer('tepe-arka', ZEMIN['tepe-arka']),
    k === 'orta' ? manzara : '',
    layer('tepe-on', ZEMIN['tepe-on']),
    k === 'on' ? manzara : '',
  ];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${TUVAL.genislik} ${TUVAL.yukseklik}">${parts.join('')}</svg>`;
}
