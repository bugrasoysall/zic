/**
 * Metin içerikleri — index.html'den otomatik aktarıldı (28 Kasım 2026).
 * Burç profilleri, gezegen açıklamaları, ay günlük metinleri ve Türkçe ek tabloları.
 * Bu metinler şimdilik şablon; AI yorumları yol haritası 3. adımda gelecek.
 */

export type SignData = {
  el: string;
  ruler: string;
  kw: string[];
  str: string;
  ch: string;
  love: string;
  career: string;
  moon: string;
  rising: string;
};

export const SD: Record<string, SignData> = {
  Koç: {
    el: 'Ateş',
    ruler: 'Mars',
    kw: ['Öncü', 'Cesur', 'Ateşli'],
    str: 'Doğal bir lider ve öncüsün. Korkusuz yaklaşımın ve sonsuz enerjin, başkalarının duraksadığı anlarda seni harekete geçirir.',
    ch: 'Sabırsızlık zaman zaman seni zorlayabilir. Yavaşlamayı öğrenmek, en büyük gücün haline gelebilir.',
    love: 'Aşkta ateşli ve tutkulusun. Bağımsızlığına değer veren, seninle büyüyebilecek birini aradığını fark edersin.',
    career: 'Girişimcilik, rekabetçi alanlar ve liderlik pozisyonları sana en uygun ortamlardır.',
    moon: 'Duygusal tepkilerin hızlı ve yoğundur. Sezgilerine güvenirsin ama bazen aceleci kararlar verebilirsin.',
    rising: 'Çevrendekiler seni enerjik, direkt ve kendinden emin biri olarak görür. Odaya girdiğinde fark edilirsin.',
  },
  Boğa: {
    el: 'Toprak',
    ruler: 'Venüs',
    kw: ['Kararlı', 'Güvenilir', 'Duyusal'],
    str: 'İnanılmaz bir kararlılık ve sabır gücüne sahipsin. Güzelliğe ve kaliteye olan hassasiyetin kendine has bir estetik duygu oluşturur.',
    ch: 'Değişime direnç göstermek bazen seni fırsatlardan mahrum bırakabilir.',
    love: 'İlişkide sadık, güvenilir ve tutkulusun. Sevdiğin kişiye güvenlik hissi verirsin.',
    career: 'Finans, sanat, müzik ve doğayla ilgili alanlarda parlarsın.',
    moon: 'Duygusal güvenliğe büyük önem verirsin.',
    rising: 'Sakin, güvenilir ve çekici görünürsün. İnsanlar sana sığınmaktan hoşlanır.',
  },
  İkizler: {
    el: 'Hava',
    ruler: 'Merkür',
    kw: ['Meraklı', 'Hızlı', 'Çok yönlü'],
    str: 'Yeni fikirler ve bitmek bilmeyen merakın seni hayat boyu öğrenen biri yapar. İletişim senin doğal alanın.',
    ch: 'Bir şeyden çabuk sıkılabilirsin. Odaklanma ve derinleşme pratiği gücünü artırır.',
    love: 'Zihninle aşık olursun. Düşüncelerini paylaşmayı seven biriyle uyum sağlarsın.',
    career: 'Yazarlık, gazetecilik, öğretmenlik, satış ve pazarlama sana açık kapılar sunar.',
    moon: 'Duygularını sözcüklere dökmek seni rahatlatır.',
    rising: 'Zeki, esprili ve sosyal biri olarak görünürsün.',
  },
  Yengeç: {
    el: 'Su',
    ruler: 'Ay',
    kw: ['Sezgisel', 'Koruyucu', 'Derin'],
    str: 'Empatin ve sezgisel zekân olağanüstüdür. Söylenmeden önce hissedebilirsin. Sevdiklerini korumak içgüdüseldir.',
    ch: 'Duygusal güvenlik ihtiyacın bazen seni kabuğuna çekebilir.',
    love: 'Derin ve bağlılık odaklı bir aşk anlayışın var. Seni gerçekten hisseden birine ihtiyacın var.',
    career: 'Şefkat gerektiren meslekler, psikoloji ve sanat sana uyar.',
    moon: 'Hem güçlü hem kırılgansın aynı anda.',
    rising: 'İlk başta çekingen görünebilirsin ama tanıyanlar için en sıcak insanlardan birisin.',
  },
  Aslan: {
    el: 'Ateş',
    ruler: 'Güneş',
    kw: ['Karizmatik', 'Yaratıcı', 'Cömert'],
    str: 'Doğal bir ışık ve sıcaklık yayarsın. Yanındakilere kendilerini değerli hissettirme konusunda benzersizsin.',
    ch: 'Takdir görme ihtiyacı bazen seni kırgınlıklara açık bırakabilir.',
    love: 'Aşkta büyük romantizm ve bütünüyle adanmışlık istersin ve sunarsın.',
    career: 'Sanatsal alanlar, performans, yöneticilik ve liderlik senin dünyan.',
    moon: 'İçinde büyük duygular taşırsın ama her zaman göstermek istemeyebilirsin.',
    rising: 'Odaya girdiğinde fark edilirsin. Karizman ve tarzın anlık dikkat çeker.',
  },
  Başak: {
    el: 'Toprak',
    ruler: 'Merkür',
    kw: ['Analitik', 'Titiz', 'Özverili'],
    str: 'Detaylara olan dikkat, analitik zekan ve her şeyi daha iyi yapma isteğin gerçek bir güçtür.',
    ch: 'Mükemmeliyetçilik işleri geciktirebilir. "Yeterince iyi" diyebilmek hem seni hem çevreni rahatlatır.',
    love: 'Sevgini büyük sözlerle değil, pratik eylemlerle ifade edersin.',
    career: 'Sağlık, analiz, araştırma, muhasebe ve editörlük senin ortamındır.',
    moon: 'İçin sürekli bir yapılacaklar listesi gibi işler.',
    rising: 'Mütevazı, ölçülü ve düzenli bir izlenim bırakırsın.',
  },
  Terazi: {
    el: 'Hava',
    ruler: 'Venüs',
    kw: ['Dengeli', 'Diplomatik', 'Estetik'],
    str: 'Denge arayışın, adalet duygun ve güzelliğe olan hassasiyetin yaşamının merkezindedir.',
    ch: 'Karar vermek zaman alabilir. Kendi ihtiyaçlarını önce koyabilmek güçlendirici olur.',
    love: 'Romantizm senin için doğaldır. İlişkide denge ve karşılıklılık önemlidir.',
    career: 'Hukuk, tasarım, sanat ve insan ilişkileri gerektiren her alan sana uyar.',
    moon: 'Duygusal uyuma büyük önem verirsin.',
    rising: 'Çekici, zarif ve yaklaşılabilir görünürsün.',
  },
  Akrep: {
    el: 'Su',
    ruler: 'Plüton',
    kw: ['Dönüştürücü', 'Yoğun', 'Sezgisel'],
    str: 'Derinliğin ve yoğunluğun eşsizdir. Yüzeyin altına bakabilir, başkalarının göremediği gerçekleri sezersin.',
    ch: 'Güvensizlik ve kontrol ihtiyacı zaman zaman seni yorabilir.',
    love: 'Aşkta ya tamamen adanır ya da hiç. Yüzeysel bağlar seni tatmin etmez.',
    career: 'Psikoloji, araştırmacılık, tıp ve finans sana açık.',
    moon: 'Duygularını çok derinlemesine hisseder ama nadiren gösterirsin.',
    rising: 'Karizmatik, gizemli ve manyetik görünürsün.',
  },
  Yay: {
    el: 'Ateş',
    ruler: 'Jüpiter',
    kw: ['Özgür ruhlu', 'İyimser', 'Felsefi'],
    str: 'Hayatı büyük bir macera olarak görmek seni canlı tutar. Felsefi düşüncen ve iyimserliğin ilham vericidir.',
    ch: 'Taahhütlerden kaçınmak veya ayrıntıları atlamak işlerini aksatabilir.',
    love: 'Özgürlüğüne saygı duyan, seninle büyüyebilecek birini istersin.',
    career: 'Seyahat, eğitim, felsefe, yayıncılık ve koçluk seni besler.',
    moon: 'Özgür, neşeli ama arayış içindesin.',
    rising: 'Neşeli, sıcak ve ilham verici görünürsün.',
  },
  Oğlak: {
    el: 'Toprak',
    ruler: 'Satürn',
    kw: ['Disiplinli', 'Hırslı', 'Güvenilir'],
    str: 'Uzun vadeli düşünme kapasiten ve disiplin gücün olağanüstüdür.',
    ch: 'İşini kimliğinin temeli yapmak içini boşaltabilir.',
    love: 'İlişkide ciddiyetin ve bağlılığın güçlü bir yandır.',
    career: 'Yöneticilik, finans, hukuk ve uzun vadeli sonuçlar gerektiren her alan senin ortamın.',
    moon: 'İçinde serin görünürsün ama aslında çok şey hissedersin.',
    rising: 'Güvenilir, olgun ve otoriter görünürsün.',
  },
  Kova: {
    el: 'Hava',
    ruler: 'Uranüs',
    kw: ['Özgün', 'Vizyoner', 'Bağımsız'],
    str: 'Kendi yolunu çizmek sana özgüdür. Geleceği görebilir, alışılmışın dışında çözümler üretebilirsin.',
    ch: 'Duygusal mesafe yakın ilişkileri zaman zaman zorlaştırabilir.',
    love: 'Zihinsel uyum ve özgürlük ilişkide şart.',
    career: 'Teknoloji, bilim, aktivizm ve yenilikçi alanlar sana açık.',
    moon: 'Duygularını evrensel kavramlarla çerçevelemek istersin.',
    rising: 'Sıra dışı, özgün ve biraz ulaşılmaz görünürsün.',
  },
  Balık: {
    el: 'Su',
    ruler: 'Neptün',
    kw: ['Sezgisel', 'Empatik', 'Yaratıcı'],
    str: 'Derin bir empati ve sezgi kapasitesine sahipsin. Yaratıcılığın ve hayal gücün sınırsızdır.',
    ch: 'Başkalarının duygularını absorbe etmek seni tüketebilir.',
    love: 'Ruhsal bir birleşim arar, yüzeysel bağlara takılmazsın.',
    career: 'Sanat, müzik, psikoloji ve spiritüel alanlar seni besler.',
    moon: 'Duygusal dünyanda çok derinsin.',
    rising: 'Nazik, şiirsel ve biraz hayalci görünürsün.',
  },
};

