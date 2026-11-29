/**
 * Keşif bloğu metinleri ("Senin haritanda fark ettiklerimiz").
 * Kurallar: "sen" dili; kesinlikle, ölüm, hastalık, olacak, garanti, kader kelimeleri yok.
 * Zorlayıcı bir bulgu her zaman bir büyüme yönüyle biter.
 */
export const AD: Record<string, string> = {
  sun: 'Güneş', moon: 'Ay', mercury: 'Merkür', venus: 'Venüs', mars: 'Mars',
  jupiter: 'Jüpiter', saturn: 'Satürn', uranus: 'Uranüs', neptune: 'Neptün', pluto: 'Plüton',
};
/** "de/da" bağlacı, gezegen adının son ünlüsüne göre. */
export const DE: Record<string, string> = {
  sun: 'de', moon: 'da', mercury: 'de', venus: 'de', mars: 'da', jupiter: 'de', saturn: 'de', uranus: 'de', neptune: 'de', pluto: 'da',
};
/** Sahiplik: "Güneş'in", "Ay'ın" */
export const AD_IN: Record<string, string> = {
  sun: "Güneş'in", moon: "Ay'ın", mercury: "Merkür'ün", venus: "Venüs'ün", mars: "Mars'ın",
  jupiter: "Jüpiter'in", saturn: "Satürn'ün", uranus: "Uranüs'ün", neptune: "Neptün'ün", pluto: "Plüton'un",
};
/** "onun Venüs'üyle" */
export const AD_YLA: Record<string, string> = {
  sun: "Güneş'iyle", moon: "Ay'ıyla", mercury: "Merkür'üyle", venus: "Venüs'üyle", mars: "Mars'ıyla",
  jupiter: "Jüpiter'iyle", saturn: "Satürn'üyle", uranus: "Uranüs'üyle", neptune: "Neptün'üyle", pluto: "Plüton'uyla",
};
/** Bulunma: "Koç'ta" */
export const BURC_DA: Record<string, string> = {
  Koç: "Koç'ta", Boğa: "Boğa'da", İkizler: "İkizler'de", Yengeç: "Yengeç'te", Aslan: "Aslan'da", Başak: "Başak'ta",
  Terazi: "Terazi'de", Akrep: "Akrep'te", Yay: "Yay'da", Oğlak: "Oğlak'ta", Kova: "Kova'da", Balık: "Balık'ta",
};
export const SAYI = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on'];
export const SAYI_BUYUK = ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz', 'On'];

/** Gezegenin sende neyi taşıdığı, iyelik ekli ad öbeği (iki gezegen birleşince kullanılır). */
export const ISLEV: Record<string, string> = {
  sun: 'kendini ifade etme isteğin', moon: 'duygusal ihtiyaçların', mercury: 'zihnin', venus: 'sevme biçimin',
  mars: 'cesaretin', jupiter: 'iyimserliğin', saturn: 'sabrın', uranus: 'özgürlük ihtiyacın',
  neptune: 'hayal gücün', pluto: 'dönüşme gücün',
};

/** Bir evde gezegen toplandığında ne anlama geldiği. */
export const EV_YIGIN: Record<number, string> = {
  1: 'Kim olduğun dışarıdan hemen okunuyor; varlığın bir odaya girdiğinde hissediliyor.',
  2: 'Değer verdiğin şeyler ve kendi kaynakların hayatının merkezinde; güvende hissetmek için somut bir zemin kurarsın.',
  3: 'Merak, konuşma ve öğrenme günlük hayatının ana akışı; zihnin hiç durmayan bir çalışma masası gibi.',
  4: 'Evin, ailen ve köklerin seni besleyen asıl kaynak; dünyaya açılmadan önce içeride güçlenirsin.',
  5: 'Yaratmak, oynamak ve sevmek senin için ihtiyaç; kendini en çok bir şey ortaya koyarken canlı hissedersin.',
  6: 'Günlük düzenin ve emeğin kimliğinin parçası; işleri iyi yapmak sana derin bir doyum verir.',
  7: 'Kendini en iyi bir başkasıyla birlikteyken tanırsın; ilişkiler senin büyüme alanın.',
  8: 'Yüzeyde kalmak sana göre değil; güven, paylaşım ve derin bağlar hayatının ana temaları.',
  9: 'Anlam arayışı seni yönlendiriyor; yolculuklar, fikirler ve inançlar ufkunu sürekli genişletiyor.',
  10: 'Hedeflerin ve dünyada bıraktığın iz senin için önemli; görünür bir şey inşa etmek seni harekete geçirir.',
  11: 'Topluluklar, arkadaşlar ve ortak hayaller enerjinin aktığı yer; kendini bir bütünün parçası olarak tanırsın.',
  12: 'İçine dönük mizacın buradan geliyor: gücünü kalabalıkta değil, kendi sessizliğinde topluyorsun.',
};

