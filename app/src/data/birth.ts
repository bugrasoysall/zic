/**
 * Doğum bilgileri: kayıt (cihazda) ve haritaya çeviri. Saf kısım (tip, biçim, motor girdisi) birth-girdi.ts'de,
 * şehirler cities.ts'de. index.html'deki chartFromInputs / zodia_chart ile aynı mantık.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import Engine, { type Chart } from '../engine';
import { chartInput, normalizeBirth, type BirthInfo } from './birth-girdi';

export * from './birth-girdi';
export { CITIES, sehirEtiketi, type CityKey } from './cities';

/** Hem kullanıcının hem Uyum'daki kişilerin haritası buradan geçer. */
export function chartFromBirth(b: BirthInfo): Chart {
  return Engine.computeChart(chartInput(b));
}

// ── Kayıt: yalnızca bu cihazda. Harita her açılışta yeniden hesaplanır. ──
const KEY = 'zodia_chart';

export async function saveBirth(b: BirthInfo) {
  await AsyncStorage.setItem(KEY, JSON.stringify({ ...b, engine: Engine.VERSION }));
}

export async function loadBirth(): Promise<BirthInfo | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    return normalizeBirth(JSON.parse(raw));
  } catch {
    return null;
  }
}
