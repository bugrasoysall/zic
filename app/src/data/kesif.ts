/**
 * Keşif bulucu: "Senin haritanda fark ettiklerimiz" bloğunun verisi (Figma: KesifBalon 46:360, KesifSatiri 46:364).
 *
 * Haritayı her kullanıcıda olmayan ayrıntılar için tarar, her bulguya bir "nadirlik" puanı (0–100) verir.
 * Ekran en nadir bulguyu sarı balonda, sonraki ikisini satır olarak gösterir.
 * Balon yalnızca puan 60 ve üstündeyse çıkar; yoksa sadece satırlar görünür (sahte keşif yok).
 * Hiç bulgu yoksa blok hiç gösterilmez.
 */
import Engine, { type Body, type BodyKey, type Chart, type TransitPeriod } from '../engine';
import {
  ACI_DA, ACI_ANLAM, AD, DE, AD_IN, AD_YLA, AY_FAZI, BURC_DA, cap, DONGU_SURE, DONUS, ELEMENT_BOS, EV_TEMA, EV_YIGIN, EVINDE,
  GERI, ISLEV, liste, NATAL_NOKTA_A, NATAL_NOKTA_IN, ONUN_AD, ONUN_ISLEV, SAYI, SAYI_BUYUK, SINASTRI_ACI, SINASTRI_EV, TEPEDE, UCLU, YUZDE,
} from './kesif-metin';

export type KesifTur =
  | 'evYigini' | 'burcYigini' | 'tamAci' | 'ayFazi' | 'yukselen' | 'tepe' | 'geri' | 'ucluBurc' | 'elementBos'
  | 'kendiBurcunda' | 'ayniBurc' | 'evde' | 'kusak'
  | 'sinastriAyVenus' | 'sinastriAyAy' | 'sinastriAci' | 'sinastriGunes' | 'sinastriEv' | 'sinastriYukselen'
  | 'donguGecis' | 'donguDonus' | 'donguKoseEv' | 'donguCakisma';

export type Kesif = {
  id: string;
  tur: KesifTur;
  /** 0–100; balon için en az 60. */
  nadirlik: number;
  /** Balonun üstündeki küçük etiket. */
  etiket: string;
  /** Balonun büyük cümlesi. */
  bulgu: string;
  /** Balondaki ya da satır açılınca görünen açıklama. */
  anlami: string;
  /** Satır olarak gösterildiğinde başlık ve tek satır. */
  satirBaslik: string;
  satir: string;
  /** Bulgunun ilgili olduğu gezegenler (gezegen detayı ve hayat alanı filtrelemesi için). */
  ilgili: BodyKey[];
  /** Bulgunun ilgili olduğu evler. */
  evler?: number[];
  /** Gezegen detayında o gezegenin bakış açısından satır metni. */
  gezegenSatir?: Partial<Record<BodyKey, { baslik: string; satir: string }>>;
};

export type KesifBlok = { baslik: string; balon: Kesif | null; satirlar: Kesif[] };

