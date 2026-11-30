-- Zic: hesap, kullanıcı adı, harita paylaşımı, arkadaşlık, engelleme, şikâyet, bildirim.
-- İlke: doğum bilgisi (tarih, saat, şehir) yalnız sahibine görünür. Arkadaşlar sadece hesaplanmış haritayı görür.
-- Tüm tablolarda RLS açık; yazma işlemlerinin çoğu kuralları tek yerde tutan fonksiyonlarla (rpc) yapılır.

create extension if not exists citext with schema extensions;

-- ───────────── Profil ─────────────
create table public.profiller (
  id uuid primary key references auth.users (id) on delete cascade,
  kullanici_adi extensions.citext not null unique,
  gorunen_ad text not null check (char_length(gorunen_ad) between 1 and 40),
  olusturma timestamptz not null default now(),
  constraint kullanici_adi_bicim check (
    kullanici_adi::text ~ '^[a-z0-9._]{3,20}$'
    and kullanici_adi::text !~ '^[._]'
    and kullanici_adi::text !~ '[._]$'
    and position('..' in kullanici_adi::text) = 0
  )
);

create table public.ayrilmis_adlar (ad extensions.citext primary key);
insert into public.ayrilmis_adlar (ad) values
  ('zic'),('zodia'),('admin'),('destek'),('yardim'),('support'),('help'),('root'),('sistem'),('resmi'),('official'),('app');

-- ───────────── Doğum bilgisi (yalnız sahibi) ve paylaşılan harita ─────────────
create table public.dogum_bilgileri (
  kullanici uuid primary key references auth.users (id) on delete cascade,
  bilgi jsonb not null,             -- { name, date, time, city, timeKnown }
  guncelleme timestamptz not null default now()
);

create table public.haritalar (
  kullanici uuid primary key references auth.users (id) on delete cascade,
  ozet jsonb not null,              -- { gunes, ay, yukselen } burç adları (liste kartları için)
  harita jsonb not null,            -- motorun hesapladığı konumlar (bodies, angles, houses, timeKnown); doğum tarihi yok
  guncelleme timestamptz not null default now()
);

-- ───────────── Arkadaşlık ─────────────
create table public.arkadasliklar (
  id uuid primary key default gen_random_uuid(),
  gonderen uuid not null references auth.users (id) on delete cascade,
  alan uuid not null references auth.users (id) on delete cascade,
  durum text not null default 'bekliyor' check (durum in ('bekliyor', 'kabul')),
  olusturma timestamptz not null default now(),
  yanit timestamptz,
  check (gonderen <> alan)
);
-- Bir çift arasında tek kayıt (yönü ne olursa olsun)
create unique index arkadaslik_cift on public.arkadasliklar (least(gonderen, alan), greatest(gonderen, alan));
create index arkadaslik_alan on public.arkadasliklar (alan);

create table public.engeller (
  engelleyen uuid not null references auth.users (id) on delete cascade,
  engellenen uuid not null references auth.users (id) on delete cascade,
  olusturma timestamptz not null default now(),
  primary key (engelleyen, engellenen),
  check (engelleyen <> engellenen)
);

create table public.sikayetler (
  id uuid primary key default gen_random_uuid(),
  sikayet_eden uuid not null references auth.users (id) on delete cascade,
  hakkinda uuid not null references auth.users (id) on delete cascade,
  neden text not null check (char_length(neden) between 1 and 500),
  olusturma timestamptz not null default now()
);

create table public.bildirimler (
  id uuid primary key default gen_random_uuid(),
  alici uuid not null references auth.users (id) on delete cascade,
  tur text not null check (tur in ('istek', 'kabul')),
  kimden uuid not null references auth.users (id) on delete cascade,
  okundu boolean not null default false,
  olusturma timestamptz not null default now()
);
create index bildirim_alici on public.bildirimler (alici, olusturma desc);

-- ───────────── Yardımcılar ─────────────
create or replace function public.arkadas_mi(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.arkadasliklar f
    where f.durum = 'kabul' and least(f.gonderen, f.alan) = least(a, b) and greatest(f.gonderen, f.alan) = greatest(a, b)
  );
$$;

create or replace function public.engelli_mi(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.engeller e
    where (e.engelleyen = a and e.engellenen = b) or (e.engelleyen = b and e.engellenen = a)
  );
$$;