export const ELEMENTS: Record<string, string> = {
  Koç: 'Ateş',
  Boğa: 'Toprak',
  İkizler: 'Hava',
  Yengeç: 'Su',
  Aslan: 'Ateş',
  Başak: 'Toprak',
  Terazi: 'Hava',
  Akrep: 'Su',
  Yay: 'Ateş',
  Oğlak: 'Toprak',
  Kova: 'Hava',
  Balık: 'Su',
};

export const LOC: Record<string, string> = {
  Koç: "Koç'ta",
  Boğa: "Boğa'da",
  İkizler: "İkizler'de",
  Yengeç: "Yengeç'te",
  Aslan: "Aslan'da",
  Başak: "Başak'ta",
  Terazi: "Terazi'de",
  Akrep: "Akrep'te",
  Yay: "Yay'da",
  Oğlak: "Oğlak'ta",
  Kova: "Kova'da",
  Balık: "Balık'ta",
};

export const DAT: Record<string, string> = {
  sun: "Güneş'ine",
  moon: "Ay'ına",
  mercury: "Merkür'üne",
  venus: "Venüs'üne",
  mars: "Mars'ına",
  asc: "Yükselen'ine",
  mc: 'Tepe Noktana',
};

export const ABBR: Record<string, string> = {
  sun: 'Gü',
  moon: 'Ay',
  mercury: 'Me',
  venus: 'Ve',
  mars: 'Ma',
  jupiter: 'Jü',
  saturn: 'Sa',
  uranus: 'Ur',
  neptune: 'Ne',
  pluto: 'Pl',
};

