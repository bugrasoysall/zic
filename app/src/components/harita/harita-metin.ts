// Zodia · Harita ekranı metin yardımcıları.

export type Element = 'su' | 'ates' | 'toprak' | 'hava';
export const ELEMENT_BURC: Record<string, Element> = {
  'Koç': 'ates', 'Aslan': 'ates', 'Yay': 'ates',
  'Boğa': 'toprak', 'Başak': 'toprak', 'Oğlak': 'toprak',
  'İkizler': 'hava', 'Terazi': 'hava', 'Kova': 'hava',
  'Yengeç': 'su', 'Akrep': 'su', 'Balık': 'su',
};
/** Dengen çubuğu renkleri (bu çubuğa özel; Mor Sis dışı turkuaz ve turuncu burada kullanılır). */
export const ELEMENT_RENK: Record<Element, string> = { su: '#3FD9C8', ates: '#FF8A3D', toprak: '#E6FF2B', hava: '#9D6BFF' };
export const ELEMENT_AD: Record<Element, string> = { su: 'Su', ates: 'Ateş', toprak: 'Toprak', hava: 'Hava' };
const YON: Record<Element, string> = {
  su: 'Duyguyla ve sezgiyle yön buluyorsun',
  ates: 'Hareketle ve cesaretle yön buluyorsun',
  toprak: 'Somut adımlarla ve sabırla yön buluyorsun',
  hava: 'Fikirlerle ve konuşarak yön buluyorsun',
};
const BURCLARI: Record<Element, string> = { su: 'su', ates: 'ateş', toprak: 'toprak', hava: 'hava' };

/** Güneş'ten Plüton'a 10 gezegenin burçlarından element dağılımı ve Dengen kartı metni. */
export function denge(burclar: string[]) {
  const say: Record<Element, number> = { su: 0, ates: 0, toprak: 0, hava: 0 };
  for (const b of burclar) { const e = ELEMENT_BURC[b]; if (e) say[e]++; }
  const sira = (Object.keys(say) as Element[]).sort((a, b) => say[b] - say[a]);
  const [ilk, ikinci] = sira;
  if (say[ilk] - say[ikinci] <= 0) {
    return { say, sira, baslik: 'Dengeli bir harita', metin: 'Elementlerin birbirine yakın dağılmış; tek bir yöne yaslanmıyorsun.' };
  }
  return {
    say, sira,
    baslik: `${ELEMENT_AD[ilk]} ağırlıklı bir harita`,
    metin: `${YON[ilk]}; on gezegenin ${say[ilk]} tanesi ${BURCLARI[ilk]} burçlarında.`,
  };
}
