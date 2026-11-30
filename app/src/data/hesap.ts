/**
 * Hesap: e-posta koduyla giriş (Figma 9b, 9c), profil ve kullanıcı adı (9a), haritayı paylaşma, çıkış, hesap silme.
 */
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import type { Chart } from '../engine';
import type { BirthInfo } from './birth';
import { supabase } from './supabase';

export type Profil = { id: string; kullanici_adi: string; gorunen_ad: string };

/** Hata kodlarını kullanıcıya gösterilecek Türkçe metne çevirir. */
export function hataMetni(e: unknown): string {
  const m = String((e as { message?: string })?.message ?? e);
  if (m.includes('ad_kullanilamaz')) return 'Bu kullanıcı adı alınmış ya da kullanılamıyor. Başka bir ad dene.';
  if (/rate limit|too many/i.test(m)) return 'Çok sık denedin. Bir dakika bekleyip tekrar dene.';
  if (/expired|invalid/i.test(m)) return 'Kod hatalı ya da süresi dolmuş. Yeni kod iste.';
  if (/network|fetch/i.test(m)) return 'Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.';
  return 'Bir şeyler ters gitti. Tekrar dene.';
}

export async function kodGonder(eposta: string) {
  const { error } = await supabase.auth.signInWithOtp({ email: eposta.trim().toLowerCase(), options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function koduDogrula(eposta: string, kod: string) {
  const { data, error } = await supabase.auth.verifyOtp({ email: eposta.trim().toLowerCase(), token: kod, type: 'email' });
  if (error) throw error;
  return data.session;
}

/** Oturum değişince güncellenen kanca. */
export function useOturum() {
  const [oturum, setOturum] = useState<Session | null>(null);
  const [hazir, setHazir] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setOturum(data.session); setHazir(true); });
    const { data } = supabase.auth.onAuthStateChange((_olay, s) => setOturum(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return { oturum, hazir };
}

export async function profilim(): Promise<Profil | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data } = await supabase.from('profiller').select('id, kullanici_adi, gorunen_ad').eq('id', u.user.id).maybeSingle();
  return data;
}

export async function kullaniciAdiBosMu(ad: string): Promise<boolean> {
  const { data, error } = await supabase.rpc('kullanici_adi_bos', { aday: ad });
  if (error) throw error;
  return !!data;
}

export async function profilKaydet(ad: string, gorunen: string): Promise<Profil> {
  const { data, error } = await supabase.rpc('profil_kaydet', { ad, gorunen });
  if (error) throw error;
  return data as Profil;
}

/**
 * Haritayı paylaş: doğum bilgisi yalnız sahibine görünen tabloya, hesaplanmış harita arkadaşların görebileceği tabloya.
 * Doğum bilgileri her kaydedildiğinde ve hesap açılınca çağrılır.
 */
export async function haritayiPaylas(b: BirthInfo, chart: Chart) {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return;
  const id = u.user.id;
  const harita = {
    bodies: chart.bodies,
    angles: chart.timeKnown ? chart.angles : undefined,
    houses: chart.timeKnown ? chart.houses : undefined,
    timeKnown: chart.timeKnown,
  };
  const ozet = { gunes: chart.bodies.sun.sign, ay: chart.bodies.moon.sign, yukselen: chart.timeKnown ? chart.angles.asc.sign : null };
  const sonuc = await Promise.all([
    supabase.from('dogum_bilgileri').upsert({ kullanici: id, bilgi: b, guncelleme: new Date().toISOString() }),
    supabase.from('haritalar').upsert({ kullanici: id, ozet, harita, guncelleme: new Date().toISOString() }),
  ]);
  for (const r of sonuc) if (r.error) throw r.error;
}

/** Yeni cihazda giriş yapınca doğum bilgisini geri getirir. */
export async function dogumBilgimiGetir(): Promise<BirthInfo | null> {
  const { data: u } = await supabase.auth.getUser();
  if (!u.user) return null;
  const { data } = await supabase.from('dogum_bilgileri').select('bilgi').eq('kullanici', u.user.id).maybeSingle();
  return (data?.bilgi as BirthInfo) ?? null;
}

export async function oturumuKapat() {
  await supabase.auth.signOut();
}

export async function hesabiSil() {
  const { error } = await supabase.rpc('hesabi_sil');
  if (error) throw error;
  await supabase.auth.signOut({ scope: 'local' });
}
