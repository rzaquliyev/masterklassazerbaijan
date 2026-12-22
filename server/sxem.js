/* CƏDVƏLLƏR. Köhnə addımı dəyişməyin: yeni dəyişiklik siyahının sonuna yeni addım kimi yazılır. */
export const MIQRASIYALAR = [`
create table admin (
  id int generated always as identity primary key,
  ad text not null, parol text not null, gizli text not null, son_addim int not null default 0,
  ehtiyat jsonb not null default '[]', yaranib timestamptz not null default now()
);
create unique index admin_tek on admin ((true));
create table sessiya (
  token text primary key, admin_id int not null references admin on delete cascade, son timestamptz not null,
  fealiyyet timestamptz not null default now(), tesdiq timestamptz not null default now()
);
create table musteri (
  id int generated always as identity primary key,
  ad text not null, telefon text unique, usaqlar jsonb not null default '[]', qeyd text not null default '',
  reklam boolean not null default false, imza date, silinib boolean not null default false, yaranib timestamptz not null default now()
);
create table raziliq (
  id int generated always as identity primary key,
  musteri_id int not null references musteri on delete cascade,
  versiya text not null, metn text not null, reklam boolean not null, vaxt timestamptz not null default now()
);
create table tedbir (
  id int generated always as identity primary key,
  ad text not null, tarix date not null, saat text not null default '',
  yas_min int not null, yas_max int not null, qiymet numeric(8,2) not null check (qiymet >= 0),
  ev text not null check (ev in ('metbex','gil','resm','elm')),
  sekil text not null, boyuk text not null, reng text not null, metn text not null default '',
  yer int check (yer > 0), dolu int not null default 0 check (dolu >= 0),
  hal text not null default 'qaralama' check (hal in ('qaralama','aciq','legv')),
  numune boolean not null default false, yaranib timestamptz not null default now(),
  check (yas_min <= yas_max), check (yer is null or dolu <= yer)
);
create index tedbir_tarix on tedbir (tarix);
create table qeydiyyat (
  id int generated always as identity primary key,
  kod text not null unique, acar text not null unique,
  tedbir_id int not null references tedbir, musteri_id int not null references musteri,
  ad text not null, yas int, say int not null check (say between 1 and 30),
  hal text not null check (hal in ('yeni','tesdiq','geldi','gelmedi','legv','gozleme')),
  qeyd text not null default '', menbe text not null check (menbe in ('sayt','panel')),
  yaranib timestamptz not null default now()
);
create index qeydiyyat_tedbir on qeydiyyat (tedbir_id);
create index qeydiyyat_musteri on qeydiyyat (musteri_id);
create table adgunu (
  id int generated always as identity primary key, acar text not null unique,
  musteri_id int not null references musteri, ad text not null, yas int, say int,
  tarix date, saat text not null default '', qiymet numeric(8,2), qeyd text not null default '',
  hal text not null default 'yeni' check (hal in ('yeni','danisilir','tesdiq','kecirildi','legv')),
  yaranib timestamptz not null default now()
);
create table param (ad text primary key, deyer jsonb not null);
create table media (
  id text primary key, tip text not null, bayt bytea not null, yaranib timestamptz not null default now()
);
create table jurnal (
  id int generated always as identity primary key,
  hadise text not null, hedef text not null default '', vaxt timestamptz not null default now()
);
`, `
create table qovluq (
  id int generated always as identity primary key,
  qrup text not null check (qrup in ('bayram','mekan')), ad text not null, tarix date,
  gorun boolean not null default true, yaranib timestamptz not null default now()
);
create table foto (
  id int generated always as identity primary key,
  qovluq_id int not null references qovluq on delete cascade,
  kicik text not null references media, boyuk text not null references media,
  en int not null check (en > 0), hund int not null check (hund > 0),
  sira int not null default 0, yaranib timestamptz not null default now()
);
create index foto_qovluq on foto (qovluq_id, sira, id);
`, `
create table sayac (
  gun date not null, nov text not null, ad text not null,
  say int not null default 0, nefer int not null default 0,
  primary key (gun, nov, ad)
);
`, `
create table albom (
  kod text primary key, cihaz jsonb not null, acilis int not null default 0,
  yaranib date not null, son date not null
);
`, `
alter table musteri add column menbe text not null default '' check (menbe in ('','sayt','whatsapp','instagram','zeng','studiya','diger'));
create table sorgu (
  id int generated always as identity primary key, acar text not null unique,
  musteri_id int not null references musteri on delete cascade,
  movzu text not null, say int check (say between 1 and 500), yer text not null default '',
  qiymet numeric(8,2) check (qiymet >= 0), tarix date, qeyd text not null default '',
  hal text not null default 'yeni' check (hal in ('yeni','qiymet','razi','geldi','itdi')),
  menbe text not null check (menbe in ('sayt','whatsapp','instagram','zeng','studiya','diger')),
  yaranib timestamptz not null default now(), deyisib timestamptz not null default now()
);
create index sorgu_musteri on sorgu (musteri_id);
create table tebrik (
  musteri_id int not null references musteri on delete cascade, usaq text not null, il int not null,
  vaxt timestamptz not null default now(), primary key (musteri_id, usaq, il)
);
`, `
alter table musteri add column dil text not null default 'az' check (dil in ('az','ru','en'));
`];
