# Zodia — Proje Rehberi

Zodia, Türk kullanıcılara derin kişilik analizi sunan bir astroloji uygulaması (The Pattern'dan ilham). Şu an tek dosyalık bir PWA (`index.html`), GitHub Pages'te yayında. Hedef: Google Play ve App Store.

## Proje sahibi hakkında
- Buğra, kıdemli grafik tasarımcı; yazılım deneyimi yok. Teknik terimleri kısaca açıkla, adımları tek tek ver.
- Tasarım kararları onun: tasarımı değiştiren bir şey yapmadan önce sor, onay almadan uygulama.
- Her değişiklikten sonra telefonda (iPhone 16) nasıl test edeceğini söyle.

## Tasarım sistemi: "Arctic Ink" (kesinleşti)
- Palet: `#0F0F0F` siyah, gri tonları, beyaz zemin. Tek aksan: mavi `#5B7FFF`.
- Font: yalnızca DM Sans (300 / 400 / 500); hiyerarşi ağırlıkla kurulur.
- Kart yarıçapı 14 px, input 10 px, kenarlık 0.5 px.
- 12 burç için özel geometrik SVG semboller.
- Reddedilenler: altın/siyah "Vogue" yönü, Cormorant Garamond, italik logo.
- İkon konsepti: "Z + Orbital" (siyah zemin, Z, yörüngede gezegenler, mavi nokta). Figma'da henüz üretilmedi.

## Mevcut kod (index.html)
- Ekranlar: `s-splash`, `s-welcome`, `s-input`, `s-loading`, `s-dash` (alt nav 4 alan; Gezegenler, Harita'nın içinde).
- Hesaplar `calculate()` ve `sunL/moonL/ascL/mL/vL/maL/jL/sL` fonksiyonlarında.
- Kayıt `localStorage` (`zodia_chart`); uyum profilleri de orada.
- `callClaude()` tarayıcıdan anahtarsız çağırıyor; çalışmıyor ve bu haliyle güvenli değil.

## Hesap motoru (Kasım 2026'da yazıldı)
- `engine/zodia-engine.js` (Astronomy Engine üzerine; `vendor/` içinde). Test: `node engine/test/verify.js`.
- Aşağıdaki 1–5 numaralı hatalar bu motorla giderildi. Açık kalan: harita çarkı (`drawChart`) çizim geometrisi tutarsız (ev çizgileri ile gezegenler 90° kaymış, Placidus evleri çizilmiyor); tasarım kararı gerektiriyor.

## Bilinen kritik hatalar (öncelik sırasıyla; motorla giderildi)
1. **Gezegenler heliosentrik hesaplanıyor.** Merkür–Satürn için ortalama heliosentrik boylam kullanılıyor; astroloji jeosentrik konum ister. Test: 1968–2023 arası tarihlerin ~%85'inde Merkür, ~%74'ünde Venüs Güneş'ten imkânsız uzaklıkta çıkıyor.
2. **Saat dilimi sabit UTC+3** (`toJD(..., hr-3, ...)`). Türkiye 2016 öncesi yaz/kış saati uyguluyordu (kışın UTC+2); 1970'lerde de farklı dönemler var. Yükselen burç bu yüzden kayabiliyor. Tarihe göre doğru ofset uygulanmalı.
3. Ev numaraları ve Rx işaretleri sabit yer tutucu; gerçek hesap yok.
4. Döngü/transit metinleri Mart 2026'ya göre sabit yazılmış; tarihe göre dinamik hesaplanmalı.
5. Ay ve Güneş formülleri kaba; yükselen hesabını doğru zaman ve hassas yıldız zamanıyla doğrula.

## Yol haritası
1. **Hesap motoru:** jeosentrik gezegen konumları (Astronomy Engine — MIT lisansı; Swiss Ephemeris AGPL olduğu için kullanma), gerçek Rx (hıza göre), ev sistemi (Placidus, yüksek enlemde Whole Sign'a düş), tarihe göre Türkiye saat dilimi, dinamik transitler. Bilinen haritalarla doğrula. Motoru UI'dan ayrı bir modül olarak yaz ki taşınabilsin.
2. **Yeni yapı:** Expo (React Native) — iOS, Android ve web tek kod. Arctic Ink'i bileşen sistemine çevir, mevcut ekran akışını taşı, harita çarkını detaylandır.
3. **Backend:** Supabase — üyelik, profil senkronu; Claude API çağrıları Supabase Edge Function üzerinden (anahtar asla istemcide olmasın). KVKK metni (doğum verisi kişisel veri).
4. **Farklılaşan içerik:** The Pattern tarzı derin analiz, uyum raporu, zamanlama/döngüler.
5. **Premium ve yayın:** RevenueCat ile abonelik; önce Google Play, sonra App Store.

## Yayın riski: App Store 4.3(b)
Apple, falcılık/astrolojiyi doymuş kategori sayıyor ve "anlamlı derecede farklı" olmayan uygulamaları reddediyor. Bu yüzden önce Google Play. iOS başvurusunda derin analiz, Türkçe kalite ve özgün tasarım öne çıkarılmalı; kahve falı iOS'un ilk sürümünde öne çıkarılmamalı. Ret ihtimaline karşı itiraz metni hazır olsun.
