-- Zic: Profilin → Engellediklerin listesi (Figma 10c).
-- Engelleme arkadaşlığı sildiği için engellenen kişinin profili profil_gor kuralıyla görünmez.
-- Bu fonksiyon yalnız SENİN engellediğin kişilerin adını ve kullanıcı adını döner; başka hiçbir şey açılmaz.

create or replace function public.engellediklerim()
returns table (id uuid, kullanici_adi text, gorunen_ad text, olusturma timestamptz)
language sql stable security definer set search_path = '' as $$
  select p.id, p.kullanici_adi::text, p.gorunen_ad, e.olusturma
  from public.engeller e
  join public.profiller p on p.id = e.engellenen
  where e.engelleyen = (select auth.uid())
  order by e.olusturma desc;
$$;

revoke execute on function public.engellediklerim() from public, anon;
grant execute on function public.engellediklerim() to authenticated;