export const PLANET_INFO: Record<string, { what: string; in: (s: string) => string }> = {
  sun: {
    what: 'Kim olduğunu, neyle canlı hissettiğini ve hayatta neyin peşinden gittiğini anlatır.',
    in: (s: string) => `Güneş'in ${s} burcunda. Kendini en çok ${s} burcunun yollarıyla ifade ettiğinde kendin gibi hissedersin; bu, başkalarına nasıl göründüğünden çok özünle ilgilidir.`,
  },
  moon: {
    what: 'Duygusal ihtiyaçlarını, içgüdülerini ve kendini neyin güvende hissettirdiğini anlatır.',
    in: (s: string) => `Ay'ın ${s} burcunda. Duygularını yaşama ve iç huzuru bulma biçimin ${s} burcunun izlerini taşır; çoğu zaman kimseye söylemediğin ama içinde taşıdığın alan budur.`,
  },
  mercury: {
    what: 'Nasıl düşündüğünü, öğrendiğini ve konuştuğunu anlatır.',
    in: (s: string) => `Merkür'ün ${s} burcunda. Bilgiyi işleme ve kendini anlatma biçimin ${s} burcunun tarzını taşır.`,
  },
  venus: {
    what: 'Nasıl sevdiğini, neye değer verdiğini ve neden keyif aldığını anlatır.',
    in: (s: string) => `Venüs'ün ${s} burcunda. Sevgiyi verme ve alma biçimin, güzel bulduğun şeyler ${s} burcunun diliyle konuşur.`,
  },
  mars: {
    what: 'Nasıl harekete geçtiğini, neyi istediğini ve enerjini nasıl kullandığını anlatır.',
    in: (s: string) => `Mars'ın ${s} burcunda. Harekete geçme biçimin ve tutkun ${s} burcunun temposunu taşır; neyin peşinden koşacağını da buradan okuyabilirsin.`,
  },
  jupiter: {
    what: 'Nerede büyüdüğünü, fırsat bulduğunu ve hayata nasıl anlam kattığını anlatır.',
    in: (s: string) => `Jüpiter'in ${s} burcunda. ${s} burcunun temalarına yöneldiğinde kapıların daha kolay açıldığını fark edebilirsin.`,
  },
  saturn: {
    what: 'Sorumluluklarını, sınırlarını ve zamanla olgunlaştığın alanları anlatır.',
    in: (s: string) => `Satürn'ün ${s} burcunda. En çok emek istediğin ama zamanla en sağlam ustalığı kazandığın alan burası.`,
  },
  uranus: {
    what: 'Özgünlüğünü, değişim ihtiyacını ve kalıpları kırma isteğini anlatır.',
    in: (s: string) => `Uranüs ${s} burcunda; bu, kuşağınla paylaştığın bir yenilik isteği. Asıl kişisel olan, haritandaki evi: kalıpları en çok kırmak istediğin alanı gösterir.`,
  },
  neptune: {
    what: 'Hayal gücünü, sezgini ve idealleştirdiğin şeyleri anlatır.',
    in: (s: string) => `Neptün ${s} burcunda; bu, kuşağının ortak hayali. Asıl kişisel olan, haritandaki evi: ilham aldığın ama netliği zor bulduğun alanı gösterir.`,
  },
  pluto: {
    what: 'Derin dönüşümü, gücünü ve yeniden doğuşlarını anlatır.',
    in: (s: string) => `Plüton ${s} burcunda; bu, kuşağının dönüşüm teması. Asıl kişisel olan, haritandaki evi: hayatında köklü değişimlerin yaşandığı alanı gösterir.`,
  },
};

