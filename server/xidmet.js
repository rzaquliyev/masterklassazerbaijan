/* QAYDALAR: yer sayı, qeydiyyat, müştəri. Yer hesabı yalnız burada aparılır. */
import { randomInt, randomBytes, createHash } from 'node:crypto';
import { raziliqMetni } from './raziliq.js';

export class Xeta extends Error { constructor(mesaj, status = 400, sahe) { super(mesaj); this.status = status; this.sahe = sahe; } }
/* Bazanın diski dolmasın deyə hədd var. Bir foto iki ölçüdə təxminən 300 KB-dır */
export const FOTO_HEDD = { qovluq: 100, cemi: 1000 };
export const YER_TUTAN = ['yeni', 'tesdiq', 'geldi', 'gelmedi'];
/* Hansı mətnə razılıq verildiyi bazada qalır; mətn dəyişəndə versiya özü dəyişir */
export const razilasma = (p) => { const bendler = raziliqMetni(p); return { versiya: createHash('sha256').update(bendler.join('\n')).digest('hex').slice(0, 10), bendler }; };
export const bugun = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Baku' }).format(new Date());

/* 055 819 99 01, 55 819 99 01, +994 55 819 99 01 → +994558199901 */
export function telefon(s) {
  let d = String(s ?? '').trim(); const arti = d.startsWith('+') || d.startsWith('00'); d = d.replace(/\D/g, '').replace(/^00/, '');
  if (!arti) { if (d.length === 10 && d[0] === '0') d = '994' + d.slice(1); else if (d.length === 9) d = '994' + d; else if (!(d.length === 12 && d.startsWith('994'))) d = ''; }
  if (d.startsWith('9940') && d.length === 13) d = '994' + d.slice(4);
  if (d.length < 8 || d.length > 15 || (d.startsWith('994') && d.length !== 12)) throw new Xeta('Nömrəni tam yazın, məsələn 055 123 45 67.', 400, 'telefon');
  return '+' + d;
}
const HERF = '23456789ABCDEFGHJKMNPQRSTUVWXYZ', yeniKod = () => 'MK-' + Array.from({ length: 5 }, () => HERF[randomInt(HERF.length)]).join('');
/* Albom kodu: 3 hərflik söz + 6 işarə, məsələn AYI-7K2P9M */
const HEYVAN = ['AYI', 'ARI', 'FIL', 'QUS', 'NAR', 'GUL', 'TUT', 'QAR', 'DAG', 'BAL', 'TOP', 'ULD'];
const saygilar = (v) => ({ ...v, qiymet: v.qiymet == null ? null : +v.qiymet });

const T = `id, ad, tarix::text, saat, yas_min, yas_max, qiymet::float8, ev, sekil, boyuk, reng, metn, yer, dolu, hal, numune`;
const Q = `q.id, q.kod, q.tedbir_id, q.musteri_id, q.ad, q.yas, q.say, q.hal, q.qeyd, q.menbe, q.yaranib, m.telefon, t.ad tedbir, t.tarix::text, t.saat
  from qeydiyyat q join musteri m on m.id=q.musteri_id join tedbir t on t.id=q.tedbir_id`;

const QV = 'q.id, q.qrup, q.ad, q.tarix::text, q.gorun', mediaSil = async (t, r) => { const i = r.flatMap((x) => [x.kicik, x.boyuk]); await t.q('delete from media where id = any($1)', [i]); return i; };

