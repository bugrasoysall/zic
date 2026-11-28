/**
 * Mor Sis metin stilleri (Figma'daki 14 Archivo stili).
 * Kural: başlıklar, burç adları, butonlar, aktif sekme 800–900 italik;
 * gövde ve etiketler 400–700 düz. Büyük harfli etiket yok.
 */
import type { TextStyle } from 'react-native';
import { font } from './tokens';

const s = (fontFamily: string, fontSize: number, lineHeight: number, letterSpacing = 0): TextStyle => ({
  fontFamily,
  fontSize,
  lineHeight,
  letterSpacing,
});

export const type = {
  // Display
  'Display/Sign': s(font.blackItalic, 64, 66, -1.28), // Güneş burcu adı, ekranın en büyük öğesi
  'Display/Brand': s(font.blackItalic, 56, 60, -1.12), // Açılış ekranındaki "Zodia"

  // Heading
  'Heading/XL': s(font.blackItalic, 36, 38, -0.72), // karşılama başlığı
  'Heading/L': s(font.blackItalic, 28, 31, -0.28), // ekran başlığı
  'Heading/M': s(font.blackItalic, 26, 29, -0.26), // sarı blok başlığı
  'Heading/S': s(font.blackItalic, 18, 22), // bölüm başlığı ("Sırada")
  'Heading/XS': s(font.extraboldItalic, 16, 20), // satır başlığı

  // Body
  'Body/L': s(font.regular, 15, 22), // giriş paragrafı
  'Body/M': s(font.medium, 14, 21), // uzun gövde
  'Body/S': s(font.regular, 13, 19), // açıklama, ipucu

  // Label
  'Label/M': s(font.bold, 13, 16), // input etiketi
  'Label/S': s(font.regular, 12, 16), // küçük ikincil metin

  // Button
  'Button/L': s(font.blackItalic, 17, 20), // birincil buton
  'Button/M': s(font.bold, 14, 17), // ikincil buton

  // Nav
  'Nav/Default': s(font.semibold, 13, 16),
  'Nav/Active': s(font.blackItalic, 14, 17),
} satisfies Record<string, TextStyle>;

export type TypeName = keyof typeof type;