export const HOUSE_THEME = [
  'kimliğin ve bedenin',
  'paran ve değerlerin',
  'iletişimin ve yakın çevren',
  'evin ve ailen',
  'yaratıcılığın ve aşk hayatın',
  'günlük düzenin ve sağlığın',
  'ikili ilişkilerin',
  'paylaşımların ve derin bağların',
  'inançların ve yolculukların',
  'kariyerin ve hedeflerin',
  'arkadaşların ve toplulukların',
  'iç dünyan ve dinlenme ihtiyacın',
];

export const MOON_DAY: Record<string, string> = {
  Koç: 'Duygular hızlı yükselir; ilk adımı atmak için cesaret bulursun.',
  Boğa: 'Yavaşla ve bedenine iyi gelen şeylere zaman ayır.',
  İkizler: 'Merak yüksek; bir sohbet sana yeni bir fikir getirebilir.',
  Yengeç: 'Ev ve yakınların ön planda; kendini güvende hissettiren şeyleri besle.',
  Aslan: 'Görünür olmak istersin; yaratıcı bir şeyi paylaşmak için iyi bir gün.',
  Başak: 'Düzen iyi gelir; küçük bir işi bitirmek içini rahatlatır.',
  Terazi: 'İlişkilerde denge arayışı; birini gerçekten dinlemek için iyi bir gün.',
  Akrep: 'Duygular derinleşir; yüzeyin altına bakmaktan çekinme.',
  Yay: 'Ufkunu genişletmek istersin; plansız bir keşfe yer aç.',
  Oğlak: 'Duygularını plana dökmek için iyi bir gün; yarım kalan bir işi bitir.',
  Kova: 'Farklı bakış açılarına açıksın; alışkanlığın dışına çık.',
  Balık: 'Sezgilerin güçlü; sessiz bir an sana cevap getirebilir.',
};

