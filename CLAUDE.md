# Zic — Proje Rehberi

> Uygulamanın eski adı Zodia'ydı. Depolama anahtarları ve motorun iç adları bilerek eski adla bırakıldı; değiştirme. Marka adı her yerde 'Zic' (büyük harfe çevrilmez; Türkçe büyütme 'ZİC' üretir).

Zic, Türk kullanıcılara derin kişilik analizi sunan bir astroloji uygulaması (The Pattern'dan ilham). Asıl kod Expo uygulaması (`app/`); web sürümü 28 Kasım 2026'dan beri https://bugrasoysall.github.io/zic adresinde yayında (eski tek dosyalık `index.html` artık yayında değil, repoda yedek). 30 Kasım 2026'da depo ve klasör `zodia` → `zic` oldu (GitHub `bugrasoysall/zic`, yerel `~/Documents/GitHub/zic`); eski `/zodia` adresi artık açılmaz. Hedef: önce App Store (her şey hazır olunca), Google Play sonra.

## Proje sahibi hakkında
- Buğra, kıdemli grafik tasarımcı; yazılım deneyimi yok. Teknik terimleri kısaca açıkla, adımları tek tek ver.
- Tasarım kararları onun: tasarımı değiştiren bir şey yapmadan önce sor, onay almadan uygulama.
- Her değişiklikten sonra telefonda (iPhone 16) nasıl test edeceğini söyle.

## Tasarım sistemi: "Mor Sis" (28 Kasım 2026'da kesinleşti, Arctic Ink'in yerini aldı)
**Ana tasarım kaynağı — Figma:** https://www.figma.com/design/v8sIz2xvL0VzVgMhkFTBil (Zic — Mor Sis UI)
- "Tasarım Sistemi" sayfası: `Mor Sis` değişken koleksiyonu (color/*, radius/*, space/*), 14 Archivo metin stili (Display/Sign, Heading/*, Body/*, Label/*, Button/*, Nav/*) ve bileşenler: Button (Primary/Secondary/OnAccent), Chip, NavItem, NavBar, InputField, SignCell.
- "Ekranlar" sayfası: 1 Açılış, 2 Karşılama, 3 Doğum bilgileri, 4 Hesaplanıyor, 5 Harita, 6 Kişilik, 7 Uyum, 8 Döngüler.
- Expo'ya taşırken Figma MCP ile oku (`get_design_context`, `get_variable_defs`); tema dosyasındaki token adlarını Figma değişken adlarıyla eşle. Tasarımdaki metin ve sayılar örnektir, gerçek veri hesap motorundan gelir.
- Keşif arşivi (eski canvas): https://claude.ai/artifact/AXtUEMTbdJcKv3tyRnhi95

**Renkler**
| Token | Hex | Kullanım |
| --- | --- | --- |
| `bg` | `#150A2B` | Gece Moru, ekran zemini |
| `surface` | `#24134A` | Derin Mor, kartlar, inputlar, alt menü |
| `line` | `#3A2470` | Ayırıcı çizgiler, pasif çerçeveler, harita halkaları |
| `text` | `#F5F0FF` | Ana metin |
| `textSoft` | `#D9CFF5` | Uzun gövde metni |
| `muted` | `#BFAAF2` | Lavanta, ikincil metin ve etiketler |
| `accent` | `#E6FF2B` | Neon Sarı, ana vurgu (burç adı, birincil buton, aktif sekme, "Bugün" bloğu) |
| `accent2` | `#9D6BFF` | Elektrik Mor, ikinci vurgu (harita yayları, tarih etiketleri) |
| `accentInk` | `#5B2BD9` | Figma `color/accent-ink`: sarı zemin üstünde ikincil vurgu metni (ör. etkin döngü kartındaki tarih) |
Sarı zemin üstündeki metin her zaman `bg` (`#150A2B`).

**Tipografi**
- Tek aile: **Archivo** (Google Fonts, 400–900, normal ve italik). Genişletilmiş (wdth) varyant kullanma.
- Başlıklar, burç adları, butonlar, aktif sekme: 800–900, **italik**. Gövde ve etiketler: 400–700, düz.
- Ölçek: Güneş burcu adı 64 px (ekranın en büyük öğesi, uzun adlar da sığmalı) · ekran başlığı 28–36 px · bölüm başlığı 18–26 px · gövde 14–15 px · etiket 12–13 px.
- Büyük harfli etiket, butonlarda ok (→) ve noktayla ayrılmış meta satırı kullanma ("14 Mart 1994, 06:45, İstanbul" gibi virgülle yaz).

**Şekil ve yerleşim**
- Ekran yatay boşluğu 20–24 px. Kartlar 28 px, chip'ler 18 px, inputlar 16 px köşe yarıçapı; butonlar ve alt menü tam yuvarlak (pill).
- "Bugün" / öne çıkan blok: sarı zemin, `28px 28px 28px 6px` köşeler (konuşma balonu hissi). Detay sayfalarında tek sarı blok keşif balonudur; diğer vurgu kutuları mor (surface zemin, sarı metin). Liste ekranlarında etkin öğelerin kartları sarı olabilir.
- Detay sayfalarında her şeyi karta bölme; gruplar ince line çizgileriyle ayrılır.
- Liste ekranları kart listesi + ayrı detay sayfası mantığıyla çalışır; bu dil bütün ekranlar için geçerli. Liste kartında sağ alttaki çentik ve ok, kartın detay sayfası açtığını gösterir. Detay sayfalarının içi kartlara bölünmez, ince line çizgileriyle ayrılır.
- Alt menü: 4 sekme (Harita, Kişilik, Uyum, Döngüler), ikonsuz kelimeler; aktif sekme sarı pill, 900 italik.
- Dokunma alanları en az 44 px. Parıltı/gölge ve gradyan yok.
- Hareket: tüm animasyon değerleri src/theme/motion.ts'den gelir; yeni animasyon eklerken oradaki yayları kullan, LayoutAnimation ve sabit süreli Animated kullanma.
  - Paket (30.11.2026): Reanimated 4.7 + Worklets 0.13 + Gesture Handler 3.3. Bileşenler `Basilir` (sayfa açan kartlar basınca içe göçer), `useAcilma`/`AcilirAlan`/`DonenOk` (açılır kartlar), `ArkaSahne` (panel açıkken arka sayfa geri çekilir, zemin `bgDeep`), yaylı `Sheet`, kayan pill'li `NavBar`. Sayfa geçişi kök `_layout.tsx`'te (iOS itme, ekranın her yerinden geri kaydırma); detay sayfalarına ayrıca `animation` verme. Paylaşılan değerlere `.set()` ile yaz (lint kuralı).

**Burç ikonları:** Figma'daki BurcIkon (kalın italik çizgi, ana set; Figma 24:216) ve BurcRozet (Ay ısırığı rozeti, sadece vurgu anlarında; Figma 24:317). Uygulamada burç için Unicode karakter kullanma.
- Kod: `app/src/components/burc/` (`burcSvg.ts` otomatik üretildi, elle düzenleme; `BurcIkon.tsx`; motorun burç adından anahtar `burcOf()`). Boyut: satır ve chip içinde 18–28 px, büyük başlık yanında 56 px.
- Kullanıldığı yerler: Karşılama burç hücreleri (SignCell), Harita Güneş/Ay/Yükselen, Kişilik katman başlıkları ve satırları, Uyum skor paneli. BurcRozet şimdilik yalnız Kişilik'teki Güneş burcu başlığının yanında.

**İkon: "Ay ısırığı" (B2), 28 Kasım 2026'da üretildi.** İtalik kalın Z; sağ üst köşesinden ay gibi bir "ısırık" alınmış, yanında Elektrik Mor (`#9D6BFF`) nokta. Mağaza ikonunda sarı zemin (`#E6FF2B`) üstünde Gece Moru Z; koyu zeminde sarı Z.
- Paket: `~/Desktop/Claude/App Developer/Zodia/zodia-ikon-paketi/` (kaynak SVG'ler, ios, android, web, expo klasörleri; açıklama `BENIOKU.md`).
- Expo'ya bağlandı (`app/assets/`, `app/app.json`): `icon.png`, iOS karanlık mod `icon-dark.png` (paketteki `AppIcon-1024-koyu.png`), Android uyarlanabilir ikon `adaptive-icon.png` + zemin `#E6FF2B` + tek renk `monochrome-icon.png`, açılış görseli `splash-icon.png` zemin `#150A2B`, web `favicon.png`.
- Mağaza ikonları köşesi yuvarlatılmadan ve saydamlık olmadan verilir; köşeleri iOS ve Android keser.
- Uygulama ve site içindeki logo (Açılış ve Karşılama; Expo `Logo` bileşeni ve index.html) 28 Kasım 2026'da Buğra'nın onayıyla bu işarete geçti: `kaynak/zodia-isaret-koyu-zemin-icin.svg` birebir. Eski "Z + Orbital" kullanılmıyor. Sitenin favicon/ana ekran ikonu (paketteki `web/`) henüz bağlı değil.

**Reddedilenler:** Arctic Ink (siyah-beyaz + mavi), altın/siyah "Vogue", Cormorant Garamond, DM Sans, Sora.

## Eski site kodu (index.html, yayında değil)
- 28 Kasım 2026'da yerini Expo web sürümü aldı; referans ve yedek olarak duruyor. Yeni özellik buraya eklenmez.
- Mor Sis tasarımında (28 Kasım 2026'da Arctic Ink kaldırıldı; eski hali Git geçmişinde).
- Ekranlar: `s-splash`, `s-welcome`, `s-input`, `s-loading`, `s-dash`; panelde 4 sekme `tab-harita`, `tab-kisilik`, `tab-uyum`, `tab-donguler`. Gezegenler, açılar ve gerçek çark Harita sekmesinin altında ("Tüm haritayı gör").
- Hesaplar motordan gelir: `chartFromInputs()` adaptörü → `ZodiaEngine.computeChart()`. Çark `drawWheel()` (Placidus evleri; Yükselen solda). Harita üstündeki küçük çark B3'teki gibi dekoratiftir.
- Kayıt `localStorage`: `zodia_chart` (yalnızca ad, tarih, saat, şehir; açılışta yeniden hesaplanır) ve `zodia_compat_profiles`.
- Claude API çağrısı kaldırıldı (anahtarsız ve güvensizdi). AI yorumları yol haritası 3. adımda Supabase Edge Function ile gelecek; o zamana kadar "Bugün" ve "Döngüler" metinleri motorun gerçek konumlarından şablonla üretiliyor.

## Expo uygulaması (`app/`, yol haritası 2. adım, 28 Kasım 2026'da başladı)
- Expo SDK 58, TypeScript, Expo Router. Çalıştırma: `cd app && npx expo start`, iPhone'da Expo Go ile QR okut. Kontrol: `npx tsc --noEmit`, `npx expo lint`, `npm test`.
- **Yayın (web):** `cd app && npm run yayinla` → `expo export --platform web` (app.json `experiments.baseUrl: "/zic"`, `web.output: "single"`) + 404.html ve .nojekyll eklenir, `dist/` içeriği `gh-pages` dalına zorla gönderilir. GitHub Pages kaynağı `gh-pages` dalı (main değil). Önce main'i commit/push et.
- Eski sitenin kayıtları (`zodia_chart`, `zodia_compat_profiles`; `dateV`/`timeV` biçimi) aynı adreste olduğu için `normalizeBirth` ile okunur.
- Ekranlar `app/src/app/` altında (her dosya bir ekran): `index` 1 Açılış (kayıt varsa doğrudan Harita), `karsilama` 2, `dogum-bilgileri` 3, `hesaplaniyor` 4, `(tabs)/harita` 5 (Figma 28:164: doğduğun anın göğü `gokSvg` (yalnız saat biliniyorsa; etiketler `gokKonum`'a göre), üst bar profil + Kişi ekle (Uyum formunu `?ekle=` ile açar) + Haritanın tamamı, Güneş burcun, Büyük üçlü, sarı Bugün (→ `bugun`), Gezegenlerin 2 sütun 8 kart, Dengen (şimdilik bir yere gitmez), Haritanın tamamı (→ `harita-tamami`: çark, gezegen listesi, açılar). Kartlar `/gezegen/[key]` açar (Figma 29:224; `asc` dahil; metin `content/kisilik.tr.json`, Uranüs/Neptün/Plüton için PLANET_INFO ve Güçlü/Gölge gizli; veri `app/src/data/planet-detail.ts`). Paket dosyaları `components/harita/` (harita-svg.ts, harita-metin.ts, gezegenSahne.ts), çentik `components/KartCentik.tsx` (Döngüler'in centikSvg'si)). Panel `(tabs)/_layout.tsx` (Expo Router Tabs + kendi NavBar'ımız; SDK 58'de sekme değişimi `navigateToTab(route.key)`). `kisilik` 6 (Figma 34:232, 29.11.2026): başlık ("Kişiliğin" + Güneş arketip adı `gunes.<burç>.baslik` 40 px + Güneş/Ay/Yükselen etiketleri), sarı Kişisel portren kartı (portre yokken "Portreni oluştur"; şimdilik bir şey yapmaz, portre Supabase Edge Function ile gelecek, istemci Claude API çağırmaz), Seni anlatan sorular (8 kart 2 sütun, katman `sira`; → `/gezegen/[key]?geri=kisilik`, geri düğmesi "‹ Kişilik"), Mizacın (3 ölçek, → `mizac` Figma 35:288), Işık ve gölge etiketleri, Hayatın alanlarında (yatay kaydırılan Aşkta/İşte/Dostlukta → `alan/[id]` Figma 35:331, "Biriyle uyumuna bak" → Uyum). Hesap `app/src/data/kisilik-hesap.ts` (Buğra'nın paketi: mizac, isikGolge, alanlar), haritadan köprü `kisilik-veri.ts`, ikonlar `components/kisilik/kisilik-ikon.ts`, ölçek `components/kisilik/Olcek.tsx`, metinler `content/kisilik.tr.json` + `content/kisilik-ek.tr.json` (DEĞİŞTİRME). Doğum saati yoksa: Yükselen sorusu "Doğum saatin gerekiyor" (dokununca Doğum bilgileri), Mizaç Yükselen'siz, İşte → Güneş, Dostlukta → Ay. Eski uzun katman metinleri ve açılır satırlar kaldırıldı (`personality.ts` yalnız tipler için duruyor). `uyum` 7 (Figma 36:292, 29.11.2026): başlık + kişi ekle ikonu, Kişilerin (skora göre azalan, en yüksek skorlu kart sarı; kart: skor halkası, baş harf, Güneş/Ay, en güçlü bağ), kesik çizgili Birini ekle, Burçlar arası → `uyum/hizli` (Figma 39:334). Kart → `uyum/[ad]` rapor (Figma 38:328: Venn, element çifti metni, 3 kategori, güçlendirenler/özen isteyenler, Gezegen bağlantıları → `uyum/[ad]/baglantilar`, Birlikte sorun, Premium yalnız görünüm; "···" Düzenle (`/uyum?duzenle=<ad>&t=`) ve Sil (onaylı, `data/use-people.ts` confirmRemove)). Kişi ekleme formu Figma'da yok, Uyum listesinde açılır (`?ekle=` Harita ve Hızlı uyumdan). Hesap `app/src/data/compat.ts` (Duygusal bağ = Ay, İletişim = Merkür, Tutku = Venüs–Mars; `baglantilar` kişisel gezegen açıları, `EL_COMPAT` element kimlikleriyle dışa aktarılır), metin/yardımcılar `data/uyum-hesap.ts` + `content/uyum.tr.json` (Buğra'nın paketi, DEĞİŞTİRME), görseller `components/uyum/uyum-svg.ts`; kişiler AsyncStorage `zodia_compat_profiles`. `donguler` 8 (Figma 22:86, kart bileşeni DonguKarti 21:112): "Şu an etkin" sarı kartlar ve "Yaklaşan" soluk mor kartlar (ayrım motorun `status`'undan); kartta geri sayım halkası (ilerleme `progress`), başlık, tarih aralığı, tek satır açıklama, sağ altta çentik + ok; dokununca `dongu/[id]` detay sayfası (Figma 23:164 üst, 23:241 alt): TransitSahnesi, gezegen etiketi, başlık, üç sayı (kaldı, faz, tam açı anı), zaman çizelgesi, tema; Ne için uygun, Nelere dikkat, Tam açı anları dalgası, mor Kendine sor, Premium kutusu (şimdilik yalnız görünüm). Aşağı kaydırınca üstte geri + başlık şeridi. Çizimler `components/donguler/dongu-svg.ts`, metinler `dongu-metin.ts` (Buğra'nın paketi; SvgXml ile).
- Veri `app/src/data/`: `time.ts` (seçici ↔ metin dönüşümü UTC çerçevesinde; saat dilimi yalnız motorda, test `npm test`), `transits.ts` (Döngüler metin eşlemesi), `cities.ts` (Buğra'nın paketi, 29.11.2026: TURKIYE 81 il + plaka, DUNYA 117 yurt dışı şehri + IANA `tz`; `sehirEtiketi` "Köln, Almanya", `sehirAra`; eski "Istanbul"/"Other" anahtarları geçerli), `saat-dilimi.ts` (67 dilimin 1910–2040 geçişleri, `yerelOfset`), `birth-girdi.ts` (saf kısım: BirthInfo, birthLine, normalizeBirth, `chartInput`: şehirde tz varsa `utcOffsetMinutes` verir, Türkiye'de motor kuralı; test `test/sehir.test.ts`), `birth.ts` (chartFromBirth, AsyncStorage `zodia_chart`; birth-girdi ve cities'i yeniden dışa verir). Şehir seçimi `CityField`: arama + Türkiye (sağda plaka) ve Yurt dışı (ülke ara başlıkları, sağda ülke) bölümleri, `content.ts` (index.html'den aktarılan metin tabloları: SD, PLANET_INFO, MOON_DAY, ekler), `reading.ts` (açılar, Bugün metni, derece biçimi), `use-birth-chart.ts`.
- Tema: `app/src/theme/tokens.ts` (color/radius/space) ve `typography.ts` (metin stilleri: `Display/Sign`, `Heading/L`...). Figma adlarıyla eşleşmesi henüz doğrulanmadı (yalnızca `color/bg` okundu); Figma sınırı açılınca `get_variable_defs` ile kontrol et. RN'de her ağırlık/italik ayrı font dosyası; `font.*` kullan.
- Bileşenler `app/src/components/`: Button (Primary/Secondary/OnAccent), Chip, NavItem, NavBar, InputField, SignCell; ayrıca Logo, StarField, AppText, BackButton, Sheet (alttan panel, Figma'da yok), DateTimeField, CityField, OrbitLoader, DecoWheel/ChartWheel.
- Motor kopyalanmadı: `app/src/engine/index.ts` kökteki `engine/zodia-engine.js`'i `require` eder (index.html ile tek kopya). `metro.config.js` bu yüzden `engine/` ve `vendor/` klasörlerini izler.
- Figma MCP Starter planında günlük çağrı sınırı düşük; sınır dolunca canvas dosyaları (keşif arşivi) yedek referanstır. Bileşen ölçüleri şimdilik canvas + index.html'den alındı; sınır açılınca Figma ile karşılaştırılacak.

## Oturum (30.11.2026, Buğra'nın paketi)
- Harita üst barı HizliMenu (Figma 54:865): Kişi ekle, Haritanın tamamı, Çıkış yap; zil Supabase ile gelecek. Kullanıcı adı kuralları data/kullanici-adi.ts.
- Doğum bilgileri formunda "Kullanıcı adın" (Figma 4:69): addan öneri, `BirthInfo.kullaniciAdi` (normalizeBirth korur); Harita profilinde @ olmadan gösterilir. Çıkış `data/oturum.ts` (`zodia_` ile başlayan kayıtları siler → Karşılama; web'de tarayıcı onayı), önbellekler `data/onbellek.ts`. Seçici alanlar ve Sheet açılırken klavye kapatılır (panel kapanınca iOS odağı yazı alanına geri vermesin).
- Expo Go kayıtları slug'a göre tutar; slug "zic"ten sonra değişmeyecek.

## Supabase: hesap ve arkadaşlar (30.11.2026, zic-hesap-paketi)
- Hesap isteğe bağlı; harita hesapsız çalışır. Giriş yalnız e-posta koduyla (6 hane); Apple ve Google butonları "Yakında".
- **Kurulum:** `supabase/` repo kökünde (`npx supabase init`). Göçler `supabase/migrations/`: `20261130000000_hesap_arkadas.sql` (paket, DEĞİŞTİRME) ve `20261130000100_engellediklerim.sql` (Engellediklerin listesi için `engellediklerim()`; engellenen kişinin profili RLS yüzünden görünmediği için eklendi). `supabase link` ve `db push` şifre ister, Buğra Terminal'de çalıştırır; Code çalıştırmaz.
- **Tablolar:** `profiller` (kullanıcı adı citext, görünen ad), `ayrilmis_adlar`, `dogum_bilgileri` (yalnız sahibi), `haritalar` (hesaplanmış konumlar + özet; arkadaşlar görür, doğum tarihi yok), `arkadasliklar` (bekliyor/kabul, çift başına tek kayıt), `engeller`, `sikayetler`, `bildirimler` (istek/kabul). Hepsinde RLS açık.
- **Fonksiyonlar (rpc):** `kullanici_adi_bos`, `profil_kaydet` (ad yalnız buradan değişir), `kullanici_ara`, `istek_gonder` (karşı taraf istemişse kabul), `istek_yanitla`, `arkadasligi_bitir`, `engelle`, `hesabi_sil`, `engellediklerim`.
- **.env:** `app/.env` (gitignore'da, commit edilmez): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (publishable/anon; istemciye gömülmek için tasarlanmış). service_role anahtarı hiçbir yere yazılmaz; anahtarlar sohbete yazılmaz. `.env` değişince Expo `-c` ile yeniden başlatılır. Anahtar yoksa `supabaseHazir` false: giriş butonları "Hesap şu an kullanılamıyor" der.
- **Panel ayarları (Buğra, bir kez):** Authentication → Emails → Templates: "Magic Link" ve "Confirm signup" konusu `Zic giriş kodun`, içerik `{{ .Token }}` kodlu şablon (BENIOKU). Email sağlayıcısı açık, OTP uzunluğu 6. Yayından önce kendi SMTP'miz bağlanacak.
- **Kod:** `data/supabase.ts` (istemci), `data/hesap.ts` (giriş, profil, haritayiPaylas, çıkış, hesap silme), `data/arkadas.ts` (arama, istekler, bildirimler, arkadaş haritaları, davet metni; `ZIC_ALAN_ADI` alan adı alınınca doldurulur) — üçü paketten. Uygulama tarafı: `data/giris-akisi.ts` (`giriseBasla(geriYazisi, hedef?)`, `girisiBitir`: giriş ekranlarını kapatır, yerel doğum bilgisi yoksa hesaptan getirir; `haritayiSessizcePaylas`), `data/arkadaslar.ts` (`useArkadaslar`, arkadaş önbelleği, `engellediklerim`), `data/use-uyum-kisisi.ts`, `data/onay.ts` (web uyumlu onay/bilgi pencereleri, "2 gün önce"), `data/oturum.ts` (`cikisYap` oturuma göre metin; `hesabimiSil` iki aşamalı onay).
- **Ekranlar (Figma, Ekranlar sayfası):** 9 Hesap 48:407 → `app/hesap/index.tsx`; 9b E-posta 62:656 → `hesap/eposta.tsx`; 9c Giriş kodu 62:672 → `hesap/kod.tsx` (tek gizli yazı alanı, iOS kodu önerir, 60 sn sayaç); 9a Kullanıcı adı 48:428 → `hesap/kullanici-adi.tsx` (`?degistir=1` Profilin'den); 10 Kişi ekle paneli 48:462 → `components/hesap/KisiEklePaneli.tsx`; 10a 49:451 → `app/arkadas-bul.tsx`; 10b 49:492 → `app/bildirimler.tsx`; 10c 49:534 → `app/profil.tsx` (QR `react-native-qrcode-svg`, kopyala `expo-clipboard`; "Doğum bilgilerini düzenle" satırı Figma'da yok, eklendi); Engellediklerin → `app/engellediklerin.tsx` (Figma'da yok); 10d 49:806 → `components/hesap/KisiMenusu.tsx`; davet bağlantısı `zic://u/<ad>` → `app/u/[ad].tsx` (Expo Go'da şema çalışmaz). Ortak parçalar `components/hesap/HesapUi.tsx`, ikonlar `hesap-ikon.ts`.
- **Bağlantılar:** Karşılama'da Giriş yap / Üye ol; Harita avatarı girişsizse 9, girişliyse 10c; hızlı menüde oturum açıkken zil (Bildirimler, rozet = okunmamış; Harita odaklanınca ve uygulama öne gelince yenilenir). Uyum'da kişi ekle ikonu, "Birini ekle" ve Harita'dan `?ekle=` Kişi ekle panelini açar; "Bilgileri elle gir" eski formu. Arkadaşlar Uyum listesinde elle eklenenlerle skora göre sıralanır, kartta küçük "@ad"; rapor adresi `/uyum/@<kullanıcı adı>` (uyum `compatHarita` ile paylaşılan haritadan). Doğum bilgileri her kaydedildiğinde oturum açıksa harita hesaba yazılır.

## Keşif bloğu (30.11.2026, Buğra'nın paketi)
- "Senin haritanda fark ettiklerimiz": haritada herkeste olmayan ayrıntıları bulur, nadirlik puanı 60 ve üstündeyse sarı balon (Figma KesifBalon 46:360), sonraki iki bulgu satır (KesifSatiri 46:364, dokununca açıklama açılır). Bulgu yoksa blok görünmez; saat bilinmiyorsa ev/Yükselen bulguları üretilmez.
- Kod: `app/src/data/kesif.ts` (kesifBlok, uyumKesifBlok, donguKesifBlok), `kesif-metin.ts`, `components/KesifBlok.tsx`.
- Yerler: Mizaç (özetin altı), Gezegen detayı (Burç/Ev/Derece kutucuklarının altı; Yükselen sayfasında yok), Hayat alanı (metnin altı), Uyum raporu (kimlik bölümünün altı), Döngü detayı (üç sayının altı). "Kendine sor", "Sana bir ipucu", "Birlikte sorun" mor.

## Döngü illüstrasyon sistemi (28 Kasım 2026, onaylı)
- Yön: **ruh hâli peyzajı.** Döngü detay ekranının üstünde 390×400 tuvallik sahne; ekran genişliğine orantılı ölçeklenir, alt kenarı ekran zeminine (`bg`) karışır.
- **Gezegenler kendi gerçek renginde** gökyüzünde (Jüpiter, Satürn, Uranüs, Neptün, Plüton, Mars). **Doğum noktası her zaman sarı** (`accent`) ve manzaranın parçası: Güneş doğan güneş, Ay hilal, Yükselen eşik, MC zirve, Merkür patika, Venüs çiçek, Mars ateş. Sarı yalnız kullanıcının doğum noktasında.
- **Açı çizgisi yok.** Açı gezegenin yerinden okunur: kavuşumda öğenin üstünde, zorlayıcıda karşı köşede, destekleyicide çapraz yakında.
- **Faz = ışık:** yaklaşıyor şafak, zirvede gece, çözülüyor alacakaranlık.
- Gradyan/parıltı yok; hacim sağ altta düz renkli gölge hilaliyle, ışık sol üstten. Gezegen manzaraya ve sol üstteki geri butonuna değmez.
- Kod (29.11.2026, Buğra'nın verdiği tek dosya çözüm): `app/src/components/donguler/sahneSvg.ts` (katmanlar metin olarak + `yerlesim()`) ve `TransitSahnesi.tsx` (SvgXml). Bu iki dosyanın içeriği DEĞİŞTİRİLMEZ. Değerler transit anahtarından (`saturn.zorlayici.ay` → gezegen, grup, nokta) ve dönemin fazından; her ekran `uid` ile benzersiz clipPath kimliği verir. Detay ekranı `app/src/app/dongu/[id].tsx`. Eski `assets/illustrasyon` sistemi kaldırıldı (Git geçmişinde).

## Hesap motoru (Kasım 2026'da yazıldı)
- `engine/zodia-engine.js` (Astronomy Engine üzerine; `vendor/` içinde). Test: `node engine/test/verify.js`.
- Aşağıdaki 1–5 numaralı hatalar bu motorla giderildi; çark geometrisi hatası da Mor Sis geçişinde düzeltildi.
- Kişisel transitler: `transitPeriods(chart, date)` Expo Döngüler sekmesinin kaynağı (28.11.2026). Kurallar motorda `TRANSIT_RULES`: transit Jüpiter, Satürn, Uranüs, Neptün, Plüton, Mars; noktalar Güneş, Ay, Yükselen, MC, Merkür, Venüs, Mars; gruplar kavuşum 0°, zorlayıcı 90/180°, destekleyici 60/120°; orblar Buğra'nın seçtiği "dengeli" set (yavaş: 3/2/1,5°, Mars 1°); 18 ay ufuk; geri hareketle aynı açı tek dönem; faz yaklasiyor/zirvede/cozuluyor (zirve = orb/3 içi + ilk–son tam açı arası); güç puanı = gezegen × grup × nokta ağırlığı × yakınlık. Etkin = şu an orb içinde ya da ilk tam açı geçmiş. Test: `node engine/test/verify-transits.js` (JPL Horizons ile; `--fetch` referansı yeniler). Eski `activeTransits`/`upcomingTransits` yalnız index.html'de.
- Premium analiz paketi (29.11.2026, plan dokümanı https://claude.ai/artifact/Uto33UnryaZNgSP4Ud14Zt): `analizPaketi(chart)` → `{ zamanBiliniyor, yerlesimler, acilar, denge }`. 10 gezegen + saat biliniyorsa asc/mc; orblar Güneş/Ay 8°, Merkür/Venüs/Mars 6°, Jüpiter/Satürn 5°, dış gezegenler 4°, asc/mc 5° (iki noktanın küçüğü); güç = 1 − orb/izin; en güçlü 12 açı; kuşak açıları (Uranüs/Neptün/Plüton kendi aralarında) ve asc–mc yok; denge 10 gezegen + Yükselen. İsim, tarih, saat, şehir, koordinat pakette yok. TS: `app/src/engine/index.ts` (`analizPaketi`, `AnalizPaketi`). Test: `node engine/test/verify-paket.js`. Premium dışındaki ekranlar hâlâ `reading.ts` `natalAspects` kullanır.
- Kişilik metinleri: `content/kisilik.tr.json` (1.0.0: 8 katman, 96 metin) ve `content/kisilik-ek.tr.json` (1.0.0: hayat alanları 36 metin, mizaç ölçekleri, ışık/gölge kuralı, portre kartı).
- Transit metinleri: `content/transits.tr.json` (126 metin, Buğra onaylı, astrolog kontrolü bekliyor). DEĞİŞTİRME. Anahtar `gezegen.grup.nokta` (neptun, pluton, gunes, ay, yukselen, merkur…); eşleme `app/src/data/transits.ts`. JSON'da orb yok; orblar motorda.

## Bilinen kritik hatalar (hepsi motorla giderildi; motor testleri geçiyor)
1. **Giderildi.** **Gezegenler heliosentrik hesaplanıyor.** Merkür–Satürn için ortalama heliosentrik boylam kullanılıyor; astroloji jeosentrik konum ister. Test: 1968–2023 arası tarihlerin ~%85'inde Merkür, ~%74'ünde Venüs Güneş'ten imkânsız uzaklıkta çıkıyor.
2. **Giderildi.** **Saat dilimi sabit UTC+3** (`toJD(..., hr-3, ...)`). Türkiye 2016 öncesi yaz/kış saati uyguluyordu (kışın UTC+2); 1970'lerde de farklı dönemler var. Yükselen burç bu yüzden kayabiliyor. Tarihe göre doğru ofset uygulanmalı.
3. **Giderildi.** Ev numaraları ve Rx işaretleri sabit yer tutucu; gerçek hesap yok.
4. **Giderildi.** Döngü/transit metinleri Mart 2026'ya göre sabit yazılmış; tarihe göre dinamik hesaplanmalı.
5. **Giderildi.** Ay ve Güneş formülleri kaba; yükselen hesabını doğru zaman ve hassas yıldız zamanıyla doğrula.

## Yol haritası
1. **Hesap motoru:** jeosentrik gezegen konumları (Astronomy Engine — MIT lisansı; Swiss Ephemeris AGPL olduğu için kullanma), gerçek Rx (hıza göre), ev sistemi (Placidus, yüksek enlemde Whole Sign'a düş), tarihe göre Türkiye saat dilimi, dinamik transitler. Bilinen haritalarla doğrula. Motoru UI'dan ayrı bir modül olarak yaz ki taşınabilsin.
2. **Yeni yapı:** Expo (React Native) — iOS, Android ve web tek kod. Mor Sis tasarım sistemini tema dosyasına ve bileşenlere çevir, ekranları Figma dosyasındaki ekranlara göre kur, harita çarkını detaylandır. Mevcut `index.html` de Mor Sis'te; Expo'ya taşırken ekran yapısı ve metinler oradan alınabilir.
3. **Backend:** Supabase — üyelik, profil senkronu; Claude API çağrıları Supabase Edge Function üzerinden (anahtar asla istemcide olmasın). KVKK metni (doğum verisi kişisel veri).
4. **Farklılaşan içerik:** The Pattern tarzı derin analiz, uyum raporu, zamanlama/döngüler.
5. **Premium ve yayın:** RevenueCat ile abonelik. Önce App Store, her şey hazır olunca. Google Play sonra.

## Yayın riski: App Store 4.3(b)
Apple, falcılık/astrolojiyi doymuş kategori sayıyor ve "anlamlı derecede farklı" olmayan uygulamaları reddediyor. Yayın sırası: önce App Store, her şey hazır olunca. Google Play sonra. iOS başvurusunda derin analiz, Türkçe kalite ve özgün tasarım öne çıkarılmalı; kahve falı iOS'un ilk sürümünde öne çıkarılmamalı. Ret ihtimaline karşı itiraz metni hazır olsun.