/** Bir gezegen Yükselen'e yakın olduğunda. */
export const YUZDE: Record<string, string> = {
  sun: 'Kim olduğun saklanmaz; insanlar seni ilk görüşte tanıdığını hisseder.',
  moon: 'Duyguların yüzüne yansır; ne hissettiğini çevren çoğu zaman senden önce anlar.',
  mercury: 'İlk izlenimin konuşman ve merakın; insanlar seni önce sözlerinle tanır.',
  venus: 'Sevgin ve zarafetin ilk izleniminin bir parçası; insanlar onu hemen fark eder.',
  mars: 'Enerjin ve doğrudanlığın dışarıdan hemen görünür; harekete geçen biri olarak tanınırsın.',
  jupiter: 'Sıcaklığın ve iyimserliğin ilk anda hissedilir; insanlar yanında rahatlar.',
  saturn: 'İlk izlenimin ciddi ve güvenilir; insanlar sana sorumluluk vermekte tereddüt etmez.',
  uranus: 'Farklılığın hemen göze çarpar; kalıplara sığmayan biri olarak hatırlanırsın.',
  neptune: 'Etrafında hafif, ulaşılması zor bir hava var; insanlar sende kendi hayallerini görebilir.',
  pluto: 'Yoğun ve etkileyici bir varlığın var; az konuşsan da hissedilirsin.',
};

/** Bir gezegen Tepe Noktası'na (MC) yakın olduğunda. */
export const TEPEDE: Record<string, string> = {
  sun: 'Görünür olmak ve iz bırakmak senin için doğal; kariyerin kimliğinin bir uzantısı.',
  moon: 'İnsanlara dokunan, onları gözeten işler sana iyi gelir; duyguların işine yansır.',
  mercury: 'Sözün ve fikirlerin seni tanıtan şey; anlatmak, yazmak, bağlamak senin alanın.',
  venus: 'Güzellik, uyum ve insan ilişkileri işinde öne çıkar; sevilen bir iz bırakırsın.',
  mars: 'Rekabetten ve ilk adımı atmaktan çekinmezsin; hedeflerine doğrudan gidersin.',
  jupiter: 'Öğreten, büyüten, ufuk açan işlerde parlarsın; kapılar sana daha kolay açılır.',
  saturn: 'Zamanla ve emekle kurulan bir ustalık senin yolun; geç gelen başarı kalıcı olur.',
  uranus: 'Alışılmışın dışında bir yol çizersin; kariyerinde ani dönüşler sana yön verir.',
  neptune: 'İlham veren, hayal kuran, iyileştiren işler seni çağırır; netliği zamanla bulursun.',
  pluto: 'Derine inen, dönüştüren işlerde güçlüsün; etkin yavaş yavaş ama derinden büyür.',
};

export const GERI: Record<string, { bulgu: string; anlami: string }> = {
  mercury: { bulgu: 'Doğduğunda Merkür geri hareket ediyordu', anlami: 'Düşüncelerini dile getirmeden önce içinde uzun uzun tartarsın. Sonradan söylediğin söz çoğu zaman ilkinden daha isabetli olur.' },
  venus: { bulgu: 'Doğduğunda Venüs geri hareket ediyordu', anlami: 'Sevgiyi kendine özgü bir yoldan yaşarsın; neyi sevdiğini zamanla, deneyerek keşfedersin. Bu, ilişkilerinde sana derinlik kazandırır.' },
  mars: { bulgu: 'Doğduğunda Mars geri hareket ediyordu', anlami: 'Enerjin dışa patlamaz, içeride birikir. Harekete geçtiğinde ise hazırlıklı ve kararlı olursun; acele etmeden yürümek senin gücün.' },
};

export const EVINDE: Record<string, string> = {
  sun: 'Güneş kendi burcunda: kendini ifade etmek sana çaba gerektirmeden gelir.',
  moon: 'Ay kendi burcunda: duygularınla aran iyi; neye ihtiyacın olduğunu bilirsin.',
  mercury: 'Merkür kendi burcunda: düşünmek ve anlatmak sana doğal geliyor.',
  venus: 'Venüs kendi burcunda: sevgiyi ve güzelliği zahmetsizce yaşarsın.',
  mars: 'Mars kendi burcunda: istediğin şeye doğrudan ve güçlü gidersin.',
  jupiter: 'Jüpiter kendi burcunda: iyimserliğin ve inancın sana kapı açar.',
  saturn: 'Satürn kendi burcunda: disiplin sana yük değil, doğal bir dayanak.',
};