export function xidmet(db) {
  async function musteriTap(t, { ad, tel, reklam }) {
    return (await t.q(`insert into musteri(ad, telefon, reklam) values ($1,$2,$3)
      on conflict (telefon) do update set reklam = musteri.reklam or excluded.reklam returning id`, [ad, tel, !!reklam]))[0].id;
  }
  const raziliqYaz = (t, id, r) => r && t.q('insert into raziliq(musteri_id, versiya, metn, reklam) values ($1,$2,$3,$4)', [id, r.versiya, r.metn, !!r.reklam]);
  /* Yeri bir addımda tutur: eyni anda iki nəfər yazılsa, axırıncı yer yalnız birinə düşür. */
  const yerTut = async (t, tid, say) => (await t.q(`update tedbir set dolu=dolu+$2 where id=$1 and (yer is null or dolu+$2<=yer) returning id`, [tid, say])).length > 0;

  const s = {
    /* ---------- QEYDİYYAT ---------- */
    async yazil({ tedbir_id, ad, telefon: tel, yas = null, say = 1, acar, menbe = 'sayt', hal = 'yeni', qeyd = '', raziliq }) {
      tel = telefon(tel);
      const evvel = async (x) => (await x.q('select id, kod, hal from qeydiyyat where acar=$1', [acar]))[0];
      try {
        return await db.tx(async (t) => {
          const k = await evvel(t); if (k) return k;
          const [td] = await t.q('select hal, tarix::text from tedbir where id=$1', [tedbir_id]);
          if (!td || (menbe === 'sayt' && (td.hal !== 'aciq' || td.tarix < bugun()))) throw new Xeta('Bu tədbirə qeydiyyat bağlıdır. Başqa tədbir seçin.', 409, 'tedbir_id');
          const mid = await musteriTap(t, { ad, tel, reklam: raziliq?.reklam }); await raziliqYaz(t, mid, raziliq);
          const tutuldu = await yerTut(t, tedbir_id, say);
          return (await t.q(`insert into qeydiyyat(kod, acar, tedbir_id, musteri_id, ad, yas, say, hal, qeyd, menbe) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id, kod, hal`,
            [yeniKod(), acar, tedbir_id, mid, ad, yas, say, tutuldu ? hal : 'gozleme', qeyd, menbe]))[0];
        });
      } catch (e) { if (e.code === '23505') { const k = await evvel(db); if (k) return k; } throw e; }
    },
    async qeydiyyatDeyis(id, { hal, say, qeyd }) {
      return db.tx(async (t) => {
        const [q] = await t.q('select * from qeydiyyat where id=$1 for update', [id]); if (!q) throw new Xeta('Qeydiyyat tapılmadı.', 404);
        const yh = hal ?? q.hal, ys = say ?? q.say, evvelki = YER_TUTAN.includes(q.hal) ? q.say : 0, sonraki = YER_TUTAN.includes(yh) ? ys : 0, ferq = sonraki - evvelki;
        if (ferq < 0) await t.q('update tedbir set dolu=dolu+$2 where id=$1', [q.tedbir_id, ferq]);
        else if (ferq > 0 && !(await yerTut(t, q.tedbir_id, ferq))) throw new Xeta('Bu tədbirdə o qədər boş yer yoxdur. Əvvəl yer sayını artırın.', 409);
        await t.q('update qeydiyyat set hal=$2, say=$3, qeyd=$4 where id=$1', [id, yh, ys, qeyd ?? q.qeyd]);
        return (await t.q(`select ${Q} where q.id=$1`, [id]))[0];
      });
    },
    qeydiyyatlar({ hal, axtar = '', tedbir } = {}) {
      const a = axtar.trim(), r = /^[\d\s+()-]+$/.test(a) ? a.replace(/\D/g, '').replace(/^0/, '') : '';
      return db.q(`select ${Q} where ($1::text is null or q.hal=$1) and ($2::int is null or q.tedbir_id=$2)
        and ($3='' or q.ad ilike '%'||$3||'%' or q.kod ilike '%'||$3||'%' or t.ad ilike '%'||$3||'%' or ($4<>'' and m.telefon like '%'||$4||'%'))
        order by q.yaranib desc, q.id desc limit 500`, [hal || null, tedbir || null, a.replace(/[\\%_]/g, '\\$&'), r]);
    },

    /* ---------- TƏDBİR ---------- */
    tedbirler: () => db.q(`select ${T}, (select count(*)::int from qeydiyyat q where q.tedbir_id=tedbir.id and q.hal='gozleme') gozleme from tedbir order by tarix, saat, id`),
    async tedbir(id) {
      const [t] = await db.q(`select ${T} from tedbir where id=$1`, [id]); if (!t) throw new Xeta('Tədbir tapılmadı.', 404);
      return { ...t, siyahi: await s.qeydiyyatlar({ tedbir: id }) };
    },
    async tedbirYaz(id, v) {
      const d = [v.ad, v.tarix, v.saat, v.yas_min, v.yas_max, v.qiymet, v.ev, v.sekil, v.boyuk, v.reng, v.metn, v.yer, v.hal];
      try {
        const r = id
          ? await db.q(`update tedbir set ad=$1,tarix=$2,saat=$3,yas_min=$4,yas_max=$5,qiymet=$6,ev=$7,sekil=$8,boyuk=$9,reng=$10,metn=$11,yer=$12,hal=$13,numune=false where id=$14 returning ${T}`, [...d, id])
          : await db.q(`insert into tedbir(ad,tarix,saat,yas_min,yas_max,qiymet,ev,sekil,boyuk,reng,metn,yer,hal) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) returning ${T}`, d);
        if (!r.length) throw new Xeta('Tədbir tapılmadı.', 404); return r[0];
      } catch (e) { if (e.code === '23514') throw new Xeta('Yer sayı artıq yazılan uşaqların sayından az ola bilməz.', 409, 'yer'); throw e; }
    },
    async tedbirSil(id) {
      try { if (!(await db.q('delete from tedbir where id=$1 returning id', [id])).length) throw new Xeta('Tədbir tapılmadı.', 404); }
      catch (e) { if (['23503', '23001'].includes(e.code)) throw new Xeta('Bu tədbirə yazılan var, ona görə silinmir. "Ləğv et" seçin.', 409); throw e; }
    },

    /* ---------- MÜŞTƏRİ ---------- */
    musteriler(axtar = '') {
      const a = axtar.trim(), r = /^[\d\s+()-]+$/.test(a) ? a.replace(/\D/g, '').replace(/^0/, '') : '';
      return db.q(`select m.id, m.ad, m.telefon, m.usaqlar, m.qeyd, m.reklam, m.yaranib, m.imza::text, (select max(vaxt) from raziliq r where r.musteri_id=m.id) razi, count(q.id) filter (where q.hal='geldi')::int gelis, count(q.id)::int yazilis, max(t.tarix) filter (where q.hal='geldi')::text son
        from musteri m left join qeydiyyat q on q.musteri_id=m.id left join tedbir t on t.id=q.tedbir_id
        where not m.silinib and ($1='' or m.ad ilike '%'||$1||'%' or m.usaqlar::text ilike '%'||$1||'%' or ($2<>'' and m.telefon like '%'||$2||'%')) group by m.id order by m.yaranib desc limit 1000`, [a.replace(/[\\%_]/g, '\\$&'), r]);
    },
    async musteri(id) {
      const [m] = await db.q(`select id, ad, telefon, usaqlar, qeyd, reklam, yaranib, imza::text, (select count(*)::int from qeydiyyat q where q.musteri_id=musteri.id and q.hal='geldi') gelis from musteri where id=$1 and not silinib`, [id]);
      if (!m) throw new Xeta('Müştəri tapılmadı.', 404);
      return { ...m, siyahi: await db.q(`select ${Q} where q.musteri_id=$1 order by t.tarix desc`, [id]), adgunu: await s.adgunleri(id), raziliqlar: await db.q('select versiya, metn, reklam, vaxt from raziliq where musteri_id=$1 order by id desc', [id]) };
    },
    async musteriDeyis(id, v) {
      try {
        const r = await db.q('update musteri set ad=$2, telefon=$3, usaqlar=$4, qeyd=$5, reklam=$6, imza=$7 where id=$1 and not silinib returning id', [id, v.ad, telefon(v.telefon), JSON.stringify(v.usaqlar), v.qeyd, v.reklam, v.imza || null]);
        if (!r.length) throw new Xeta('Müştəri tapılmadı.', 404); return s.musteri(id);
      } catch (e) { if (e.code === '23505') throw new Xeta('Bu nömrə başqa müştəridə var.', 409, 'telefon'); throw e; }
    },
    /* Şəxsi məlumat silinir, tədbirin sayı isə düz qalsın deyə qeydiyyatın özü adsız qalır. */
    musteriSil: (id) => db.tx(async (t) => {
      const r = await t.q(`update musteri set ad='Silinmiş müştəri', telefon=null, usaqlar='[]', qeyd='', reklam=false, silinib=true where id=$1 and not silinib returning id`, [id]);
      if (!r.length) throw new Xeta('Müştəri tapılmadı.', 404);
      await t.q(`update qeydiyyat set ad='Silinmiş müştəri', yas=null, qeyd='' where musteri_id=$1`, [id]);
      await t.q('delete from adgunu where musteri_id=$1', [id]); await t.q('delete from raziliq where musteri_id=$1', [id]);
    }),

    /* Saxlanma müddəti bitəndə: son yazılışdan, son tədbirdən və son ad günündən razılıqdakı qədər vaxt keçibsə, silinir */
    async vaxtiBitenler() {
      await db.q(`delete from jurnal where vaxt < now() - interval '180 days'`); await db.q(`delete from sayac where gun < $1::date - 800`, [bugun()]); await db.q(`delete from albom where son < $1::date - 365`, [bugun()]);
      const ay = (await s.param('huquqi')).saxlama_ay, r = await db.q(`select m.id from musteri m where not m.silinib and greatest(m.yaranib,
        (select max(greatest(q.yaranib, t.tarix::timestamptz)) from qeydiyyat q join tedbir t on t.id=q.tedbir_id where q.musteri_id=m.id),
        (select max(greatest(a.yaranib, a.tarix::timestamptz)) from adgunu a where a.musteri_id=m.id)) < now() - make_interval(months => $1::int)`, [ay]);
      for (const { id } of r) await s.musteriSil(id); if (r.length) await s.jurnal('Saxlanma müddəti bitdi, məlumat silindi', `${r.length} müştəri`); return r.length;
    },
    subyektSayi: async () => (await db.q('select (count(*) + coalesce(sum(jsonb_array_length(usaqlar)),0))::int n from musteri where not silinib'))[0].n,

    /* ---------- AD GÜNÜ ---------- */
    adgunleri: (mid = null) => db.q(`select a.id, a.musteri_id, a.ad, m.telefon, a.yas, a.say, a.tarix::text, a.saat, a.qiymet::float8, a.qeyd, a.hal, a.yaranib from adgunu a join musteri m on m.id=a.musteri_id
      where $1::int is null or a.musteri_id=$1 order by a.hal='yeni' desc, a.tarix nulls last, a.yaranib desc limit 500`, [mid]),
    async adgunuYaz({ ad, telefon: tel, yas = null, say = null, acar, raziliq }) {
      tel = telefon(tel);
      return db.tx(async (t) => {
        const [k] = await t.q('select id, hal from adgunu where acar=$1', [acar]); if (k) return k;
        const mid = await musteriTap(t, { ad, tel, reklam: raziliq?.reklam }); await raziliqYaz(t, mid, raziliq);
        return (await t.q('insert into adgunu(acar, musteri_id, ad, yas, say) values ($1,$2,$3,$4,$5) on conflict (acar) do update set acar=excluded.acar returning id, hal', [acar, mid, ad, yas, say]))[0];
      });
    },
    async adgunuDeyis(id, v) {
      const r = await db.q('update adgunu set hal=$2, tarix=$3, saat=$4, say=$5, qiymet=$6, qeyd=$7 where id=$1 returning id', [id, v.hal, v.tarix || null, v.saat, v.say, v.qiymet, v.qeyd]);
      if (!r.length) throw new Xeta('Sorğu tapılmadı.', 404); return saygilar({ id });
    },

    /* ---------- BU GÜN ---------- */
    async icmal() {
      const g = bugun(), son = (await db.q(`select vaxt from jurnal where hadise like 'Daxil oldu%' or hadise='Sahib hesabı yaradıldı' order by id desc offset 1 limit 1`))[0]?.vaxt;
      return {
        sehvGiris: (await db.q(`select count(*)::int n from jurnal where hadise='Uğursuz giriş cəhdi' and vaxt > coalesce($1::timestamptz, now() - interval '7 days')`, [son || null]))[0].n,
        say: (await db.q(`select coalesce(sum(nefer) filter (where nov='baxis'),0)::int ziyaret, coalesce(sum(nefer) filter (where nov='wa'),0)::int wa from sayac where gun=$1`, [g]))[0],
        bugun: g, huquqi: !!(await s.param('huquqi'))?.ad,
        tedbirler: await db.q(`select ${T}, (select count(*)::int from qeydiyyat q where q.tedbir_id=tedbir.id and q.hal='gozleme') gozleme, (select coalesce(sum(say),0)::int from qeydiyyat q where q.tedbir_id=tedbir.id and q.hal='geldi') geldi
          from tedbir where hal='aciq' and tarix >= $1 order by tarix, saat, id limit 8`, [g]),
        yeni: await db.q(`select ${Q} where q.hal='yeni' and t.tarix >= $1 order by q.yaranib desc limit 50`, [g]),
        /* Yer boşalıb, gözləyən var: kimə yazmaq olar */
        gozleme: await db.q(`select ${Q} where q.hal='gozleme' and t.hal='aciq' and t.tarix >= $1 and (t.yer is null or t.dolu+q.say<=t.yer) order by q.yaranib limit 50`, [g]),
        adgunu: (await s.adgunleri()).filter((a) => a.hal === 'yeni' || (a.hal !== 'legv' && a.hal !== 'kecirildi' && a.tarix && a.tarix >= g)),
        /* Tədbir keçib, gəliş yazılmayıb */
        yarimciq: await db.q(`select t.id, t.ad, t.tarix::text, count(*)::int say from tedbir t join qeydiyyat q on q.tedbir_id=t.id where t.hal='aciq' and t.tarix < $1 and t.tarix > $1::date - 30 and q.hal in ('yeni','tesdiq') group by t.id order by t.tarix desc`, [g]),
      };
    },

    /* ---------- STİKER ALBOMU: kod və ulduz. Kimin olduğu bilinmir ---------- */
    /* Hər cihaz öz qazandığını yazır, cəmi onların toplamıdır: eyni sorğu iki dəfə gəlsə də ulduz ikiqat olmur */
    async albomYarat(cihaz, oz) {
      for (;;) { const kod = HEYVAN[randomInt(HEYVAN.length)] + Array.from({ length: 6 }, () => HERF[randomInt(HERF.length)]).join(''); if ((await db.q('insert into albom(kod, cihaz, yaranib, son) values ($1,$2,$3,$3) on conflict do nothing returning kod', [kod, JSON.stringify({ [cihaz]: oz }), bugun()])).length) return { kod, ulduz: oz }; }
    },
    async albomYaz(kod, cihaz, oz) {
      const [a] = await db.q(`update albom set acilis = acilis + case when jsonb_exists(cihaz, $2) then 0 else 1 end, cihaz = cihaz || jsonb_build_object($2::text, greatest(coalesce((cihaz->>$2)::int, 0), $3::int)), son=$4
        where kod=$1 and (jsonb_exists(cihaz, $2) or (select count(*) from jsonb_object_keys(cihaz)) < 40) returning cihaz`, [kod, cihaz, oz, bugun()]);
      if (!a) throw new Xeta('Bu kodla albom tapılmadı. Hərfləri yoxlayın.', 404, 'kod'); return { kod, ulduz: Object.values(a.cihaz).reduce((x, y) => x + y, 0) };
    },

    /* ---------- STATİSTİKA: gün, hadisə və say. Kimin etdiyi yazılmır ---------- */
    /* say: neçə dəfə, nefer: həmin gün bu brauzerdən birinci dəfə */
    async sayYaz(L) { for (const { nov, ad, ilk } of L) await db.q('insert into sayac(gun, nov, ad, say, nefer) values ($1,$2,$3,1,$4) on conflict (gun, nov, ad) do update set say=sayac.say+1, nefer=sayac.nefer+excluded.nefer', [bugun(), nov, ad, ilk ? 1 : 0]); },
    async statistika(n) {
      const g = bugun(), cem = async (a, b) => (await db.q(`select coalesce(sum(nefer) filter (where nov='baxis'),0)::int ziyaret, coalesce(sum(nefer) filter (where nov='wa'),0)::int wa, coalesce(sum(say) filter (where nov='wa'),0)::int wa_klik,
        coalesce(sum(say) filter (where nov='forma' and ad='acildi'),0)::int acildi, coalesce(sum(say) filter (where nov='forma' and ad='gonderildi'),0)::int gonderildi from sayac where gun > $1::date - $2::int and gun <= $1::date - $3::int`, [g, a, b]))[0];
      const L = await db.q(`select nov, ad, sum(say)::int say, sum(nefer)::int nefer from sayac where gun > $1::date - $2::int group by nov, ad order by 3 desc, 2`, [g, n]), sec = (k, f = 'say') => L.filter((x) => x.nov === k && x[f]).map((x) => ({ ad: x.ad, say: x[f] }));
      return {
        bugun: g, basla: (await db.q('select min(gun)::text g from sayac'))[0].g, cem: await cem(n, 0), evvel: await cem(2 * n, n),
        gunler: await db.q(`select d::date::text gun, coalesce(sum(s.nefer) filter (where s.nov='baxis'),0)::int ziyaret, coalesce(sum(s.nefer) filter (where s.nov='wa'),0)::int wa from generate_series($1::date - $2::int + 1, $1::date, interval '1 day') d left join sayac s on s.gun=d::date group by d order by d`, [g, n]),
        wa: sec('wa'), teklif: sec('teklif'), sehife: sec('baxis'), menbe: sec('menbe').sort((a, b) => b.say - a.say), klik: sec('klik'), cihaz: sec('cihaz'),
        albom: (await db.q('select count(*)::int cem, (count(*) filter (where acilis > 0))::int acilan, (count(*) filter (where son > $1::date - $2::int))::int aktiv from albom', [g, n]))[0],
      };
    },

    /* ---------- QALEREYA: foto qovluqları ---------- */
    qovluqlar: () => db.q(`select ${QV}, count(f.id)::int say, 'media/' || (array_agg(f.kicik order by f.sira, f.id))[1] uz from qovluq q left join foto f on f.qovluq_id=q.id group by q.id order by q.tarix desc nulls last, q.id desc`),
    async qovluq(id) {
      const [q] = await db.q(`select ${QV} from qovluq q where id=$1`, [id]); if (!q) throw new Xeta('Qovluq tapılmadı.', 404);
      return { ...q, foto: await db.q(`select id, 'media/' || kicik kicik, 'media/' || boyuk boyuk, en, hund from foto where qovluq_id=$1 order by sira, id`, [id]) };
    },
    async qovluqYaz(id, v) {
      const d = [v.qrup, v.ad, v.tarix || null, v.gorun], [r] = id ? await db.q('update qovluq set qrup=$1, ad=$2, tarix=$3, gorun=$4 where id=$5 returning id', [...d, id]) : await db.q('insert into qovluq(qrup, ad, tarix, gorun) values ($1,$2,$3,$4) returning id', d);
      if (!r) throw new Xeta('Qovluq tapılmadı.', 404); return s.qovluq(r.id);
    },
    async fotoYeri(id, t = db) {
      const [n] = await t.q('select (select count(*)::int from foto where qovluq_id=q.id) qovluq, (select count(*)::int from foto) cemi from qovluq q where id=$1', [id]); if (!n) throw new Xeta('Qovluq tapılmadı.', 404);
      if (n.qovluq >= FOTO_HEDD.qovluq) throw new Xeta(`Bir qovluqda ən çox ${FOTO_HEDD.qovluq} foto olur. Yeni qovluq açın.`, 409, 'dolu');
      if (n.cemi >= FOTO_HEDD.cemi) throw new Xeta(`Qalereyada ən çox ${FOTO_HEDD.cemi} foto olur. Köhnələri silin.`, 409, 'dolu');
    },
    fotoElave: (id, { kicik, boyuk, en, hund }) => db.tx(async (t) => {
      await t.q('select 1 from qovluq where id=$1 for update', [id]); await s.fotoYeri(id, t); const yaz = async (b) => { const i = randomBytes(12).toString('hex'); await t.q(`insert into media(id, tip, bayt) values ($1,'image/webp',$2)`, [i, b]); return i; };
      const k = await yaz(kicik), b = await yaz(boyuk), [f] = await t.q('insert into foto(qovluq_id, kicik, boyuk, en, hund, sira) values ($1,$2,$3,$4,$5,(select coalesce(max(sira),0)+1 from foto where qovluq_id=$1)) returning id', [id, k, b, en, hund]);
      return { id: f.id, kicik: `media/${k}`, boyuk: `media/${b}`, en, hund };
    }),
    /* Üz qabığı birinci fotodur */
    async fotoUz(id) { if (!(await db.q('update foto f set sira=(select min(sira)-1 from foto where qovluq_id=f.qovluq_id) where id=$1 returning id', [id])).length) throw new Xeta('Foto tapılmadı.', 404); },
    /* Fayl da bazadan silinir. Silinən faylların adını qaytarır */
    fotoSil: (id) => db.tx(async (t) => { const r = await t.q('delete from foto where id=$1 returning kicik, boyuk', [id]); if (!r.length) throw new Xeta('Foto tapılmadı.', 404); return mediaSil(t, r); }),
    qovluqSil: (id) => db.tx(async (t) => { const r = await t.q('delete from foto where qovluq_id=$1 returning kicik, boyuk', [id]); if (!(await t.q('delete from qovluq where id=$1 returning id', [id])).length) throw new Xeta('Qovluq tapılmadı.', 404); return mediaSil(t, r); }),
    /* Saytdakı qalereya: gizli və boş qovluq düşmür */
    async qalereya() {
      const f = await db.q(`select f.qovluq_id, 'media/' || f.kicik k, 'media/' || f.boyuk b, f.en, f.hund from foto f join qovluq q on q.id=f.qovluq_id where q.gorun order by f.sira, f.id`), m = new Map(); for (const { qovluq_id: q, ...x } of f) m.set(q, [...(m.get(q) || []), x]);
      return (await db.q(`select ${QV} from qovluq q where gorun order by q.tarix desc nulls last, q.id desc`)).filter((q) => m.has(q.id)).map(({ gorun, ...q }) => ({ ...q, foto: m.get(q.id) }));
    },

    /* ---------- SAYT ---------- */
    async param(ad) { return (await db.q('select deyer from param where ad=$1', [ad]))[0]?.deyer; },
    paramYaz: (ad, d) => db.q('insert into param(ad, deyer) values ($1,$2) on conflict (ad) do update set deyer=excluded.deyer', [ad, JSON.stringify(d)]),
    paramlar: async () => Object.fromEntries((await db.q('select ad, deyer from param')).map((r) => [r.ad, r.deyer])),
    raziliq: async () => razilasma(await s.paramlar()),
    /* Səhifələrin oxuduğu məlumat. Burada heç bir müştəri məlumatı yoxdur. */
    async sayt() {
      const p = await s.paramlar(), g = bugun(), rz = razilasma(p);
      const t = await db.q(`select ${T} from tedbir where hal='aciq' and tarix >= $1::date - 30 order by tarix, saat, id`, [g]);
      return {
        WHATSAPP: p.elaqe.whatsapp, HUQUQI: p.huquqi, RAZILIQ: rz, IS_SAATI: p.elaqe.is_saati, EVLER: { metbex: 'Mətbəx', gil: 'Gil', resm: 'Rəsm', elm: 'Elm' },
        TEDBIRLER: t.map((x) => ({ id: x.id, ad: x.ad, tarix: x.tarix, saat: x.saat, yas: [x.yas_min, x.yas_max], qiymet: x.qiymet, ev: x.ev, sekil: x.sekil, boyuk: x.boyuk, reng: x.reng, metn: x.metn, qalan: x.yer == null ? null : x.yer - x.dolu })),
        REYLER: p.reyler.filter((r) => r.gorun).map(({ gorun, ...r }) => r), BONUS: p.bonus, YARISMA: p.yarisma, SUALLAR: p.suallar,
        TEKLIFLER: { daxil: p.teklifler?.daxil || [], siyahi: (p.teklifler?.siyahi || []).filter((t) => t.gorun).map(({ gorun, ...t }) => t) },
      };
    },
    /* Boş bazaya nümunə məlumat yazır. İşləyən bazaya yalnız sonradan əlavə olunan bölməni yazır, dəyişdirilənə toxunmur */
    async ilkin(d) {
      if (await s.param('elaqe')) { for (const k of ['teklifler']) if (d.param[k] && !(await s.param(k))) await s.paramYaz(k, d.param[k]); return false; }
      for (const [k, v] of Object.entries(d.param)) await s.paramYaz(k, v);
      for (const t of d.tedbirler) { const r = await s.tedbirYaz(null, { saat: '', yer: null, hal: 'aciq', ...t }); await db.q('update tedbir set numune=true where id=$1', [r.id]); }
      return true;
    },
    jurnal: (hadise, hedef = '') => db.q('insert into jurnal(hadise, hedef) values ($1,$2)', [hadise, String(hedef)]),
  };
  return s;
}
