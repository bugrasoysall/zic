/**
 * Çıkış yapınca modül düzeyinde tutulan önbellekleri sıfırlar; eski profil ekranda kalmasın.
 * Doğum haritası (use-birth-chart) ve kişiler (use-people) her ekranda kayıttan yeniden okunur, önbellekleri yok.
 * Yeni bir modül önbelleği eklenirse temizliği buraya da ekle.
 */
import { arkadasOnbelleginiTemizle } from './arkadaslar';
import { donguOnbelleginiTemizle } from './transits';

export function onbellekleriTemizle() {
  donguOnbelleginiTemizle();
  arkadasOnbelleginiTemizle();
}