export const ELEMENT_BOS: Record<string, { bulgu: string; anlami: string }> = {
  Ateş: { bulgu: 'Haritanda ateş burcunda hiç gezegen yok', anlami: 'Coşkuyu ve ilk adımı dışarıda, seni harekete geçiren insanlarda ararsın. Küçük ve cesur başlangıçlar bu eksik parçayı besler.' },
  Toprak: { bulgu: 'Haritanda toprak burcunda hiç gezegen yok', anlami: 'Fikirlerin ve duyguların güçlü, onları somut adımlara dökmek ise emek ister. Basit rutinler sana sağlam bir zemin kazandırır.' },
  Hava: { bulgu: 'Haritanda hava burcunda hiç gezegen yok', anlami: 'Hislerine ve sezgine dayanırsın; olaylara dışarıdan, mesafeli bakmak sana yabancı gelebilir. Yazmak ve konuşmak bu bakışı geliştirir.' },
  Su: { bulgu: 'Haritanda su burcunda hiç gezegen yok', anlami: 'Önce düşünür ya da yaparsın; duygular sonra gelir. Duygularına alan açmak, ilişkilerinde sana yeni bir derinlik kazandırır.' },
};

export const UCLU: Record<string, string> = {
  hepsi: "Güneş'in, Ay'ın ve Yükselen'in aynı burçta. Bu az görülen bir yoğunluk: ne düşünüyorsan, ne hissediyorsan ve nasıl görünüyorsan hepsi aynı dilden konuşuyor.",
  gunesYukselen: "Güneş'in ve Yükselen'in aynı burçta. İçindeki seninle dışarıdan görünen sen arasında mesafe yok; insanlar seni olduğun gibi görür.",
  gunesAy: "Güneş'in ve Ay'ın aynı burçta. Ne istediğinle ne hissettiğin aynı yöne bakıyor; kararların içinden gelir.",
  ayYukselen: "Ay'ın ve Yükselen'in aynı burçta. Duyguların yüzüne yansır; nasıl hissettiğini saklamak sana zor gelir.",
};

export const AY_FAZI: { ad: string; bulgu: string; anlami: string }[] = [
  { ad: 'Yeni Ay', bulgu: "Yeni Ay'da doğdun", anlami: 'Ay ile Güneş aynı noktadayken doğdun. Yeni başlangıçlara, içinden gelen bir sezgiyle yönelirsin.' },
  { ad: 'Hilal', bulgu: "Hilal Ay'da doğdun", anlami: "Yeni Ay'dan {gun} sonra doğdun. Başlamaya hazır bir enerji taşırsın; fikirlerin filizlenmek için alan ister." },
  { ad: 'İlk dördün', bulgu: "İlk dördün Ay'ında doğdun", anlami: 'Ay büyürken, tam yarımken doğdun. Engellerle karşılaştığında geri çekilmez, harekete geçersin.' },
  { ad: 'Şişkin Ay', bulgu: "Şişkin Ay'da doğdun", anlami: 'Ay dolunaya yaklaşırken doğdun. Bir şeyi iyileştirmek, olgunlaştırmak ve tamamlamak sana iyi gelir.' },
  { ad: 'Dolunay', bulgu: 'Dolunayda doğdun', anlami: 'Ay ile Güneş karşı karşıyayken doğdun. İlişkiler sana kendini gösteren bir ayna; dengeyi başkalarıyla birlikte kurarsın.' },
  { ad: 'Yayılan Ay', bulgu: "Yayılan Ay'da doğdun", anlami: 'Dolunaydan sonra doğdun. Öğrendiğini paylaşmak, anlatmak ve aktarmak senin için doğal.' },
  { ad: 'Son dördün', bulgu: "Son dördün Ay'ında doğdun", anlami: 'Ay küçülürken, tam yarımken doğdun. Eskiyi sorgulamak ve yeni bir bakış kurmak senin gücün.' },
  { ad: 'Karanlık Ay', bulgu: "Karanlık Ay'da doğdun", anlami: "Yeni Ay'dan hemen önce doğdun. Bir döngüyü kapatmayı, bırakmayı ve sessizce hazırlanmayı iyi bilirsin." },
];

export const ACI_ANLAM: Record<string, (a: string, b: string) => string> = {
  conjunction: (a, b) => `${cap(a)} ve ${b} sende ayrı ayrı değil, aynı anda çalışıyor.`,
  trine: (a, b) => `${cap(a)} ve ${b} birbirini kolayca besliyor; biri devreye girince öteki de destek verir.`,
  sextile: (a, b) => `${cap(a)} ve ${b} birbirine fırsat açıyor; ikisini birlikte kullandığında işler kolaylaşır.`,
  square: (a, b) => `${cap(a)} ve ${b} zaman zaman birbirini zorluyor. Bu sürtünme seni büyütür; ikisine de alan açtığında güce dönüşür.`,
  opposition: (a, b) => `${cap(a)} ve ${b} arasında gidip gelirsin. Dengeyi kendin kurduğunda ikisinden de güç alırsın.`,
};
export const ACI_DA: Record<string, string> = {
  conjunction: 'kavuşumda', trine: 'üçgende', sextile: 'altmışlıkta', square: 'karede', opposition: 'karşıtta',
};
export const ACI_AD: Record<string, string> = {
  conjunction: 'kavuşum', trine: 'üçgen', sextile: 'altmışlık', square: 'kare', opposition: 'karşıt',
};