const KISISEL: BodyKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars'];
const ON: BodyKey[] = ['sun', 'moon', 'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const KUSAK: BodyKey[] = ['uranus', 'neptune', 'pluto'];
const ELEMENT = ['Ateş', 'Toprak', 'Hava', 'Su'];
const KENDI_BURCU: Partial<Record<BodyKey, string[]>> = {
  sun: ['Aslan'], moon: ['Yengeç'], mercury: ['İkizler', 'Başak'], venus: ['Boğa', 'Terazi'],
  mars: ['Koç', 'Akrep'], jupiter: ['Yay', 'Balık'], saturn: ['Oğlak', 'Kova'],
};

const fark = (a: number, b: number) => { const d = (((a - b) % 360) + 540) % 360 - 180; return d; };
const mesafe = (a: number, b: number) => Math.abs(fark(a, b));
const elementOf = (signIndex: number) => ELEMENT[signIndex % 4];
const govdeler = (c: Chart) => ON.map((k) => [k, c.bodies[k]] as [BodyKey, Body]);

// ─────────────────────────── Doğum haritası ───────────────────────────

export function natalKesifler(c: Chart): Kesif[] {
  const out: Kesif[] = [];
  const zaman = c.timeKnown !== false;

  // 1. Bir evde gezegen yığını (en az üç gezegen, en az ikisi kişisel)
  if (zaman) {
    const evler = new Map<number, BodyKey[]>();
    for (const [k, b] of govdeler(c)) evler.set(b.house, [...(evler.get(b.house) ?? []), k]);
    for (const [ev, ks] of evler) {
      if (ks.length < 3 || ks.filter((k) => KISISEL.includes(k)).length < 2) continue;
      const n = ks.length;
      const adlar = ks.map((k) => AD[k]);
      const gezegenSatir: Kesif['gezegenSatir'] = {};
      for (const k of ks) {
        const digerleri = ks.filter((x) => x !== k).map((x) => AD[x]);
        gezegenSatir[k] = { baslik: `${ev}. evdeki ${SAYI[n] ?? n} gezegenden biri`, satir: `${liste(digerleri)} ${DE[ks.filter((x) => x !== k).slice(-1)[0]]} aynı evde.` };
      }
      out.push({
        id: `ev-${ev}`, tur: 'evYigini', nadirlik: n >= 5 ? 93 : n === 4 ? 82 : 62,
        etiket: 'Haritanın imzası',
        bulgu: `${SAYI_BUYUK[n] ?? n} gezegenin ${ev}. evde toplanmış`,
        anlami: `${liste(adlar)} aynı evde. ${EV_YIGIN[ev]}`,
        satirBaslik: `${ev}. evde ${SAYI[n] ?? n} gezegen`, satir: `${liste(adlar)} aynı evde.`,
        ilgili: ks, evler: [ev], gezegenSatir,
      });
    }
  }

  // 2. Bir burçta gezegen yığını
  const burclar = new Map<string, BodyKey[]>();
  for (const [k, b] of govdeler(c)) burclar.set(b.sign, [...(burclar.get(b.sign) ?? []), k]);
  for (const [burc, ks] of burclar) {
    if (ks.length < 3 || ks.filter((k) => KISISEL.includes(k)).length < 2) continue;
    const n = ks.length;
    const adlar = ks.map((k) => AD[k]);
    out.push({
      id: `burc-${burc}`, tur: 'burcYigini', nadirlik: n >= 4 ? 78 : 55,
      etiket: 'Haritanın imzası',
      bulgu: `${SAYI_BUYUK[n] ?? n} gezegenin ${BURC_DA[burc]}`,
      anlami: `${liste(adlar)} ${BURC_DA[burc]}. ${burc} burcunun temaları hayatında ortalamanın çok üstünde yer kaplıyor.`,
      satirBaslik: `${SAYI_BUYUK[n] ?? n} gezegenin ${BURC_DA[burc]}`, satir: `${liste(adlar)} aynı burçta.`,
      ilgili: ks,
    });
  }

  // 3. Çok sıkı açılar (kavuşum 1°, diğerleri 0,5° içinde). Kuşak gezegenleri kendi aralarında sayılmaz.
  for (let i = 0; i < ON.length; i++) {
    for (let j = i + 1; j < ON.length; j++) {
      const a = ON[i], b = ON[j];
      if (KUSAK.includes(a) && KUSAK.includes(b)) continue;
      const asp = Engine.aspectBetween(c.bodies[a].lon, c.bodies[b].lon, 1);
      if (!asp || (asp.key !== 'conjunction' && asp.orb > 0.5)) continue;
      const kavusum = asp.key === 'conjunction';
      const kisiselSayi = [a, b].filter((k) => KISISEL.includes(k)).length;
      const puan = Math.round((kavusum ? 80 : 62) + (1 - asp.orb) * 10 + (kisiselSayi === 0 ? -15 : 0));
      const derece = Math.floor(c.bodies[a].degree);
      const ayni = kavusum && asp.orb < 0.5;
      const bulgu = kavusum
        ? `${AD[a]} ve ${AD[b]} ${ayni ? 'aynı derecede' : 'neredeyse aynı derecede'}`
        : `${AD[a]} ile ${AD[b]} tam ${ACI_DA[asp.key]}`;
      out.push({
        id: `aci-${a}-${b}`, tur: 'tamAci', nadirlik: puan,
        etiket: 'Nadir bir ayrıntı', bulgu,
        anlami: `${kavusum && c.bodies[a].sign === c.bodies[b].sign ? `İkisi de ${c.bodies[a].sign} ${derece}°'de. ` : ''}${ACI_ANLAM[asp.key](ISLEV[a], ISLEV[b])}`,
        satirBaslik: bulgu, satir: ACI_ANLAM[asp.key](ISLEV[a], ISLEV[b]),
        ilgili: [a, b],
        gezegenSatir: {
          [a]: { baslik: kavusum ? `${AD[b]} ile ${ayni ? 'aynı derecede' : 'neredeyse aynı derecede'}` : `${AD[b]} ile tam ${ACI_DA[asp.key]}`, satir: ACI_ANLAM[asp.key](ISLEV[a], ISLEV[b]) },
          [b]: { baslik: kavusum ? `${AD[a]} ile ${ayni ? 'aynı derecede' : 'neredeyse aynı derecede'}` : `${AD[a]} ile tam ${ACI_DA[asp.key]}`, satir: ACI_ANLAM[asp.key](ISLEV[b], ISLEV[a]) },
        },
      });
    }
  }

  // 4. Doğum anındaki Ay fazı
  {
    const aci = (((c.bodies.moon.lon - c.bodies.sun.lon) % 360) + 360) % 360;
    const i = aci < 12 || aci >= 348 ? 0 : aci < 90 ? 1 : aci >= 168 && aci < 192 ? 4 : Math.min(7, Math.floor(aci / 45));
    const f = AY_FAZI[i];
    const gun = Math.max(1, Math.round(aci / 12.19));
    const kesin = i === 0 || i === 4;
    out.push({
      id: 'ay-fazi', tur: 'ayFazi', nadirlik: kesin ? 66 : 40,
      etiket: 'Doğduğun gece', bulgu: f.bulgu,
      anlami: f.anlami.replace('{gun}', `${SAYI[gun] ?? gun} gün`),
      satirBaslik: f.bulgu, satir: f.anlami.replace('{gun}', `${SAYI[gun] ?? gun} gün`).split('. ')[0] + '.',
      ilgili: ['sun', 'moon'],
    });
  }

  // 5–6. Yükselen ve Tepe Noktası'na yakın gezegenler (doğum saati gerekir)
  if (zaman) {
    const yakin = (lon: number, orbIsik: number, orb: number) =>
      ON.filter((k) => mesafe(c.bodies[k].lon, lon) <= (k === 'sun' || k === 'moon' ? orbIsik : orb));
    const yuz = yakin(c.angles.asc.lon, 12, 8).filter((k) => c.bodies[k].house === 1 || c.bodies[k].house === 12);
    if (yuz.length) {
      yuz.sort((x, y) => mesafe(c.bodies[x].lon, c.angles.asc.lon) - mesafe(c.bodies[y].lon, c.angles.asc.lon));
      const adlar = yuz.map((k) => AD[k]);
      const ayniBurc = yuz.every((k) => c.bodies[k].sign === c.angles.asc.sign);
      out.push({
        id: 'yukselen', tur: 'yukselen', nadirlik: yuz.some((k) => KISISEL.includes(k)) ? 58 : 45,
        etiket: 'İlk izlenimin', bulgu: `${liste(adlar)} yüzünde`,
        anlami: `${yuz.length === 1 ? 'Doğduğunda' : yuz.length === 2 ? 'İkisi de' : 'Hepsi'} Yükselen'inin hemen yanında. ${YUZDE[yuz[0]]}`,
        satirBaslik: `${liste(adlar)} yüzünde`,
        satir: yuz.length === 2 && ayniBurc ? `İkisi de ${BURC_DA[c.angles.asc.sign]}, Yükselen'in hemen yanında.` : `Yükselen'in hemen yanında.`,
        ilgili: yuz, evler: [1],
      });
    }
    const tepe = yakin(c.angles.mc.lon, 8, 6);
    if (tepe.length) {
      const k = tepe[0];
      out.push({
        id: 'tepe', tur: 'tepe', nadirlik: KISISEL.includes(k) ? 60 : 48,
        etiket: 'Dünyadaki izin', bulgu: `${AD[k]} haritanın tepesinde`,
        anlami: `${AD[k]}, Tepe Noktan'a çok yakın. ${TEPEDE[k]}`,
        satirBaslik: `${AD[k]} haritanın tepesinde`, satir: TEPEDE[k],
        ilgili: [k], evler: [10],
      });
    }
  }

  // 7. Geri hareket (yalnız Merkür, Venüs, Mars; dış gezegenlerde çok yaygın)
  for (const k of ['venus', 'mars', 'mercury'] as BodyKey[]) {
    if (!c.bodies[k].retrograde) continue;
    const g = GERI[k];
    out.push({
      id: `geri-${k}`, tur: 'geri', nadirlik: k === 'venus' ? 72 : k === 'mars' ? 66 : 48,
      etiket: 'Doğduğun an', bulgu: g.bulgu, anlami: g.anlami,
      satirBaslik: g.bulgu, satir: g.anlami.split('. ')[0] + '.', ilgili: [k],
    });
  }

  // 8. Güneş, Ay ve Yükselen'in aynı burçta olması
  if (zaman) {
    const g = c.bodies.sun.sign, a = c.bodies.moon.sign, y = c.angles.asc.sign;
    const tur = g === a && a === y ? 'hepsi' : g === y ? 'gunesYukselen' : g === a ? 'gunesAy' : a === y ? 'ayYukselen' : null;
    if (tur) {
      const metin = UCLU[tur];
      const baslik = tur === 'hepsi' ? `Üçü de ${BURC_DA[g]}` : tur === 'gunesAy' ? `Güneş'in ve Ay'ın ${BURC_DA[g]}` : tur === 'gunesYukselen' ? `Güneş'in ve Yükselen'in ${BURC_DA[g]}` : `Ay'ın ve Yükselen'in ${BURC_DA[a]}`;
      out.push({
        id: `uclu-${tur}`, tur: 'ucluBurc', nadirlik: tur === 'hepsi' ? 88 : 55,
        etiket: 'Haritanın imzası', bulgu: baslik, anlami: metin,
        satirBaslik: baslik, satir: metin.split('. ')[1] ?? metin, ilgili: tur === 'gunesYukselen' ? ['sun'] : tur === 'ayYukselen' ? ['moon'] : ['sun', 'moon'],
      });
    }
  }

  // 9. Hiç gezegen olmayan element (Güneş'ten Satürn'e yedi gezegen)
  {
    const say: Record<string, number> = { Ateş: 0, Toprak: 0, Hava: 0, Su: 0 };
    for (const k of ON.slice(0, 7)) say[elementOf(c.bodies[k].signIndex)]++;
    for (const el of ELEMENT) {
      if (say[el] > 0) continue;
      const m = ELEMENT_BOS[el];
      out.push({ id: `element-${el}`, tur: 'elementBos', nadirlik: 64, etiket: 'Haritanın dengesi', bulgu: m.bulgu, anlami: m.anlami, satirBaslik: m.bulgu, satir: m.anlami.split('. ')[0] + '.', ilgili: [] });
    }
  }

  // 10. Kendi burcundaki gezegenler
  for (const k of ON.slice(0, 7)) {
    if (!KENDI_BURCU[k]?.includes(c.bodies[k].sign)) continue;
    const [bas, ...rest] = EVINDE[k].split(': ');
    out.push({ id: `kendi-${k}`, tur: 'kendiBurcunda', nadirlik: 46, etiket: 'Güçlü bir yerleşim', bulgu: bas, anlami: cap(rest.join(': ')), satirBaslik: bas, satir: cap(rest.join(': ')), ilgili: [k] });
  }

  // 11. Ay ile Venüs ya da Ay ile Mars aynı burçta (Aşkta sayfası için)
  for (const [a, b] of [['venus', 'moon'], ['venus', 'mars'], ['moon', 'mars']] as [BodyKey, BodyKey][]) {
    if (c.bodies[a].sign !== c.bodies[b].sign) continue;
    if (Engine.aspectBetween(c.bodies[a].lon, c.bodies[b].lon, 1)?.key === 'conjunction') continue; // tam açı zaten var
    const s = c.bodies[a].sign;
    const metin = a === 'venus' && b === 'moon'
      ? `İkisi de ${BURC_DA[s]}. Sevdiğinde bunu saklamazsın; hissettiğin anda yüzüne ve sözüne yansır.`
      : a === 'venus'
        ? `İkisi de ${BURC_DA[s]}. İstediğin ile sevdiğin aynı yöne bakıyor; çekim sende hızlı ve açık yaşanır.`
        : `İkisi de ${BURC_DA[s]}. Duyguların doğrudan harekete dönüşür; hissettiğin şeyin peşine hemen düşersin.`;
    out.push({
      id: `ayni-${a}-${b}`, tur: 'ayniBurc', nadirlik: 50,
      etiket: 'Aşkta seni ayıran', bulgu: `${AD_IN[a]} ${b === 'moon' ? "Ay'ınla" : "Mars'ınla"} aynı burçta`,
      anlami: metin, satirBaslik: `${AD_IN[a]} ${b === 'moon' ? "Ay'ınla" : "Mars'ınla"} aynı burçta`, satir: metin.split('. ')[1] ?? metin,
      ilgili: [a, b],
    });
  }

  // 12. Hayat alanı sayfaları için ev yerleşimleri (düşük puanlı, yalnız satır olarak)
  if (zaman) {
    for (const k of ['venus', 'mars', 'moon', 'sun', 'saturn', 'mercury', 'jupiter'] as BodyKey[]) {
      const ev = c.bodies[k].house;
      out.push({
        id: `evde-${k}`, tur: 'evde', nadirlik: [1, 4, 7, 10].includes(ev) ? 35 : 25,
        etiket: '', bulgu: `${AD_IN[k]} ${ev}. evde`, anlami: '',
        satirBaslik: `${AD_IN[k]} ${ev}. evde`, satir: EV_SATIR[k]?.[ev] ?? `Etkisi en çok ${EV_TEMA[ev - 1]} alanında hissedilir.`,
        ilgili: [k], evler: [ev],
      });
    }
  }

  // 13. Kuşak bilgisi (yalnız gezegen detayında son satır)
  for (const k of ['saturn', 'uranus', 'neptune', 'pluto'] as BodyKey[]) {
    out.push({
      id: `kusak-${k}`, tur: 'kusak', nadirlik: 15, etiket: '', bulgu: '', anlami: '',
      satirBaslik: 'Kuşağınla paylaştığın yerleşim',
      satir: k === 'saturn' ? 'Satürn bir burçta yaklaşık iki buçuk yıl kalır.' : `${AD[k]} bir burçta yıllarca kalır; asıl kişisel olan haritandaki evi.`,
      ilgili: [k],
    });
  }

  return out;
}

/** Hayat alanı satırları: alana göre en anlamlı cümleler. Bulunmayanlar ev temasından üretilir. */
const EV_SATIR: Partial<Record<BodyKey, Partial<Record<number, string>>>> = {
  venus: { 1: 'Sevgin ilk izleniminin bir parçası; insanlar onu hemen fark eder.', 5: 'Sevgini oyunla ve coşkuyla gösterirsin.', 7: 'Sevgiyi en çok bir ortaklık içinde yaşarsın.', 8: 'Yüzeysel bağlar sana yetmez; derin bir güven ararsın.', 12: 'Sevgini çoğu zaman sessizce, gösterişsiz yaşarsın.' },
  mars: { 1: 'İsteğin yüzüne yansır; ilk adımı atmakta zorlanmazsın.', 5: 'Tutkun oyunda ve yaratırken canlanır.', 7: 'İlişkilerde enerjin karşındakiyle birlikte yükselir.', 10: 'Hırsını hedeflerine yöneltirsin.', 12: 'İsteğini önce içinde yaşarsın; ilk adım bu yüzden zaman alabilir.' },
  moon: { 1: 'Duyguların yüzüne yansır; saklamak sana zor gelir.', 4: 'Ev ve aile seni en çok besleyen yer.', 7: 'Duygusal dengeyi bir başkasıyla birlikte kurarsın.', 12: 'Duygularını önce kendi içinde yaşarsın.' },
  sun: { 10: 'Kendini en çok yaptığın işte ve bıraktığın izde bulursun.', 6: 'Günlük emeğin ve iyi yapılmış işler sana kimlik verir.', 12: 'Gücünü sahnede değil, sahne arkasında toplarsın.' },
  saturn: { 10: 'Kariyerinde yavaş ama kalıcı bir yükseliş yaşarsın.', 6: 'Düzen ve disiplin işte en güçlü yanın.', 12: 'Sorumluluklarını çoğu zaman kimseye göstermeden taşırsın.' },
  mercury: { 3: 'Konuşmak ve paylaşmak arkadaşlıklarının özü.', 11: 'Fikirlerin en çok topluluk içinde parlar.', 12: 'Düşüncelerini önce kendi içinde olgunlaştırırsın.' },
  jupiter: { 11: 'Arkadaşların sana kapı açar; çevren büyüdükçe sen de büyürsün.', 8: 'Paylaştıkça ve derinleştikçe bolluk gelir.' },
};

// ─────────────────────────── Sayfalara göre seçim ───────────────────────────

export type Sayfa =
  | { tur: 'mizac' }
  | { tur: 'gezegen'; key: BodyKey }
  | { tur: 'alan'; id: 'ask' | 'is' | 'dostluk' };

const AGIRLIK: Record<Sayfa['tur'], Partial<Record<KesifTur, number>>> = {
  mizac: { evYigini: 1, burcYigini: 1, ucluBurc: 1, elementBos: 1, ayFazi: 1, yukselen: 0.95, tamAci: 0.85, geri: 0.8, tepe: 0.8, kendiBurcunda: 0.8, ayniBurc: 0.6 },
  gezegen: { tamAci: 1, evYigini: 1, burcYigini: 1, geri: 1, yukselen: 1, tepe: 1, kendiBurcunda: 1, ucluBurc: 1, ayFazi: 0.8, ayniBurc: 0.9, kusak: 1 },
  alan: { ayniBurc: 1.3, tamAci: 0.7, yukselen: 1, tepe: 1, geri: 1, evYigini: 0.6, kendiBurcunda: 1, evde: 1 },
};
const ALAN: Record<'ask' | 'is' | 'dostluk', { gezegen: BodyKey[]; evler: number[] }> = {
  ask: { gezegen: ['venus', 'mars', 'moon'], evler: [5, 7, 8] },
  is: { gezegen: ['sun', 'saturn', 'mars'], evler: [2, 6, 10] },
  dostluk: { gezegen: ['mercury', 'jupiter'], evler: [3, 11] },
};

export const BALON_ESIK = 60;

function sec(adaylar: { k: Kesif; puan: number }[], baslik: string): KesifBlok | null {
  adaylar.sort((x, y) => y.puan - x.puan);
  // Aynı gezegen grubunu iki kez anlatma (ör. 12. evdeki yığın ile Balık'taki yığın aynı gezegenlerse)
  const secilen: { k: Kesif; puan: number }[] = [];
  for (const a of adaylar) {
    const ayni = secilen.some((s) => s.k.ilgili.length > 1 && a.k.ilgili.length > 1 && a.k.ilgili.every((g) => s.k.ilgili.includes(g)) && s.k.tur !== 'tamAci' && a.k.tur !== 'tamAci');
    if (!ayni) secilen.push(a);
  }
  if (!secilen.length) return null;
  const balon = secilen[0].puan >= BALON_ESIK ? secilen[0].k : null;
  const satirlar = secilen.slice(balon ? 1 : 0, balon ? 3 : 3).map((s) => s.k);
  if (!balon && !satirlar.length) return null;
  return { baslik, balon, satirlar };
}

export function kesifBlok(c: Chart, sayfa: Sayfa, liste_ = natalKesifler(c)): KesifBlok | null {
  const w = AGIRLIK[sayfa.tur];
  let adaylar = liste_.filter((k) => w[k.tur] != null);
  if (sayfa.tur === 'gezegen') {
    adaylar = adaylar.filter((k) => k.ilgili.includes(sayfa.key));
    adaylar = adaylar.map((k) => (k.gezegenSatir?.[sayfa.key] ? { ...k, satirBaslik: k.gezegenSatir[sayfa.key]!.baslik, satir: k.gezegenSatir[sayfa.key]!.satir } : k));
  }
  if (sayfa.tur === 'alan') {
    const a = ALAN[sayfa.id];
    adaylar = adaylar.filter((k) => (k.tur === 'evde' ? a.gezegen.includes(k.ilgili[0]) : k.ilgili.some((g) => a.gezegen.includes(g)) || (k.evler ?? []).some((e) => a.evler.includes(e))));
    if (sayfa.id !== 'ask') adaylar = adaylar.filter((k) => k.tur !== 'ayniBurc');
  }
  const puanli = adaylar.map((k) => ({ k, puan: k.nadirlik * (w[k.tur] ?? 0) }));
  return sec(puanli, 'Senin haritanda fark ettiklerimiz');
}

// ─────────────────────────── Uyum (iki harita) ───────────────────────────

export function uyumKesifBlok(ben: Chart, o: Chart): KesifBlok | null {
  const out: Kesif[] = [];
  const s = (k: BodyKey, c: Chart) => c.bodies[k].sign;
  // Ay–Venüs aynı burçta
  for (const [benK, oK] of [['moon', 'venus'], ['venus', 'moon']] as [BodyKey, BodyKey][]) {
    if (s(benK, ben) !== s(oK, o)) continue;
    const metin = benK === 'moon'
      ? 'Onun sevgisini gösterme biçimi, senin kendini güvende hissettiğin dille aynı. Bu her çiftte görülmeyen bir eşleşme.'
      : 'Senin sevgini gösterme biçimin, onun kendini güvende hissettiği dille aynı. Bu her çiftte görülmeyen bir eşleşme.';
    out.push({ id: `s-${benK}-${oK}`, tur: 'sinastriAyVenus', nadirlik: 72, etiket: 'İkinize özgü', bulgu: `${AD_IN[benK]} onun ${AD_YLA[oK]} aynı burçta`, anlami: metin, satirBaslik: `${AD_IN[benK]} onun ${AD_YLA[oK]} aynı burçta`, satir: metin.split('. ')[0] + '.', ilgili: [benK] });
  }
  if (s('moon', ben) === s('moon', o)) {
    out.push({ id: 's-ay-ay', tur: 'sinastriAyAy', nadirlik: 62, etiket: 'İkinize özgü', bulgu: `Aylarınız aynı burçta`, anlami: `İkinizin de Ay'ı ${BURC_DA[s('moon', ben)]}. Duygulara benzer tepki veriyorsunuz; birbirinizi anlatmadan anlamanız kolay.`, satirBaslik: 'Aylarınız aynı burçta', satir: 'Duygulara benzer tepki veriyorsunuz.', ilgili: ['moon'] });
  }
  // Kişisel gezegenler arasında çok sıkı açılar
  for (const a of KISISEL) for (const b of KISISEL) {
    const asp = Engine.aspectBetween(ben.bodies[a].lon, o.bodies[b].lon, 1);
    if (!asp || (asp.key !== 'conjunction' && asp.orb > 0.6)) continue;
    const baslik = `${AD_IN[a]} onun ${AD_YLA[b]} tam ${ACI_DA[asp.key]}`;
    out.push({ id: `s-aci-${a}-${b}`, tur: 'sinastriAci', nadirlik: asp.key === 'conjunction' ? 80 : 64, etiket: 'Nadir bir bağlantı', bulgu: baslik, anlami: `Senin ${ISLEV[a]} ile onun ${ONUN_ISLEV[b]} ${SINASTRI_ACI[asp.key]}`, satirBaslik: baslik, satir: 'İkiniz arasındaki en sıkı bağlantılardan biri.', ilgili: [a] });
  }
  // Güneşler
  if (ben.bodies.sun.sign === o.bodies.sun.sign) {
    out.push({ id: 's-gunes-ayni', tur: 'sinastriGunes', nadirlik: 45, etiket: 'İkinize özgü', bulgu: 'Güneşleriniz aynı burçta', anlami: 'Hayata benzer bir yerden bakıyorsunuz; birbirinizin güçlü ve zayıf yanlarını iyi tanırsınız.', satirBaslik: 'Güneşleriniz aynı burçta', satir: 'Hayata benzer bir yerden bakıyorsunuz.', ilgili: ['sun'] });
  } else if (elementOf(ben.bodies.sun.signIndex) === elementOf(o.bodies.sun.signIndex)) {
    const el = elementOf(ben.bodies.sun.signIndex).toLocaleLowerCase('tr-TR');
    out.push({ id: 's-gunes-element', tur: 'sinastriGunes', nadirlik: 35, etiket: 'İkinize özgü', bulgu: 'Güneşleriniz aynı elementte', anlami: `İkiniz de ${el} burcusunuz; hayata benzer bir hızla bakıyorsunuz.`, satirBaslik: 'Güneşleriniz aynı elementte', satir: `İkiniz de ${el} burcusunuz; hayata benzer bir hızla bakıyorsunuz.`, ilgili: ['sun'] });
  }
  // Onun gezegenleri senin evlerinde (senin doğum saatin biliniyorsa)
  if (ben.timeKnown !== false) {
    for (const k of ['sun', 'moon', 'venus', 'mars'] as BodyKey[]) {
      const ev = Engine.houseOf(o.bodies[k].lon, ben.houses.cusps);
      if (!SINASTRI_EV[ev]) continue;
      out.push({ id: `s-ev-${k}`, tur: 'sinastriEv', nadirlik: 40, etiket: '', bulgu: `Onun ${ONUN_AD[k]} senin ${ev}. evinde`, anlami: SINASTRI_EV[ev], satirBaslik: '', satir: SINASTRI_EV[ev], ilgili: [k], evler: [ev] });
    }
    // Onun Güneş'i ya da Ay'ı senin Yükselen'inde
    for (const k of ['sun', 'moon'] as BodyKey[]) {
      if (mesafe(o.bodies[k].lon, ben.angles.asc.lon) > 6) continue;
      out.push({ id: `s-yuk-${k}`, tur: 'sinastriYukselen', nadirlik: 76, etiket: 'Nadir bir bağlantı', bulgu: `Onun ${k === 'sun' ? "Güneş'i" : "Ay'ı"} senin Yükselen'inde`, anlami: 'Seni ilk andan itibaren olduğun gibi görüyor. Yanında kendin olmak kolay; bu bağ ilk karşılaşmada hissedilir.', satirBaslik: '', satir: 'Seni ilk andan itibaren olduğun gibi görüyor.', ilgili: [k], evler: [1] });
    }
  }
  for (const k of out) if (!k.satirBaslik) k.satirBaslik = k.bulgu;
  return sec(out.map((k) => ({ k, puan: k.nadirlik })), 'Haritalarınızda fark ettiklerimiz');
}

// ─────────────────────────── Döngüler (transit) ───────────────────────────

const YIL = 365.25 * 864e5;
const ADIM: Record<string, number> = { mars: 3, jupiter: 8, saturn: 10, uranus: 20, neptune: 30, pluto: 30 };

/** Transit gezegenin hedef boylamı tam olarak geçtiği anlar [baslangic, bitis] aralığında. */
function gecisler(planet: BodyKey, hedef: number, bas: number, bit: number): Date[] {
  const adim = (ADIM[planet] ?? 10) * 864e5;
  const d = (t: number) => fark(Engine.longitude(planet, new Date(t)), hedef);
  const sonuc: Date[] = [];
  let t0 = bas, d0 = d(t0);
  for (let t = bas + adim; t <= bit; t += adim) {
    const d1 = d(t);
    if (Math.abs(d1) < 20 && Math.abs(d0) < 20 && (d0 === 0 || (d0 < 0) !== (d1 < 0))) {
      let a = t0, b = t;
      for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if ((d(a) < 0) !== (d(m) < 0)) b = m; else a = m; }
      sonuc.push(new Date((a + b) / 2));
    }
    t0 = t; d0 = d1;
  }
  return sonuc;
}

