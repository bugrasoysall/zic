/**
 * Mor Sis tasarım sistemi — tema dosyası.
 *
 * Kaynak: Figma "Zodia — Mor Sis UI" > "Tasarım Sistemi" sayfası
 *   Değişken koleksiyonu: Mor Sis (color/*, radius/*, space/*)
 *   Metin stilleri: Display/*, Heading/*, Body/*, Label/*, Button/*, Nav/*
 * Adlar Figma değişken adlarına göre (color/bg → color.bg). Şu an yalnızca color/bg Figma ile
 * doğrulandı; diğerleri canvas ve index.html ölçülerinden. Figma ile karşılaştırılacak:
 *   Figma `color/bg`  → color.bg
 *   Figma `radius/card` → radius.card
 * Figma'da bir değeri değiştirirsen burada da aynı adı güncelle.
 */

export const color = {
  bg: '#150A2B', // Gece Moru — ekran zemini
  bgDeep: '#0B0518', // Derin Gece — panel açıkken geri çekilen sayfanın arkasında görünen zemin
  surface: '#24134A', // Derin Mor — kartlar, inputlar, alt menü
  line: '#3A2470', // ayırıcı çizgiler, pasif çerçeveler
  text: '#F5F0FF', // ana metin
  textSoft: '#D9CFF5', // uzun gövde metni
  muted: '#BFAAF2', // Lavanta — ikincil metin, etiketler
  accent: '#E6FF2B', // Neon Sarı — ana vurgu
  accent2: '#9D6BFF', // Elektrik Mor — ikinci vurgu
  onAccent: '#150A2B', // sarı zemin üstündeki metin her zaman bg
  accentInk: '#5B2BD9', // Figma color/accent-ink: sarı zemin üstünde ikincil vurgu metni (ör. tarih)
} as const;

export const radius = {
  signCell: 12,
  input: 16,
  chip: 18,
  card: 28,
  pill: 999, // butonlar ve alt menü: tam yuvarlak
} as const;

/** "Bugün" / öne çıkan sarı blok: konuşma balonu köşeleri (28 28 28 6) */
export const highlightCorners = {
  borderTopLeftRadius: 28,
  borderTopRightRadius: 28,
  borderBottomRightRadius: 28,
  borderBottomLeftRadius: 6,
} as const;

export const space = {
  xxs: 4,
  xs: 6,
  s: 8,
  m: 12,
  l: 16,
  xl: 20, // ekran yatay boşluğu (alt sınır)
  xxl: 24, // ekran yatay boşluğu (üst sınır)
  xxxl: 28,
  screenX: 20,
  screenTop: 58,
  screenBottom: 28,
} as const;

/** En küçük dokunma alanı (Apple/Google önerisi) */
export const minTouch = 44;

/**
 * React Native'de "kalın italik" demek yetmez: her ağırlık/italik ayrı bir font dosyası.
 * Bu yüzden her metin stili kendi fontFamily'sini taşır. Dosyalar _layout.tsx'te yüklenir.
 */
export const font = {
  regular: 'Archivo_400Regular',
  medium: 'Archivo_500Medium',
  semibold: 'Archivo_600SemiBold',
  bold: 'Archivo_700Bold',
  boldItalic: 'Archivo_700Bold_Italic',
  extraboldItalic: 'Archivo_800ExtraBold_Italic',
  blackItalic: 'Archivo_900Black_Italic',
} as const;