export const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export const AY_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export const T_THEME: Record<string, string> = {
  jupiter: 'Genişleme ve fırsat',
  saturn: 'Sorumluluk ve yapı',
  uranus: 'Ani değişim ve özgürleşme',
  neptune: 'Sezgi ve belirsizlik',
  pluto: 'Derin dönüşüm',
};

export const N_AREA: Record<string, string> = {
  sun: 'kimliğin ve yaşam yönün',
  moon: 'duyguların ve iç dünyan',
  mercury: 'düşüncelerin ve iletişimin',
  venus: 'ilişkilerin ve değerlerin',
  mars: 'enerjin ve hırsın',
  asc: 'dışa dönük imajın',
  mc: 'kariyerin ve toplumdaki yerin',
};

export const A_TONE: Record<string, string> = {
  conjunction: 'yoğunlaşıyor',
  trine: 'akışla destekleniyor',
  sextile: 'fırsatlarla destekleniyor',
  square: 'zorlanarak büyüyor',
  opposition: 'denge arayışına giriyor',
};

// ── Uyum tabloları (index.html'den aktarıldı) ──
export const MODALITIES: Record<string, string> = {
  Koç: 'Kardinal',
  Boğa: 'Sabit',
  İkizler: 'Değişken',
  Yengeç: 'Kardinal',
  Aslan: 'Sabit',
  Başak: 'Değişken',
  Terazi: 'Kardinal',
  Akrep: 'Sabit',
  Yay: 'Değişken',
  Oğlak: 'Kardinal',
  Kova: 'Sabit',
  Balık: 'Değişken',
};

export const EL_COMPAT: Record<string, Record<string, number>> = {
  Ateş: { Ateş: 90, Hava: 85, Toprak: 50, Su: 45 },
  Hava: { Ateş: 85, Hava: 80, Toprak: 55, Su: 60 },
  Toprak: { Ateş: 50, Hava: 55, Toprak: 88, Su: 85 },
  Su: { Ateş: 45, Hava: 60, Toprak: 85, Su: 90 },
};