-- ───────────── RLS ─────────────
alter table public.profiller enable row level security;
alter table public.ayrilmis_adlar enable row level security;
alter table public.dogum_bilgileri enable row level security;
alter table public.haritalar enable row level security;
alter table public.arkadasliklar enable row level security;
alter table public.engeller enable row level security;
alter table public.sikayetler enable row level security;
alter table public.bildirimler enable row level security;

-- Profil: kendin, arkadaşların ve aranızda istek olanlar görür. Arama rpc ile yapılır.
create policy profil_gor on public.profiller for select to authenticated using (
  id = (select auth.uid())
  or exists (
    select 1 from public.arkadasliklar f
    where (f.gonderen = (select auth.uid()) and f.alan = profiller.id)
       or (f.alan = (select auth.uid()) and f.gonderen = profiller.id)
  )
);
create policy profil_guncelle on public.profiller for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy dogum_sahibi on public.dogum_bilgileri for all to authenticated
  using (kullanici = (select auth.uid())) with check (kullanici = (select auth.uid()));

create policy harita_gor on public.haritalar for select to authenticated using (
  kullanici = (select auth.uid())
  or (public.arkadas_mi((select auth.uid()), kullanici) and not public.engelli_mi((select auth.uid()), kullanici))
);
create policy harita_yaz on public.haritalar for insert to authenticated with check (kullanici = (select auth.uid()));
create policy harita_guncelle on public.haritalar for update to authenticated
  using (kullanici = (select auth.uid())) with check (kullanici = (select auth.uid()));

create policy arkadaslik_gor on public.arkadasliklar for select to authenticated
  using ((select auth.uid()) in (gonderen, alan));

create policy engel_gor on public.engeller for select to authenticated using (engelleyen = (select auth.uid()));
create policy engel_kaldir on public.engeller for delete to authenticated using (engelleyen = (select auth.uid()));

create policy sikayet_yaz on public.sikayetler for insert to authenticated with check (sikayet_eden = (select auth.uid()));

create policy bildirim_gor on public.bildirimler for select to authenticated using (alici = (select auth.uid()));
create policy bildirim_okundu on public.bildirimler for update to authenticated
  using (alici = (select auth.uid())) with check (alici = (select auth.uid()));

-- Tablolar API'ye yalnız giriş yapmış kullanıcılar için açılır (proje "otomatik erişim" kapalı kuruldu)
grant select, update (gorunen_ad) on public.profiller to authenticated;
grant select, insert, update, delete on public.dogum_bilgileri to authenticated;
grant select, insert, update on public.haritalar to authenticated;
grant select on public.arkadasliklar to authenticated;
grant select, delete on public.engeller to authenticated;
grant insert on public.sikayetler to authenticated;
grant select, update (okundu) on public.bildirimler to authenticated;

-- ───────────── Fonksiyonlar (uygulama bunları rpc ile çağırır) ─────────────

-- Kullanıcı adı boş mu? (biçim + ayrılmış + alınmış)
create or replace function public.kullanici_adi_bos(aday text) returns boolean
language sql stable security definer set search_path = '' as $$
  select aday ~ '^[a-z0-9._]{3,20}$' and aday !~ '^[._]' and aday !~ '[._]$' and position('..' in aday) = 0
     and not exists (select 1 from public.ayrilmis_adlar r where r.ad = aday::extensions.citext)
     and not exists (select 1 from public.profiller p where p.kullanici_adi = aday::extensions.citext and p.id <> (select auth.uid()));
$$;

-- Profil oluştur ya da güncelle (kullanıcı adı değişikliği dahil)
create or replace function public.profil_kaydet(ad text, gorunen text) returns public.profiller
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); sonuc public.profiller;
begin
  if me is null then raise exception 'giris_gerekli'; end if;
  if not public.kullanici_adi_bos(ad) then raise exception 'ad_kullanilamaz'; end if;
  insert into public.profiller (id, kullanici_adi, gorunen_ad) values (me, ad, gorunen)
  on conflict (id) do update set kullanici_adi = excluded.kullanici_adi, gorunen_ad = excluded.gorunen_ad
  returning * into sonuc;
  return sonuc;
end $$;

