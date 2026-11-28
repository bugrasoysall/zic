# Döngü illüstrasyonu — tek dosya çözüm

SVG dosyalarını import etmek yerine, bütün katmanlar `sahneSvg.ts` içinde metin olarak durur ve `react-native-svg`'nin `SvgXml` bileşeniyle çizilir. Ek dönüştürücü (react-native-svg-transformer) ya da metro ayarı gerekmez; Expo Go'da doğrudan çalışır.

- `sahneSvg.ts`: `sahneSvg(gezegen, nokta, grup, faz, uid)` tam SVG metnini döndürür. Yerleşim kuralı (`yerlesim`) aynı dosyada.
- `TransitSahnesi.tsx`: ekran genişliğine sığan hazır bileşen.

Örnek:
    <TransitSahnesi gezegen="saturn" nokta="ay" grup="zorlayici" faz="zirvede" />

Anahtarlar transits.tr.json ile aynı: `saturn.zorlayici.ay` → gezegen, grup, nokta.
Faz değerleri: yaklasiyor, zirvede, cozuluyor.