export const MOD_COMPAT: Record<string, Record<string, number>> = {
  Kardinal: { Kardinal: 65, Sabit: 70, Değişken: 80 },
  Sabit: { Kardinal: 70, Sabit: 60, Değişken: 75 },
  Değişken: { Kardinal: 80, Sabit: 75, Değişken: 70 },
};

export const SYN_DESC: Record<string, Record<string, string>> = {
  'sun-moon': {
    at: 'Güneş enerjin, onun duygusal dünyasını besliyor; birbirinizi tamamlıyorsunuz.',
    trine: 'Güneş ile Ay üçgen: ilişkide doğal bir akış ve duygusal uyum var.',
    sextile: 'Güneş ile Ay altmışlık: birbirinizi desteklemek için iyi bir zemin var.',
    square: 'Güneş ile Ay kare: istekler ile duygular zaman zaman çatışabilir.',
    opposition: 'Güneş ile Ay karşıt: birbirinizi tamamlıyorsunuz ama denge gerekiyor.',
    conjunction: 'Güneş ile Ay kavuşum: birbirinizi derinden tanıdığınızı hissediyorsunuz.',
  },
  'venus-mars': {
    trine: 'Venüs ile Mars üçgen: aranızdaki çekim güçlü ve rahat.',
    sextile: 'Venüs ile Mars altmışlık: aranızdaki çekim doğal ve akıcı.',
    square: 'Venüs ile Mars kare: güçlü bir çekim var, yanında küçük sürtüşmeler de olabilir.',
    opposition: 'Venüs ile Mars karşıt: manyetik bir çekim; ihtiyaçlarınız ise farklı.',
    conjunction: 'Venüs ile Mars kavuşum: tutkulu ve yoğun bir bağ.',
  },
  'sun-sun': {
    trine: 'Güneşleriniz aynı elementte: değerleriniz ve hayata bakışınız benzer.',
    sextile: 'Güneşleriniz altmışlık: birbirinizin büyümesini destekliyorsunuz.',
    square: 'Güneşleriniz kare: birbirinize meydan okuyorsunuz; zorlayıcı ama büyütücü.',
    opposition: 'Güneşleriniz karşıt: farklı kişilikler, birbirini tamamlama imkânıyla.',
    conjunction: 'Aynı Güneş burcu: benzer değerler ve benzer bir hayat yönü.',
  },
  'moon-moon': {
    conjunction: 'Aylarınız kavuşum: duygusal dünyalarınız çok yakın, derin bir anlayış var.',
    trine: 'Aylarınız üçgen: birbirinizin iç dünyasını sezgiyle anlıyorsunuz.',
    sextile: 'Aylarınız altmışlık: duygusal destek kendiliğinden geliyor.',
    square: 'Aylarınız kare: duygusal ihtiyaçlarınız farklı; anlayış gerektirir.',
    opposition: 'Aylarınız karşıt: duygulara farklı tepki veriyorsunuz, ama birbirinizi tamamlayabilirsiniz.',
  },
};

export const COMPAT_TEASERS: ((a: string, b: string, score: number) => string)[] = [
  (a: string, b: string, score: number) =>
    `${a} ve ${b} arasındaki bağ, ilk bakışta göründüğünden ${score > 65 ? 'çok daha' : 'biraz daha'} katmanlı. Element uyumunun ötesinde, Venüs ve Mars bağlantıları ilişkinin asıl dokusunu belirliyor.`,
  (a: string, b: string, score: number) =>
    `İlk bakışta ${score > 70 ? 'güçlü bir uyum' : 'belirgin bir gerilim'} görünüyor; asıl hikâye ise Ay bağlantılarında. İkinizin iç dünyası birbirine nasıl karşılık veriyor?`,
  (a: string, b: string, score: number) =>
    `Bu iki harita arasında ${score > 65 ? 'sıra dışı bir yakınlık' : 'ilginç bir karşıtlık'} var. Derin analiz, birlikte nerede büyüyeceğinizi ve nerede kendiniz kalacağınızı gösteriyor.`,
];