-- Kullanıcı adıyla arama (önek; kendin ve engelliler hariç; en az 2 karakter)
create or replace function public.kullanici_ara(q text)
returns table (id uuid, kullanici_adi text, gorunen_ad text, iliski text)
language sql stable security definer set search_path = '' as $$
  select p.id, p.kullanici_adi::text, p.gorunen_ad,
    case
      when f.durum = 'kabul' then 'arkadas'
      when f.gonderen = (select auth.uid()) then 'gonderildi'
      when f.alan = (select auth.uid()) then 'gelen'
      else 'yok'
    end
  from public.profiller p
  left join public.arkadasliklar f
    on least(f.gonderen, f.alan) = least(p.id, (select auth.uid()))
   and greatest(f.gonderen, f.alan) = greatest(p.id, (select auth.uid()))
  where (select auth.uid()) is not null
    and char_length(ltrim(q, '@')) >= 2
    and p.kullanici_adi::text like lower(ltrim(q, '@')) || '%'
    and p.id <> (select auth.uid())
    and not public.engelli_mi((select auth.uid()), p.id)
  order by p.kullanici_adi
  limit 20;
$$;

-- İstek gönder
create or replace function public.istek_gonder(kime uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); mevcut public.arkadasliklar;
begin
  if me is null then raise exception 'giris_gerekli'; end if;
  if kime = me then raise exception 'kendine_istek'; end if;
  if public.engelli_mi(me, kime) then raise exception 'bulunamadi'; end if;
  select * into mevcut from public.arkadasliklar f
   where least(f.gonderen, f.alan) = least(me, kime) and greatest(f.gonderen, f.alan) = greatest(me, kime);
  if found then
    -- Karşı taraf zaten istek göndermişse bu, kabul anlamına gelir
    if mevcut.durum = 'bekliyor' and mevcut.alan = me then
      perform public.istek_yanitla(mevcut.id, true);
    end if;
    return;
  end if;
  insert into public.arkadasliklar (gonderen, alan) values (me, kime);
  insert into public.bildirimler (alici, tur, kimden) values (kime, 'istek', me);
end $$;

-- Gelen isteği kabul et ya da sil (silinince karşı tarafa bildirim gitmez)
create or replace function public.istek_yanitla(istek uuid, kabul boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); f public.arkadasliklar;
begin
  select * into f from public.arkadasliklar where id = istek and alan = me and durum = 'bekliyor';
  if not found then raise exception 'istek_yok'; end if;
  if kabul then
    update public.arkadasliklar set durum = 'kabul', yanit = now() where id = istek;
    insert into public.bildirimler (alici, tur, kimden) values (f.gonderen, 'kabul', me);
  else
    delete from public.arkadasliklar where id = istek;
  end if;
  delete from public.bildirimler where alici = me and kimden = f.gonderen and tur = 'istek';
end $$;

-- Gönderilen isteği geri çek ya da arkadaşlıktan çık
create or replace function public.arkadasligi_bitir(kisi uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  delete from public.arkadasliklar f
   where least(f.gonderen, f.alan) = least(me, kisi) and greatest(f.gonderen, f.alan) = greatest(me, kisi);
  delete from public.bildirimler b
   where (b.alici = kisi and b.kimden = me) or (b.alici = me and b.kimden = kisi);
end $$;

-- Engelle: arkadaşlık ve istekler silinir, birbirinizi bulamazsınız
create or replace function public.engelle(kisi uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  if me is null or kisi = me then raise exception 'gecersiz'; end if;
  perform public.arkadasligi_bitir(kisi);
  insert into public.engeller (engelleyen, engellenen) values (me, kisi) on conflict do nothing;
end $$;

-- Hesabı sil (App Store kuralı): kullanıcı ve ona bağlı her şey silinir
create or replace function public.hesabi_sil() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'giris_gerekli'; end if;
  delete from auth.users where id = (select auth.uid());
end $$;

-- Fonksiyonları yalnız giriş yapmış kullanıcılar çağırabilsin
revoke execute on function public.arkadas_mi(uuid, uuid), public.engelli_mi(uuid, uuid),
  public.kullanici_adi_bos(text), public.profil_kaydet(text, text), public.kullanici_ara(text),
  public.istek_gonder(uuid), public.istek_yanitla(uuid, boolean), public.arkadasligi_bitir(uuid),
  public.engelle(uuid), public.hesabi_sil() from public, anon;
grant execute on function public.kullanici_adi_bos(text), public.profil_kaydet(text, text), public.kullanici_ara(text),
  public.istek_gonder(uuid), public.istek_yanitla(uuid, boolean), public.arkadasligi_bitir(uuid),
  public.engelle(uuid), public.hesabi_sil() to authenticated;
grant execute on function public.arkadas_mi(uuid, uuid), public.engelli_mi(uuid, uuid) to authenticated;
