// Zodia · Kişilik ekranı hesapları. İçerik: content/kisilik-ek.tr.json (bu paketteki) + content/kisilik.tr.json.
import ek from '../../../content/kisilik-ek.tr.json';

export type Element = 'ates' | 'toprak' | 'hava' | 'su';
export type Nitelik = 'oncu' | 'sabit' | 'degisken';
const EL: Record<string, Element> = { 'Koç': 'ates', 'Aslan': 'ates', 'Yay': 'ates', 'Boğa': 'toprak', 'Başak': 'toprak', 'Oğlak': 'toprak', 'İkizler': 'hava', 'Terazi': 'hava', 'Kova': 'hava', 'Yengeç': 'su', 'Akrep': 'su', 'Balık': 'su' };
const NI: Record<string, Nitelik> = { 'Koç': 'oncu', 'Yengeç': 'oncu', 'Terazi': 'oncu', 'Oğlak': 'oncu', 'Boğa': 'sabit', 'Aslan': 'sabit', 'Akrep': 'sabit', 'Kova': 'sabit', 'İkizler': 'degisken', 'Başak': 'degisken', 'Yay': 'degisken', 'Balık': 'degisken' };
const ANAHTAR: Record<string, string> = { 'Koç': 'koc', 'Boğa': 'boga', 'İkizler': 'ikizler', 'Yengeç': 'yengec', 'Aslan': 'aslan', 'Başak': 'basak', 'Terazi': 'terazi', 'Akrep': 'akrep', 'Yay': 'yay', 'Oğlak': 'oglak', 'Kova': 'kova', 'Balık': 'balik' };
export const burcAnahtar = (b: string) => ANAHTAR[b];
const BURCLAR = ['Koç', 'Boğa', 'İkizler', 'Yengeç', 'Aslan', 'Başak', 'Terazi', 'Akrep', 'Yay', 'Oğlak', 'Kova', 'Balık'];
export const burcOfLon = (lon: number) => BURCLAR[Math.floor((((lon % 360) + 360) % 360) / 30)];

type Taraf = 'sol' | 'sag' | 'denge';
const taraf = (v: number): Taraf => (v < 0.45 ? 'sol' : v > 0.55 ? 'sag' : 'denge');

/** burclar: Güneş…Plüton (10) + doğum saati varsa Yükselen. */
export function mizac(burclar: string[]) {
  const e = { ates: 0, toprak: 0, hava: 0, su: 0 }, n = { oncu: 0, sabit: 0, degisken: 0 };
  for (const b of burclar) { if (EL[b]) e[EL[b]]++; if (NI[b]) n[NI[b]]++; }
  const top = burclar.length || 1;
  const enerji = (e.ates + e.hava) / top;            // 0 içe dönük … 1 dışa dönük
  const karar = (e.hava + e.toprak) / top;           // 0 sezgi … 1 mantık
  const tempo = (n.sabit + 0.5 * n.degisken) / top;  // 0 hızlı başlar … 1 sabırla sürdürür
  const O = (ek as any).mizac.olcekler;
  const te = taraf(enerji), tk = taraf(karar), tt = taraf(tempo);
  return {
    baslik: `${O.enerji.ozet[te]}, ${O.karar.ozet[tk]}`,
    olcekler: [
      { id: 'enerji', baslik: 'Enerjin', sol: O.enerji.sol, sag: O.enerji.sag, deger: enerji, metin: O.enerji.metin[te] },
      { id: 'karar', baslik: 'Karar verirken', sol: O.karar.sol, sag: O.karar.sag, deger: karar, metin: O.karar.metin[tk] },
      { id: 'tempo', baslik: 'Temponun', sol: O.tempo.sol, sag: O.tempo.sag, deger: tempo, metin: O.tempo.metin[tt] },
    ],
  };
}

/** Işık ve gölge etiketleri. lib = kisilik.tr.json.metinler; yer = { gunes:'Balık', ay:'Koç', ... } */
export function isikGolge(lib: Record<string, any>, yer: Record<string, string | undefined>) {
  const al = (gez: string[], alan: 'gucluYanlar' | 'golgeTaraf') => {
    const out: string[] = [];
    for (const g of gez) {
      const b = yer[g]; if (!b) continue;
      const t = lib[`${g}.${burcAnahtar(b)}`]; if (!t) continue;
      const aday = (t[alan] as string[]).find((x) => !out.includes(x));
      if (aday) out.push(aday);
    }
    return out;
  };
  const isikSira = yer.yukselen ? ['gunes', 'ay', 'yukselen', 'merkur', 'venus', 'mars'] : ['gunes', 'ay', 'jupiter', 'merkur', 'venus', 'mars'];
  return { isik: al(isikSira, 'gucluYanlar'), golge: al(['gunes', 'ay', 'mars'], 'golgeTaraf') };
}

/** Hayatın alanları. mcLon / ev11Lon doğum saati yoksa undefined. */
export function alanlar(o: { venus: string; gunes: string; ay: string; mcLon?: number; ev11Lon?: number }) {
  const A = (ek as any).alanlar;
  const mc = o.mcLon != null ? burcOfLon(o.mcLon) : undefined;
  const e11 = o.ev11Lon != null ? burcOfLon(o.ev11Lon) : undefined;
  const sec = [
    { id: 'ask', burc: o.venus, kaynak: `Venüs ${o.venus}` },
    { id: 'is', burc: mc ?? o.gunes, kaynak: mc ? `MC ${mc}` : `Güneş ${o.gunes}` },
    { id: 'dostluk', burc: e11 ?? o.ay, kaynak: e11 ? `11. ev ${e11}` : `Ay ${o.ay}` },
  ];
  return sec.map((s) => ({ ...s, ad: A[s.id].ad, ...A[s.id].burclar[burcAnahtar(s.burc)] as { kisa: string; metin: string; ipucu: string } }));
}
