# Zodia hesap motoru

Arayüzden bağımsız astroloji hesap modülü. `index.html` bunu `<script>` ile yükler; Expo'ya geçince aynı dosya `import`/`require` ile kullanılabilir (bağımlılık olarak `npm install astronomy-engine`).

## Dosyalar
- `zodia-engine.js`: motorun kendisi
- `../vendor/astronomy.browser.min.js`: Astronomy Engine 2.1.19 (MIT lisansı, Don Cross)
- `test/verify.js`: çevrimdışı doğrulama testi (`node engine/test/verify.js`)
- `test/verify-transits.js`: transit dönemleri testi, JPL Horizons referansıyla (`--fetch` ile yenilenir)
- `test/fetch-horizons.js`: NASA JPL Horizons'tan referans veri çeker (`test/fixtures/horizons.json`)

## Kullanım
```js
const chart = ZodiaEngine.computeChart({
  year: 1994, month: 3, day: 14, hour: 6, minute: 45,   // doğum yerinin yerel saati
  lat: 41.0082, lon: 28.9784,                            // İstanbul
  // utcOffsetMinutes: 60  → Türkiye dışı doğumlar için; verilmezse tarihe göre Türkiye saati
});
chart.bodies.mercury   // { lon, sign, degree, speed, retrograde, house, ... }
chart.angles.asc       // yükselen;  chart.angles.mc → tepe noktası
chart.houses           // { system: 'placidus' | 'whole-sign', cusps: [12 boylam] }

ZodiaEngine.currentCycles(new Date())  // Güneş, Jüpiter, Satürn, Kuzey Düğüm: burç, giriş/çıkış tarihi, ilerleme
ZodiaEngine.transitPeriods(chart, new Date())  // 18 aylık transit dönemleri: faz, tam açı tarihleri, güç puanı (kurallar TRANSIT_RULES)
```

## Doğruluk (son test)
- Gezegenler: NASA JPL Horizons'a göre 1930–2030 arası 40 rastgele anda en büyük fark 18 yay saniyesi
- Yükselen, MC, Placidus: bağımsız ufuk hesabıyla 200 haritada tutarlı
- Türkiye saat dilimi: IANA tzdata 2026e (1978–84 kalıcı +3, 1983 yazı +4, 2016 sonrası kalıcı +3 dahil)
- Transit tam açı anları: 14.03.1994 İstanbul haritası, 49 yavaş gezegen tam açısı Horizons'a göre en çok 12" sapma
- Gece yarısı saatleri (00:05, 00:50, 23:50) × 2016 öncesi yaz/kış tarihleri: 33 durum ICU saat dilimi veritabanıyla aynı
