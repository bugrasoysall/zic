# Zodia — Proje Rehberi

Zodia, Türk kullanıcılara derin kişilik analizi sunan bir astroloji uygulaması (The Pattern'dan ilham). Şu an tek dosyalık bir PWA (`index.html`), GitHub Pages'te yayında. Hedef: Google Play ve App Store.

## Proje sahibi hakkında
- Buğra, kıdemli grafik tasarımcı; yazılım deneyimi yok. Teknik terimleri kısaca açıkla, adımları tek tek ver.
- Tasarım kararları onun: tasarımı değiştiren bir şey yapmadan önce sor, onay almadan uygulama.
- Her değişiklikten sonra telefonda (iPhone 16) nasıl test edeceğini söyle.

## Tasarım sistemi: "Mor Sis" (28 Kasım 2026'da kesinleşti, Arctic Ink'in yerini aldı)
**Ana tasarım kaynağı — Figma:** https://www.figma.com/design/v8sIz2xvL0VzVgMhkFTBil (Zodia — Mor Sis UI)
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
Sarı zemin üstündeki metin her zaman `bg` (`#150A2B`).

**Tipografi**
- Tek aile: **Archivo** (Google Fonts, 400–900, normal ve italik). Genişletilmiş (wdth) varyant kullanma.
- Başlıklar, burç adları, butonlar, aktif sekme: 800–900, **italik**. Gövde ve etiketler: 400–700, düz.
- Ölçek: Güneş burcu adı 64 px (ekranın en büyük öğesi, uzun adlar da sığmalı) · ekran başlığı 28–36 px · bölüm başlığı 18–26 px · gövde 14–15 px · etiket 12–13 px.
- Büyük harfli etiket, butonlarda ok (→) ve noktayla ayrılmış meta satırı kullanma ("14 Mart 1994, 06:45, İstanbul" gibi virgülle yaz).

**Şekil ve yerleşim**
- Ekran yatay boşluğu 20–24 px. Kartlar 28 px, chip'ler 18 px, inputlar 16 px köşe yarıçapı; butonlar ve alt menü tam yuvarlak (pill).
- "Bugün" / öne çıkan blok: sarı zemin, `28px 28px 28px 6px` köşeler (konuşma balonu hissi). Ekranda en fazla bir dolu sarı blok.
- Her şeyi karta bölme: Güneş/Ay/Yükselen gibi gruplar ince `line` çizgilerle ayrılmış satırlar.
- Alt menü: 4 sekme (Harita, Kişilik, Uyum, Döngüler), ikonsuz kelimeler; aktif sekme sarı pill, 900 italik.
- Dokunma alanları en az 44 px. Parıltı/gölge ve gradyan yok.

**İkon:** "Z + Orbital" bu paletle: mor zemin, beyaz Z, sarı yörünge yayı ve nokta (Açılış ekranındaki gibi). Figma'da final çıktıları henüz üretilmedi.

**Reddedilenler:** Arctic Ink (siyah-beyaz + mavi), altın/siyah "Vogue", Cormorant Garamond, DM Sans, Sora.

## Mevcut kod (index.html)
- Mor Sis tasarımında (28 Kasım 2026'da Arctic Ink kaldırıldı; eski hali Git geçmişinde).
- Ekranlar: `s-splash`, `s-welcome`, `s-input`, `s-loading`, `s-dash`; panelde 4 sekme `tab-harita`, `tab-kisilik`, `tab-uyum`, `tab-donguler`. Gezegenler, açılar ve gerçek çark Harita sekmesinin altında ("Tüm haritayı gör").
- Hesaplar motordan gelir: `chartFromInputs()` adaptörü → `ZodiaEngine.computeChart()`. Çark `drawWheel()` (Placidus evleri; Yükselen solda). Harita üstündeki küçük çark B3'teki gibi dekoratiftir.
- Kayıt `localStorage`: `zodia_chart` (yalnızca ad, tarih, saat, şehir; açılışta yeniden hesaplanır) ve `zodia_compat_profiles`.
- Claude API çağrısı kaldırıldı (anahtarsız ve güvensizdi). AI yorumları yol haritası 3. adımda Supabase Edge Function ile gelecek; o zamana kadar "Bugün" ve "Döngüler" metinleri motorun gerçek konumlarından şablonla üretiliyor.

## Hesap motoru (Kasım 2026'da yazıldı)
- `engine/zodia-engine.js` (Astronomy Engine üzerine; `vendor/` içinde). Test: `node engine/test/verify.js`.
- Aşağıdaki 1–5 numaralı hatalar bu motorla giderildi; çark geometrisi hatası da Mor Sis geçişinde düzeltildi.
- Kişisel transitler: `activeTransits`, `upcomingTransits`, `nextRetrograde`, `nextMoonPhase` (Döngüler sekmesi).

## Bilinen kritik hatalar (öncelik sırasıyla; motorla giderildi)
1. **Gezegenler heliosentrik hesaplanıyor.** Merkür–Satürn için ortalama heliosentrik boylam kullanılıyor; astroloji jeosentrik konum ister. Test: 1968–2023 arası tarihlerin ~%85'inde Merkür, ~%74'ünde Venüs Güneş'ten imkânsız uzaklıkta çıkıyor.
2. **Saat dilimi sabit UTC+3** (`toJD(..., hr-3, ...)`). Türkiye 2016 öncesi yaz/kış saati uyguluyordu (kışın UTC+2); 1970'lerde de farklı dönemler var. Yükselen burç bu yüzden kayabiliyor. Tarihe göre doğru ofset uygulanmalı.
3. Ev numaraları ve Rx işaretleri sabit yer tutucu; gerçek hesap yok.
4. Döngü/transit metinleri Mart 2026'ya göre sabit yazılmış; tarihe göre dinamik hesaplanmalı.
5. Ay ve Güneş formülleri kaba; yükselen hesabını doğru zaman ve hassas yıldız zamanıyla doğrula.

## Yol haritası
1. **Hesap motoru:** jeosentrik gezegen konumları (Astronomy Engine — MIT lisansı; Swiss Ephemeris AGPL olduğu için kullanma), gerçek Rx (hıza göre), ev sistemi (Placidus, yüksek enlemde Whole Sign'a düş), tarihe göre Türkiye saat dilimi, dinamik transitler. Bilinen haritalarla doğrula. Motoru UI'dan ayrı bir modül olarak yaz ki taşınabilsin.
2. **Yeni yapı:** Expo (React Native) — iOS, Android ve web tek kod. Mor Sis tasarım sistemini tema dosyasına ve bileşenlere çevir, ekranları canvas'taki referanslara göre kur, harita çarkını detaylandır. Mevcut `index.html` de Mor Sis'te; Expo'ya taşırken ekran yapısı ve metinler oradan alınabilir.
3. **Backend:** Supabase — üyelik, profil senkronu; Claude API çağrıları Supabase Edge Function üzerinden (anahtar asla istemcide olmasın). KVKK metni (doğum verisi kişisel veri).
4. **Farklılaşan içerik:** The Pattern tarzı derin analiz, uyum raporu, zamanlama/döngüler.
5. **Premium ve yayın:** RevenueCat ile abonelik; önce Google Play, sonra App Store.

## Yayın riski: App Store 4.3(b)
Apple, falcılık/astrolojiyi doymuş kategori sayıyor ve "anlamlı derecede farklı" olmayan uygulamaları reddediyor. Bu yüzden önce Google Play. iOS başvurusunda derin analiz, Türkçe kalite ve özgün tasarım öne çıkarılmalı; kahve falı iOS'un ilk sürümünde öne çıkarılmamalı. Ret ihtimaline karşı itiraz metni hazır olsun.
