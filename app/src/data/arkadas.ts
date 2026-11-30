/**
 * Arkadaşlık: arama (10a), istekler ve bildirimler (10b), kişi menüsü (10d), arkadaş haritaları (Uyum listesi).
 * Bütün kurallar veritabanı fonksiyonlarında; burada yalnız çağrılar var.
 */
import type { Chart } from '../engine';
import { supabase } from './supabase';

export type Iliski = 'arkadas' | 'gonderildi' | 'gelen' | 'yok';
export type AramaSonucu = { id: string; kullanici_adi: string; gorunen_ad: string; iliski: Iliski };
export type Kisi = { id: string; kullanici_adi: string; gorunen_ad: string };
export type Istek = { id: string; kisi: Kisi; olusturma: string; yon: 'gelen' | 'giden' };
export type Bildirim = { id: string; tur: 'istek' | 'kabul'; kisi: Kisi; okundu: boolean; olusturma: string };
export type ArkadasHaritasi = { kisi: Kisi; ozet: { gunes: string; ay: string; yukselen: string | null }; harita: Chart };

const benimId = async () => (await supabase.auth.getUser()).data.user?.id ?? null;
const hata = (r: { error: unknown }) => { if (r.error) throw r.error; };

export async function ara(q: string): Promise<AramaSonucu[]> {
  const temiz = q.replace(/^@+/, '').trim().toLowerCase();
  if (temiz.length < 2) return [];
  const r = await supabase.rpc('kullanici_ara', { q: temiz });
  hata(r);
  return (r.data ?? []) as AramaSonucu[];
}

export const istekGonder = async (kime: string) => hata(await supabase.rpc('istek_gonder', { kime }));
export const istegiYanitla = async (istek: string, kabul: boolean) => hata(await supabase.rpc('istek_yanitla', { istek, kabul }));
/** İsteği geri çek ya da arkadaşlıktan çık. */
export const arkadasligiBitir = async (kisi: string) => hata(await supabase.rpc('arkadasligi_bitir', { kisi }));
export const engelle = async (kisi: string) => hata(await supabase.rpc('engelle', { kisi }));
export const engeliKaldir = async (kisi: string) => {
  const me = await benimId();
  hata(await supabase.from('engeller').delete().eq('engelleyen', me).eq('engellenen', kisi));
};
export async function sikayetEt(kisi: string, neden: string) {
  const me = await benimId();
  hata(await supabase.from('sikayetler').insert({ sikayet_eden: me, hakkinda: kisi, neden }));
}

async function profiller(idler: string[]): Promise<Map<string, Kisi>> {
  if (!idler.length) return new Map();
  const r = await supabase.from('profiller').select('id, kullanici_adi, gorunen_ad').in('id', idler);
  hata(r);
  return new Map((r.data ?? []).map((p) => [p.id, p as Kisi]));
}

export async function istekler(): Promise<Istek[]> {
  const me = await benimId();
  if (!me) return [];
  const r = await supabase.from('arkadasliklar').select('id, gonderen, alan, olusturma').eq('durum', 'bekliyor').order('olusturma', { ascending: false });
  hata(r);
  const satir = r.data ?? [];
  const p = await profiller(satir.map((s) => (s.gonderen === me ? s.alan : s.gonderen)));
  return satir
    .map((s) => {
      const diger = s.gonderen === me ? s.alan : s.gonderen;
      const kisi = p.get(diger);
      return kisi ? { id: s.id, kisi, olusturma: s.olusturma, yon: (s.gonderen === me ? 'giden' : 'gelen') as Istek['yon'] } : null;
    })
    .filter((x): x is Istek => !!x);
}

export async function bildirimler(): Promise<Bildirim[]> {
  const r = await supabase.from('bildirimler').select('id, tur, kimden, okundu, olusturma').order('olusturma', { ascending: false }).limit(50);
  hata(r);
  const satir = r.data ?? [];
  const p = await profiller([...new Set(satir.map((s) => s.kimden))]);
  return satir
    .map((s) => { const kisi = p.get(s.kimden); return kisi ? { id: s.id, tur: s.tur, kisi, okundu: s.okundu, olusturma: s.olusturma } : null; })
    .filter((x): x is Bildirim => !!x);
}

/** Zildeki sayı: okunmamış bildirimler. */
export async function okunmamisSayisi(): Promise<number> {
  const r = await supabase.from('bildirimler').select('id', { count: 'exact', head: true }).eq('okundu', false);
  hata(r);
  return r.count ?? 0;
}

export async function bildirimleriOkunduYap() {
  const me = await benimId();
  if (!me) return;
  hata(await supabase.from('bildirimler').update({ okundu: true }).eq('alici', me).eq('okundu', false));
}

/** Kabul edilmiş arkadaşların haritaları (Uyum listesine katılır). */
export async function arkadasHaritalari(): Promise<ArkadasHaritasi[]> {
  const me = await benimId();
  if (!me) return [];
  const f = await supabase.from('arkadasliklar').select('gonderen, alan').eq('durum', 'kabul');
  hata(f);
  const idler = (f.data ?? []).map((s) => (s.gonderen === me ? s.alan : s.gonderen));
  if (!idler.length) return [];
  const [p, h] = await Promise.all([profiller(idler), supabase.from('haritalar').select('kullanici, ozet, harita').in('kullanici', idler)]);
  hata(h);
  return (h.data ?? [])
    .map((s) => { const kisi = p.get(s.kullanici); return kisi ? { kisi, ozet: s.ozet, harita: s.harita as Chart } : null; })
    .filter((x): x is ArkadasHaritasi => !!x);
}

/**
 * Davet bağlantısı. Alan adı henüz alınmadı: başkasına ait bir adrese yönlendirmemek için şimdilik null.
 * Alan adı alınıp web sayfası kurulunca ZIC_ALAN_ADI doldurulur (ör. 'zic.app').
 */
export const ZIC_ALAN_ADI: string | null = null;
export const uygulamaBaglantisi = (ad: string) => `zic://u/${ad}`;
export const davetBaglantisi = (ad: string) => (ZIC_ALAN_ADI ? `https://${ZIC_ALAN_ADI}/@${ad}` : uygulamaBaglantisi(ad));
/** Paylaşım metni: bağlantı çalışmasa bile kullanıcı adıyla bulunabilsin. */
export const davetMetni = (ad: string) => `Zic'te haritalarımızı birlikte okuyalım. Kullanıcı adım: @${ad}\n${davetBaglantisi(ad)}`;
