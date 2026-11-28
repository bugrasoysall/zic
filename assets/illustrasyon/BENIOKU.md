# Zodia — Döngü detay illüstrasyonları

Onaylanan yön (28 Kasım 2026): **ruh hâli peyzajı**. Her transit ekranının üstünde 390×400'lük bir sahne var:

- **Gökyüzü:** transit gezegen, kendi gerçek renginde (Jüpiter, Satürn, Uranüs, Neptün, Plüton, Mars).
- **Manzara:** doğum noktası, her zaman neon sarı (#E6FF2B). Güneş doğan güneş, Ay alçak hilal, Yükselen bir eşik, MC bir zirve, Merkür bir patika, Venüs bir çiçek, Mars ateş.
- **Işık:** dönemin fazı. Yaklaşıyor = şafak, Zirvede = gece, Çözülüyor = alacakaranlık.
- Açı çizgisi yok. Açı, gezegenin yerinden okunur: kavuşumda öğenin tam üstünde, zorlayıcıda karşı köşede, destekleyicide çapraz yakında.

6 gezegen × 7 nokta × 3 açı grubu = 126 sahne, hepsi katmanlardan otomatik kurulur. Elle çizilmiş 126 ayrı görsel yok.

## Klasörler

**figma/** — Figma'ya sürükle bırak; düzenlenebilir vektör olarak açılır.
- `sahne-*.svg`: onaylanan 4 örnek sahne.
- `matris-kavusum.svg`, `matris-zorlayici.svg`, `matris-destekleyici.svg`: 42'şer sahne (satırlar gezegen: Jüpiter, Satürn, Uranüs, Neptün, Plüton, Mars; sütunlar nokta: Güneş, Ay, Yükselen, MC, Merkür, Venüs, Mars).

**onizleme/** — matrislerin PNG hâli, hızlı kontrol için.

**expo/** — uygulamanın kullanacağı katmanlar.
- `faz/` safak, gece, alacakaranlik (390×400, gökyüzü + yıldızlar).
- `zemin/` tepe-arka, tepe-on (390×400).
- `manzara/` 7 öğe, 390×400 tuvalde kendi yerinde çizili.
- `gezegen/` 6 gezegen; (0,0) merkezli, yarıçap 100, viewBox -240 -240 480 480.
- `yerlesim.ts` gezegenin x, y ve yarıçapını hesaplayan fonksiyon.
- `sahneler.json` 126 sahnenin hazır değerleri (anahtar transits.tr.json ile aynı: `saturn.zorlayici.ay`).
- `yerlesim.json` katman sırası ve kuralların açıklaması.

## Sahne nasıl kurulur (sırayla)

1. `faz/<faz>.svg`
2. Gezegen: `gezegen/<ad>.svg`, merkez (x, y), ölçek yaricap/100
3. Manzara öğesi, katmanı `arka` ise
4. `zemin/tepe-arka.svg`
5. Manzara öğesi, katmanı `orta` ise
6. `zemin/tepe-on.svg`
7. Manzara öğesi, katmanı `on` ise

Tuvalin altı ekran zeminine (#150A2B) karışır; altına metin bloğu gelir.

## Kurallar

- Gezegen hiçbir zaman manzara öğesine ya da sol üstteki geri butonuna değmez. Sol taraftaki öğelerde (Güneş, Ay, Yükselen) kavuşum gezegeni bu yüzden daha küçük çizilir.
- Gradyan ve parıltı yok. Gezegenlerdeki hacim, sağ altta düz renkli gölge hilaliyle verilir; ışık hep sol üstten gelir.
- Sarı yalnızca kullanıcıya ait doğum noktasında kullanılır.
- Aynı ekranda birden fazla gezegen SVG'si gösterilirse (ör. liste küçük resimleri) SVG içindeki `clipPath` kimliklerini benzersiz yap.