/** Uyum: bir kişinin gezegeni senin evine düştüğünde. */
export const SINASTRI_EV: Record<number, string> = {
  1: 'Seni olduğun gibi görüyor; yanında kendin olmak kolaylaşır.',
  5: 'Birlikteyken eğlence ve yaratıcılık kendiliğinden gelir.',
  7: 'Seni ilişki ve ortaklık alanından etkiliyor; birlikte bir "biz" kurmak doğal hissettirir.',
  8: 'Bağınız yüzeyde kalmaz; güven ve paylaşım derinleştikçe güçlenir.',
  12: 'Seni kimsenin görmediği bir yerinden etkileyebilir; sessizce anlaşırsınız.',
};

/** Döngü: transit gezegenin aynı noktadan son ve sıradaki geçişi. */
export const DONGU_SURE: Record<string, string> = {
  jupiter: 'yaklaşık 12 yılda bir', saturn: 'yaklaşık 29 yılda bir', uranus: 'yaklaşık 84 yılda bir',
  neptune: 'yaklaşık 165 yılda bir', pluto: 'yaklaşık 248 yılda bir', mars: 'yaklaşık iki yılda bir',
};
export const NATAL_NOKTA_IN: Record<string, string> = {
  sun: "Güneş'inin", moon: "Ay'ının", mercury: "Merkür'ünün", venus: "Venüs'ünün", mars: "Mars'ının", jupiter: "Jüpiter'inin",
  saturn: "Satürn'ünün", uranus: "Uranüs'ünün", neptune: "Neptün'ünün", pluto: "Plüton'unun", asc: "Yükselen'inin", mc: "Tepe Noktan'ın",
};
export const NATAL_NOKTA_A: Record<string, string> = {
  sun: "Güneş'ine", moon: "Ay'ına", mercury: "Merkür'üne", venus: "Venüs'üne", mars: "Mars'ına", jupiter: "Jüpiter'ine",
  saturn: "Satürn'üne", uranus: "Uranüs'üne", neptune: "Neptün'üne", pluto: "Plüton'una", asc: "Yükselen'ine", mc: "Tepe Noktan'a",
};
export const DONUS: Record<string, { bulgu: string; anlami: string }> = {
  jupiter: { bulgu: 'Jüpiter dönüşündesin', anlami: "Jüpiter, doğduğun andaki yerine yaklaşık 12 yılda bir döner. Yeni bir büyüme döngüsü başlıyor; hangi alanda genişlemek istediğine karar vermek için iyi bir zaman." },
  saturn: { bulgu: 'Satürn dönüşündesin', anlami: "Satürn, doğduğun andaki yerine yaklaşık 29 yılda bir döner. Hayatının bir bölümünü toparlayıp kendi kurallarınla yenisini kurduğun bir olgunlaşma dönemi." },
};

export const ONUN_AD: Record<string, string> = { sun: "Güneş'i", moon: "Ay'ı", mercury: "Merkür'ü", venus: "Venüs'ü", mars: "Mars'ı" };
export const ONUN_ISLEV: Record<string, string> = {
  sun: 'kendini ifade etme isteği', moon: 'duygusal ihtiyaçları', mercury: 'zihni', venus: 'sevme biçimi', mars: 'cesareti',
};
export const SINASTRI_ACI: Record<string, string> = {
  conjunction: 'birbirine çok yakın; ikisi aynı anda devreye giriyor.',
  trine: 'birbirini kolayca besliyor.',
  sextile: 'birbirine fırsat açıyor.',
  square: 'zaman zaman sürtüşüyor; bu sürtünme ikinizi de büyütür.',
  opposition: 'birbirini tamamlıyor; dengeyi birlikte kuruyorsunuz.',
};
export const EV_TEMA = [
  'kimliğin ve ilk izlenimin', 'paran ve değerlerin', 'iletişimin ve yakın çevren', 'evin ve ailen',
  'yaratıcılığın ve aşk hayatın', 'günlük düzenin ve işin', 'ikili ilişkilerin', 'paylaşımların ve derin bağların',
  'inançların ve yolculukların', 'kariyerin ve hedeflerin', 'arkadaşların ve toplulukların', 'iç dünyan ve dinlenme ihtiyacın',
];

export function cap(s: string) { return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1); }
export function liste(xs: string[]) { return xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} ve ${xs[xs.length - 1]}`; }
