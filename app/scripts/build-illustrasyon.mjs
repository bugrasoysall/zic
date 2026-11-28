// Döngü illüstrasyon katmanlarını assets/illustrasyon/expo/*.svg dosyalarından koda aktarır.
// Kaynak her zaman assets/ klasörüdür; SVG değişirse:  cd app && npm run illustrasyon
// Çıktı: src/illustration/layers.ts (dış <svg> etiketi atılmış iç içerik, katman başına bir metin)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, '../../assets/illustrasyon/expo');
const OUT = path.resolve(here, '../src/illustration/layers.ts');

export function inner(svg) {
  const m = svg.match(/<svg[^>]*>([\s\S]*)<\/svg>\s*$/);
  if (!m) throw new Error('SVG okunamadı');
  return m[1].trim();
}

export function build() {
  const groups = { faz: 'FAZ', gezegen: 'GEZEGEN', manzara: 'MANZARA', zemin: 'ZEMIN' };
  let out = '// OTOMATİK ÜRETİLDİ — elle düzenleme. Kaynak: assets/illustrasyon/expo. Yenile: npm run illustrasyon\n\n';
  for (const [dir, name] of Object.entries(groups)) {
    const files = fs.readdirSync(path.join(SRC, dir)).filter((f) => f.endsWith('.svg')).sort();
    out += `export const ${name}: Record<string, string> = {\n`;
    for (const f of files) out += `  ${JSON.stringify(f.replace(/\.svg$/, ''))}: ${JSON.stringify(inner(fs.readFileSync(path.join(SRC, dir, f), 'utf8')))},\n`;
    out += '};\n\n';
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(OUT, build());
  console.log('yazıldı:', path.relative(process.cwd(), OUT));
}