const natalLon = (c: Chart, nokta: TransitPeriod['point']) => (nokta === 'asc' || nokta === 'mc' ? c.angles[nokta].lon : c.bodies[nokta].lon);

/**
 * Döngü detayı için keşifler. Transit gezegenin bu noktadan son geçişi ne zamandı, bir sonraki ne zaman,
 * bu bir "dönüş" mü, aynı noktaya aynı anda başka döngü dokunuyor mu.
 */
export function donguKesifBlok(c: Chart, p: TransitPeriod, tumDonemler: TransitPeriod[] = []): KesifBlok | null {
  const out: Kesif[] = [];
  const dogum = new Date(c.utc).getTime();
  const hedefler = p.angle === 0 || p.angle === 180 ? [natalLon(c, p.point) + p.angle] : [natalLon(c, p.point) + p.angle, natalLon(c, p.point) - p.angle];
  const nokta = p.point;
  const yas = (t: Date) => Math.floor((t.getTime() - dogum) / YIL);

  // Dönüş (Jüpiter ya da Satürn kendi doğum yerine kavuşuyor)
  if (p.planet === nokta && p.angle === 0 && DONUS[p.planet]) {
    const d = DONUS[p.planet];
    out.push({ id: 'donus', tur: 'donguDonus', nadirlik: 92, etiket: 'Hayatında bir dönüm noktası', bulgu: d.bulgu, anlami: d.anlami, satirBaslik: d.bulgu, satir: d.anlami.split('. ')[0] + '.', ilgili: [p.planet] });
  }

  // Son ve sıradaki geçiş (Mars için anlamlı değil, çok sık)
  if (p.planet !== 'mars' && p.planet !== nokta) {
    const once = hedefler.flatMap((h) => gecisler(p.planet, h, dogum, p.start.getTime() - 864e5 * 30)).sort((a, b) => a.getTime() - b.getTime());
    const sonra = hedefler.flatMap((h) => gecisler(p.planet, h, p.end.getTime() + 864e5 * 30, p.end.getTime() + 100 * YIL)).sort((a, b) => a.getTime() - b.getTime());
    const kavusum = p.angle === 0;
    const sure = DONGU_SURE[p.planet] ?? '';
    if (!once.length) {
      out.push({
        id: 'ilk', tur: 'donguGecis', nadirlik: 90, etiket: 'Hayatında ilk kez',
        bulgu: kavusum ? `${AD[p.planet]} ilk kez ${NATAL_NOKTA_IN[nokta]} üzerinden geçiyor` : `${AD[p.planet]} ilk kez ${NATAL_NOKTA_A[nokta]} bu açıyı yapıyor`,
        anlami: sonra.length && sonra[0].getTime() - dogum < 95 * YIL ? `Doğduğundan beri bu ilk buluşma; bir sonraki ${sonra[0].getFullYear()} yılında. Bu dönemde attığın adımlar uzun süre seninle kalır.` : 'Bu buluşma bir ömürde çoğu zaman yalnızca bir kez yaşanır. Bu dönemde verdiğin kararlar uzun süre seninle kalır.',
        satirBaslik: 'Hayatında ilk kez', satir: `${AD[p.planet]} bu noktaya daha önce hiç bu açıyla dokunmadı.`, ilgili: [p.planet],
      });
    } else {
      const son = once[once.length - 1];
      const ilkYil = once.filter((t) => son.getTime() - t.getTime() < 2 * YIL)[0].getFullYear();
      const yilMetni = ilkYil === son.getFullYear() ? `${son.getFullYear()} yılındaydı` : `${ilkYil} ile ${son.getFullYear()} arasındaydı`;
      const kucuk = yas(son) < 7;
      out.push({
        id: 'son', tur: 'donguGecis', nadirlik: kucuk ? 84 : 58,
        etiket: kucuk ? 'İlk kez bilinçli yaşıyorsun' : 'Bu döngünün geçmişi',
        bulgu: kavusum && sure ? `${AD[p.planet]} ${sure} ${NATAL_NOKTA_IN[nokta]} üzerinden geçer` : `${AD[p.planet]} bu açıyı en son ${son.getFullYear()} yılında yaptı`,
        anlami: `${kavusum ? 'Son geçişi' : 'Bir önceki dönem'} ${yilMetni}, sen ${yas(son)} yaşındayken.${kucuk ? ' Bu buluşmayı ilk kez farkında olarak yaşıyorsun.' : ' O dönemde açılan konular şimdi yeni bir olgunlukla geri dönebilir.'}`,
        satirBaslik: `Son kez ${son.getFullYear()} yılında`, satir: `Sen ${yas(son)} yaşındayken.`, ilgili: [p.planet],
      });
    }
    if (sonra.length && once.length && sonra[0].getTime() - dogum < 95 * YIL) {
      out.push({ id: 'sonraki', tur: 'donguGecis', nadirlik: 30, etiket: '', bulgu: '', anlami: '', satirBaslik: `Bir sonraki ${kavusum ? 'geçiş' : 'dönem'} ${sonra[0].getFullYear()} yılında`, satir: 'Bu dönemde attığın adımlar uzun süre seninle kalır.', ilgili: [p.planet] });
    }
  }

  // Doğum noktası köşe evlerdeyse etkisi görünür
  if (c.timeKnown !== false && nokta !== 'asc' && nokta !== 'mc') {
    const ev = c.bodies[nokta].house;
    if ([1, 4, 7, 10].includes(ev)) {
      const etkisi: Record<number, string> = { 1: 'Bu dönemin etkisi içeride kalmaz, dışarıdan da görünür.', 4: 'Bu dönem en çok evinde ve ailende hissedilir.', 7: 'Bu dönem en çok yakın ilişkilerinde hissedilir.', 10: 'Bu dönem en çok işinde ve hedeflerinde hissedilir.' };
      out.push({ id: 'kose', tur: 'donguKoseEv', nadirlik: 35, etiket: '', bulgu: '', anlami: '', satirBaslik: `${AD_IN[nokta]} ${ev}. evde`, satir: etkisi[ev], ilgili: [nokta] });
    }
  }

  // Aynı noktaya aynı anda başka bir döngü dokunuyor mu
  const digerleri = tumDonemler.filter((q) => q !== p && q.point === nokta && q.planet !== p.planet && q.planet !== 'mars' && q.start < p.end && p.start < q.end);
  if (digerleri.length) {
    const q = digerleri[0];
    out.push({
      id: 'cakisma', tur: 'donguCakisma', nadirlik: 70, etiket: 'Aynı anda',
      bulgu: `${AD[q.planet]} ${DE[q.planet]} aynı dönemde ${NATAL_NOKTA_A[nokta]} dokunuyor`,
      anlami: `İki döngü aynı noktada buluşuyor; ${AD[p.planet]} ve ${AD[q.planet]} birlikte çalıştıkça bu dönemin konuları daha belirgin hissedilir.`,
      satirBaslik: `${AD[q.planet]} ${DE[q.planet]} ${NATAL_NOKTA_A[nokta]} dokunuyor`, satir: 'İki döngü aynı dönemde aynı noktada buluşuyor.', ilgili: [q.planet],
    });
  }

  return sec(out.map((k) => ({ k, puan: k.nadirlik })), 'Bu dönemde fark ettiklerimiz');
}

export { cap };
