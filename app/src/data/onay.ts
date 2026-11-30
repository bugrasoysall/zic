/**
 * Onay ve bilgi pencereleri. iOS/Android'de Alert; web'de Alert düğmeleri çalışmadığı için tarayıcının penceresi.
 */
import { Alert, Platform } from 'react-native';

/** Onaylanırsa true döner. */
export function onayla(baslik: string, metin: string, tamam: string, yikici = true): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${baslik}\n\n${metin}`));
  return new Promise((coz) => {
    Alert.alert(baslik, metin, [
      { text: 'Vazgeç', style: 'cancel', onPress: () => coz(false) },
      { text: tamam, style: yikici ? 'destructive' : 'default', onPress: () => coz(true) },
    ], { cancelable: true, onDismiss: () => coz(false) });
  });
}

export function bilgi(baslik: string, metin?: string) {
  if (Platform.OS === 'web') window.alert(metin ? `${baslik}\n\n${metin}` : baslik);
  else Alert.alert(baslik, metin);
}

/** "1 saat önce", "dün", "3 gün önce" */
export function onceMetni(iso: string, simdi = new Date()): string {
  const dk = Math.max(0, Math.round((simdi.getTime() - new Date(iso).getTime()) / 60000));
  if (dk < 1) return 'şimdi';
  if (dk < 60) return `${dk} dakika önce`;
  const sa = Math.round(dk / 60);
  if (sa < 24) return `${sa} saat önce`;
  const gun = Math.round(sa / 24);
  if (gun === 1) return 'dün';
  if (gun < 7) return `${gun} gün önce`;
  if (gun < 30) return `${Math.round(gun / 7)} hafta önce`;
  return `${Math.round(gun / 30)} ay önce`;
}
