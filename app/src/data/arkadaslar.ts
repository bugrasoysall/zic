/**
 * Uygulama tarafı arkadaşlık yardımcıları (arkadas.ts paketin dosyası; ona dokunmadan üstüne kurulur):
 * Uyum listesine katılan arkadaş haritaları (ekran öne gelince yenilenir), engellenenler listesi.
 */
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { arkadasHaritalari, type ArkadasHaritasi, type Kisi } from './arkadas';
import { supabase, supabaseHazir } from './supabase';

let onbellek: ArkadasHaritasi[] = [];

export function arkadasOnbelleginiTemizle() {
  onbellek = [];
}

/** Oturum açıksa kabul edilmiş arkadaşların haritaları. Ağ yoksa son bilinen liste. */
export function useArkadaslar(oturumAcik: boolean) {
  const [liste, setListe] = useState<ArkadasHaritasi[]>(oturumAcik ? onbellek : []);
  useFocusEffect(
    useCallback(() => {
      if (!oturumAcik || !supabaseHazir) {
        setListe([]);
        return;
      }
      let on = true;
      arkadasHaritalari()
        .then((l) => {
          onbellek = l;
          if (on) setListe(l);
        })
        .catch(() => {});
      return () => {
        on = false;
      };
    }, [oturumAcik]),
  );
  return liste;
}

/** Uyum raporu adresinde arkadaşlar "@kullanici_adi" ile ayrılır (elle eklenen kişiler adla). */
export const arkadasAnahtari = (k: Kisi) => `@${k.kullanici_adi}`;
export const arkadasMi = (anahtar: string) => anahtar.startsWith('@');

/** Rapor sayfası için tek arkadaş (önce önbellek, yoksa sunucu). */
export async function arkadasBul(anahtar: string): Promise<ArkadasHaritasi | null> {
  const ad = anahtar.replace(/^@/, '');
  const yerde = onbellek.find((a) => a.kisi.kullanici_adi === ad);
  if (yerde) return yerde;
  const l = await arkadasHaritalari();
  onbellek = l;
  return l.find((a) => a.kisi.kullanici_adi === ad) ?? null;
}

/** Engellediklerin (göç 20261130000100_engellediklerim). */
export async function engellediklerim(): Promise<Kisi[]> {
  const r = await supabase.rpc('engellediklerim');
  if (r.error) throw r.error;
  return (r.data ?? []) as Kisi[];
}
