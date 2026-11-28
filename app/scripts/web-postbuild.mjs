// Web derlemesinden sonra GitHub Pages için iki küçük ek:
//  - 404.html = index.html: /zodia/harita gibi adresler yenilenince uygulama yine açılır (tek sayfa uygulama)
//  - .nojekyll: GitHub Pages'in "_expo" gibi alt çizgiyle başlayan klasörleri gizlemesini engeller
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'));
fs.writeFileSync(path.join(dist, '.nojekyll'), '');
console.log('dist hazır: 404.html ve .nojekyll eklendi');
