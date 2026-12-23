/* API: sorğunu yoxlayır, qaydanı xidmet.js-dən çağırır */
import express from 'express';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import sharp from 'sharp';
import { Xeta } from './xidmet.js';
import { DILLER } from './tercume.js';
import { mehdud, parolHash, parolYoxla } from './giris.js';
import { parolGuclu, unvan, blok } from './qoruma.js';
import { yeniGizli, kodYoxla, qr, link, ehtiyatlar, ehtiyatHash } from './ikiaddim.js';

const metn = (max, min = 0) => z.string().trim().min(min).max(max), id = z.coerce.number().int().positive().max(2147483647), tarix = z.string().regex(/^\d{4}-\d\d-\d\d$/).refine((d) => { const x = new Date(d + 'T00:00Z'); return !isNaN(x) && x.toISOString().startsWith(d); });
const reng = z.string().regex(/^#[0-9A-Fa-f]{6}$/), sekil = z.string().regex(/^(img\/[\w-]+\.(webp|jpg|png)|media\/[a-f0-9]{24})$/), saat = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).or(z.literal(''));
const dogum = z.string().refine((d) => d === '' || (/^\d{4}-\d\d$/.test(d) ? +d.slice(5) >= 1 && +d.slice(5) <= 12 && +d.slice(0, 4) > 1900 : /^(\d{4}-)?\d\d-\d\d$/.test(d) && tarix.safeParse(d.length === 5 ? `2024-${d}` : d).success)), HARADAN = ['sayt', 'whatsapp', 'instagram', 'zeng', 'studiya', 'diger'];
const dilS = z.enum(DILLER);
const bosdur = (s) => z.preprocess((v) => (v === '' || v === undefined ? null : v), s.nullable());
export const PAROL_MIN = 12;
const S = {
  yazil: z.object({ dil: dilS.default('az'), nov: z.enum(['tedbir', 'adgunu']), tedbir_id: id.optional(), ad: metn(80, 2), telefon: metn(30, 5), yas: z.coerce.number().int().min(1).max(17), say: z.coerce.number().int().min(1).max(30), acar: z.uuid(), raziyam: z.literal(true), versiya: z.string().max(20), bilet: z.string().max(80), reklam: z.boolean().default(false), sirket: z.string().max(200).default(''), usaq: metn(60).default(''), dogum: z.string().max(5).pipe(dogum).default('') }).refine((v) => !v.dogum || v.usaq, { path: ['usaq'] }).refine((v) => v.nov === 'adgunu' || v.tedbir_id),
  sorgu: z.object({ dil: dilS.default('az'), ad: metn(80, 2), telefon: metn(30, 5), teklif: z.array(metn(60, 1)).min(1).max(60), say: z.number().int().min(1).max(500), yer: metn(80), acar: z.uuid(), raziyam: z.literal(true), versiya: z.string().max(20), bilet: z.string().max(80), reklam: z.boolean().default(false), sirket: z.string().max(200).default('') }),
  sorguHal: z.object({ hal: z.enum(['yeni', 'qiymet', 'razi', 'geldi', 'itdi']) }),
  sorguDeyis: z.object({ hal: z.enum(['yeni', 'qiymet', 'razi', 'geldi', 'itdi']), movzu: metn(4000, 2), say: bosdur(z.coerce.number().int().min(1).max(500)), yer: metn(80), qiymet: bosdur(z.coerce.number().min(0).max(99999)), tarix: bosdur(tarix), qeyd: metn(1000) }),
  musteriYeni: z.object({ ad: metn(80, 2), telefon: metn(30, 5), menbe: z.enum(HARADAN), dil: dilS.default('az'), reklam: z.boolean(), qeyd: metn(1000), movzu: metn(300), say: bosdur(z.coerce.number().int().min(1).max(500)), acar: z.uuid() }),
  tebrik: z.object({ musteri_id: id, usaq: metn(60, 1), il: z.number().int().min(2020).max(2200), edilib: z.boolean() }),
  elave: z.object({ tedbir_id: id, ad: metn(80, 2), telefon: metn(30, 5), yas: bosdur(z.coerce.number().int().min(1).max(17)), say: z.coerce.number().int().min(1).max(30), hal: z.enum(['yeni', 'tesdiq']).default('tesdiq'), qeyd: metn(500).default(''), acar: z.uuid() }),
  qeyd: z.object({ hal: z.enum(['yeni', 'tesdiq', 'geldi', 'gelmedi', 'legv', 'gozleme']), say: z.coerce.number().int().min(1).max(30), qeyd: metn(500) }).partial(),
  tedbir: z.object({ ad: metn(80, 2), tarix, saat, yas_min: z.coerce.number().int().min(1).max(17), yas_max: z.coerce.number().int().min(1).max(17), qiymet: z.coerce.number().min(0).max(9999), ev: z.enum(['metbex', 'gil', 'resm', 'elm']), sekil, boyuk: sekil, reng, metn: metn(300), yer: bosdur(z.coerce.number().int().min(1).max(500)), hal: z.enum(['qaralama', 'aciq', 'legv']) }).refine((v) => v.yas_min <= v.yas_max, { path: ['yas_max'] }),
  musteri: z.object({ ad: metn(80, 2), telefon: metn(30, 5), qeyd: metn(1000), reklam: z.boolean(), imza: bosdur(tarix), dil: dilS.optional(), usaqlar: z.array(z.object({ ad: metn(60, 1), dogum })).max(10) }),
  adgunu: z.object({ hal: z.enum(['yeni', 'danisilir', 'tesdiq', 'kecirildi', 'legv']), tarix: bosdur(tarix), saat, say: bosdur(z.coerce.number().int().min(1).max(200)), qiymet: bosdur(z.coerce.number().min(0).max(99999)), qeyd: metn(1000) }),
  qovluq: z.object({ qrup: z.enum(['bayram', 'mekan']), ad: metn(60, 2), tarix: bosdur(tarix), gorun: z.boolean() }),
  albom: z.object({ kod: z.string().regex(/^[A-Z]{3}[2-9A-Z]{6}$/).optional(), cihaz: z.string().regex(/^[a-f0-9]{10}$/), oz: z.number().int().min(0).max(20000) }),
  giris: z.object({ parol: z.string().min(1).max(200), kod: z.string().trim().min(6).max(20) }),
  hesab: z.object({ ad: metn(60, 2), parol: z.string().min(PAROL_MIN).max(200) }),
  tercume: z.array(z.object({ az: z.string().min(1).max(600), ru: metn(900), en: metn(900) })).max(400),
  gizli: z.string().regex(/^[A-Z2-7]{32}$/),
};
const SAYT = {
  huquqi: z.object({ ad: metn(120, 2), voen: z.string().trim().regex(/^(\d{10})?$/), unvan: metn(160, 5), saxlama_ay: z.number().int().min(1).max(36), xaric: metn(60) }),
  elaqe: z.object({ whatsapp: z.string().regex(/^\d{8,15}$/), is_saati: metn(120) }),
  reyler: z.array(z.object({ ad: metn(60, 1), rey: metn(400, 1), ulduz: z.number().int().min(1).max(5), reng, gorun: z.boolean() })).max(30),
  suallar: z.array(z.tuple([metn(160, 1), metn(600)])).max(40),
  teklifler: z.object({ daxil: z.array(metn(80, 1)).max(10), siyahi: z.array(z.object({ ad: metn(60, 2), elave: metn(80), metn: metn(300).default(''), sekil, gorun: z.boolean() })).max(60) }),
  tebrik: z.object({ metn: metn(600, 10) }),
  yarisma: z.object({ movzu: metn(80, 1), son: tarix.or(z.literal('')), mukafat: metn(160) }),
  bonus: z.object({ TESDIQ: z.boolean(), ulduz: z.number().int().min(3).max(99), kart: z.object({ gelis: z.number().int().min(3).max(7), hediyye: metn(100, 1), izah: metn(200) }), digerleri: z.array(z.object({ ikon: z.enum(['dost', 'tort', 'qardas']), ad: metn(60, 1), izah: metn(200, 1) })).max(3) }),
};
const SEHV = { ad: 'Adı yazın (ən azı 2 hərf).', telefon: 'Nömrəni tam yazın, məsələn 055 123 45 67.', yas: 'Yaş 1 ilə 17 arasında olmalıdır.', say: 'Uşaq sayı 1 ilə 30 arasında olmalıdır.', raziyam: 'Davam etmək üçün razılıq işarəsini qoyun.', tedbir_id: 'Tədbiri seçin.', tarix: 'Tarixi seçin.', son: 'Tarixi düzgün seçin.', saat: 'Saatı 15:00 kimi yazın.', yas_min: 'Yaş 1 ilə 17 arasında olmalıdır.', yas_max: 'Son yaş ilk yaşdan kiçik ola bilməz.', qiymet: 'Qiyməti rəqəmlə yazın.', yer: 'Yer sayı 1 və ya daha çox olmalıdır.', parol: `Parol ən azı ${PAROL_MIN} simvol olmalıdır.`, voen: 'VÖEN 10 rəqəmdir. Yoxdursa, boş qoyun.', unvan: 'Ünvanı yazın.', saxlama_ay: 'Müddət 1 ilə 36 ay arasında olmalıdır.', kod: '6 rəqəmli kodu yazın.', imza: 'Tarixi düzgün seçin.', whatsapp: 'Nömrəni 994 ilə başlayan rəqəmlərlə yazın.', gelis: 'Kartda 3 ilə 7 arasında xana ola bilər.', rey: 'Rəyin mətnini yazın.', dogum: 'Ad gününü düzgün seçin.', usaq: 'Uşağın adını yazın.', teklif: 'Ən azı bir master-klass seçin.', movzu: 'Nə istədiyini yazın.', metn: 'Mətni yazın.', qrup: 'Qrupu seçin.' };
const oxu = (sx, v) => { const r = sx.safeParse(v); if (r.success) return r.data; const p = r.error.issues[0].path, son = [...p].reverse().find((x) => typeof x === 'string'); throw new Xeta(SEHV[son] || 'Məlumatı yoxlayın: boş və ya səhv xana var.', 400, son); };

/* Yalnız JPG, PNG, WebP: faylın adına və ya növünə yox, öz baytlarına baxılır. Pozuq SVG kitabxananı çökdürə bilir, ona görə o yol tam bağlıdır */
sharp.block({ operation: ['VipsForeignLoad'] }); sharp.unblock({ operation: ['VipsForeignLoadJpeg', 'VipsForeignLoadPng', 'VipsForeignLoadWebp'] });
const sekildir = (b) => Buffer.isBuffer(b) && b.length > 100 && (b.readUIntBE(0, 3) === 0xffd8ff || b.readUInt32BE(0) === 0x89504e47 || (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP'));

const json = express.json({ limit: '200kb' }), a = (fn) => async (req, res) => { const c = await fn(req, res); if (!res.headersSent) res.json(c ?? { ok: true }); };
/* Başqa saytdan göndərilən sorğu keçmir */
const qoruma = (req, res, next) => {
  res.set('Cache-Control', 'no-store'); if (req.method === 'GET') return next();
  const o = req.headers.origin, m = req.headers['sec-fetch-site']; if (req.headers['x-mk'] !== '1' || (o && (!URL.canParse(o) || new URL(o).host !== req.headers.host)) || (m && m !== 'same-origin')) throw new Xeta('Sorğu qəbul edilmədi.', 403);
  next();
};

/* Statistikaya yalnız bu adlar düşür: kənardan uydurma ad yazmaq olmur */
const SAY = {
  baxis: ['ana', 'master-klasslar', 'ad-gunu', 'oyunlar', 'yarismalar', 'qalereya', 'haqqimizda', 'elaqe', 'mexfilik', 'teklif', 'oyun-xerite', 'oyun-reng', 'oyun-cut'],
  wa: ['teklif', 'qeydiyyat', 'qeydiyyat-xeta', 'devetname', 'yarisma', 'aciqca', 'sual', 'tarix', 'elaqe', 'foto', 'diger'], klik: ['zeng', 'instagram', 'xerite'], forma: ['acildi'],
  dil: DILLER, menbe: ['birbasa', 'instagram', 'facebook', 'tiktok', 'whatsapp', 'google', 'axtaris', 'diger'], cihaz: ['telefon', 'komputer'],
};
const hadiseler = z.array(z.object({ nov: z.string().max(20), ad: z.string().max(60), ilk: z.boolean().default(false) })).min(1).max(40);

/* ---------- HAMIYA AÇIQ: qeydiyyat formu və ümumi saylar ---------- */
export function aciqYollar({ x, gizle }) {
  const r = express.Router(), yaz = mehdud(8, 10), hami = mehdud(120, 10), sayan = mehdud(200, 10), sayCem = mehdud(6000, 10), alYaz = mehdud(150, 10), alSehv = mehdud(15, 10), alSehvCem = mehdud(400, 10), alYeni = mehdud(8, 60), alYeniCem = mehdud(500, 60); r.use(qoruma);
  r.get('/bilet', a(() => ({ bilet: gizle.bilet() })));
  /* Ünvan və cihaz yazılmır: robotu ayırmaq və həddi yoxlamaq üçün yalnız yaddaşda baxılır */
  r.post('/say', json, a(async (req) => {
    const ip = blok(unvan(req)), h = hadiseler.safeParse(req.body); if (!h.success || sayan.dolu(ip) || sayCem.dolu('*') || /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|python/i.test(req.headers['user-agent'] || 'bot')) return;
    sayan.artir(ip); sayCem.artir('*'); const tk = h.data.some((x) => x.nov === 'teklif') ? ((await x.param('teklifler'))?.siyahi || []).map((t) => t.ad) : [];
    await x.sayYaz(h.data.filter((e) => (e.nov === 'teklif' ? tk : Object.hasOwn(SAY, e.nov) ? SAY[e.nov] : []).includes(e.ad)));
  }));
  /* Stiker albomu: kod yoxdursa yenisi yaranır, varsa ulduzlar birləşir. Səhv kod cəhdləri məhduddur */
  r.post('/albom', json, a(async (req) => {
    const ip = blok(unvan(req)), v = oxu(S.albom, req.body); if (alYaz.dolu(ip) || alSehv.dolu(ip) || alSehvCem.dolu('*')) throw new Xeta('Çox cəhd oldu. 10 dəqiqə sonra yenidən yoxlayın.', 429); alYaz.artir(ip);
    if (v.kod) try { return await x.albomYaz(v.kod, v.cihaz, v.oz); } catch (e) { if (e.status === 404) { alSehv.artir(ip); alSehvCem.artir('*'); } throw e; }
    if (alYeni.dolu(ip) || alYeniCem.dolu('*')) throw new Xeta('Çox albom yaradıldı. Bir az sonra yenidən yoxlayın.', 429); alYeni.artir(ip); alYeniCem.artir('*'); return x.albomYarat(v.cihaz, v.oz);
  }));
  r.post('/yazil', json, a(async (req) => {
    const ip = blok(unvan(req)); if (yaz.dolu(ip) || hami.dolu('*')) throw new Xeta('Çox sorğu göndərildi. 10 dəqiqə sonra yenidən yoxlayın və ya WhatsApp-da yazın.', 429);
    const v = oxu(S.yazil, req.body); yaz.artir(ip); hami.artir('*'); if (v.sirket) return { kod: 'MK-00000', hal: 'yeni' }; // gizli xananı yalnız robot doldurur
    const rz = await x.raziliq(false, v.dil); if (v.versiya !== rz.versiya) throw new Xeta('Razılıq mətni yenilənib. Səhifəni təzələyib yenidən göndərin.', 409);
    if (v.nov === 'tedbir' && v.say > 6) throw new Xeta('Saytdan ən çox 6 uşaq yazılır. Böyük qrup üçün WhatsApp-da yazın.', 400, 'say');
    gizle.biletYoxla(v.bilet, v.acar);
    const saydir = () => x.sayYaz([{ nov: 'forma', ad: 'gonderildi' }]).catch(() => {}); // sayılmasa da qeydiyyat qalır
    const raziliq = { versiya: rz.versiya, metn: rz.bendler.join('\n'), reklam: v.reklam }; v.usaq = v.usaq ? { ad: v.usaq, dogum: v.dogum } : null;
    if (v.nov === 'adgunu') { await x.adgunuYaz({ ...v, raziliq }); saydir(); return { hal: 'yeni' }; }
    const { kod: k, hal } = await x.yazil({ ...v, menbe: 'sayt', raziliq }); saydir(); return { kod: k, hal };
  }));
  /* Qiymət sorğusu: təklifin adı panelin siyahısından olmalıdır */
  r.post('/sorgu', json, a(async (req) => {
    const ip = blok(unvan(req)); if (yaz.dolu(ip) || hami.dolu('*')) throw new Xeta('Çox sorğu göndərildi. 10 dəqiqə sonra yenidən yoxlayın və ya WhatsApp-da yazın.', 429);
    const v = oxu(S.sorgu, req.body); yaz.artir(ip); hami.artir('*'); if (v.sirket) return { ok: true };
    const rz = await x.raziliq(true, v.dil); if (v.versiya !== rz.versiya) throw new Xeta('Razılıq mətni yenilənib. Səhifəni təzələyib yenidən göndərin.', 409);
    const var_ = ((await x.param('teklifler'))?.siyahi || []).filter((t) => t.gorun).map((t) => t.ad), sec = [...new Set(v.teklif)]; if (!sec.every((t) => var_.includes(t))) throw new Xeta('Təkliflər yenilənib. Səhifəni təzələyib yenidən seçin.', 409);
    gizle.biletYoxla(v.bilet, v.acar);
    const { yeni } = await x.sorguYaz({ ...v, movzu: sec.join(', '), raziliq: { versiya: rz.versiya, metn: rz.bendler.join('\n'), reklam: v.reklam } });
    if (yeni) await x.sayYaz(sec.map((ad) => ({ nov: 'teklif', ad }))).catch(() => {});
  }));
  r.use((req, res, next) => next('router')); return r;
}

/* ---------- PANEL: gizli ünvanın altında ---------- */
export function panelYollari({ x, db, g, kod, gizle, unut }) {
  const r = express.Router(); r.use(qoruma);
  const qur = mehdud(15, 60), adminVar = async () => (await db.q('select 1 from admin limit 1')).length > 0, qeyd = (req, h, n) => x.jurnal(h, n);
  const haradan = (req) => `${/iPhone|iPad/.test(req.headers['user-agent']) ? 'iPhone' : /Android/.test(req.headers['user-agent']) ? 'Android' : /Mac/.test(req.headers['user-agent']) ? 'Mac' : /Windows/.test(req.headers['user-agent']) ? 'Windows' : 'cihaz'}, ${unvan(req)}`;
  const yeniKodlar = async (id) => { const e = ehtiyatlar(); await db.q('update admin set ehtiyat=$1 where id=$2', [JSON.stringify(e.map(ehtiyatHash)), id]); return e; }, dest = (gizli) => ({ gizli, link: link(gizli), qr: qr(gizli) });
  r.get('/men', a(async (req) => ({ men: await g.kim(req), qurasdir: !(await adminVar()) })));
  /* İki addım: əvvəl açar verilir, tətbiqdəki kod düz çıxandan sonra hesab yaranır */
  r.post('/qurasdir', json, a(async (req, res) => {
    if (await adminVar()) throw new Xeta('Sahib hesabı artıq var.', 409);
    if (qur.dolu('*')) throw new Xeta('Çox cəhd oldu. Bir saat sonra yoxlayın.', 429); qur.artir('*');
    const b = Buffer.from(String(req.body?.qkod ?? '').trim()), k = Buffer.from(kod); if (b.length !== k.length || !timingSafeEqual(b, k)) throw new Xeta('Quraşdırma kodu səhvdir.', 403, 'qkod');
    const v = oxu(S.hesab, req.body); parolGuclu(v.parol, v.ad); if (!req.body.gizli) return dest(yeniGizli());
    const gizli = oxu(S.gizli, req.body.gizli), ad = kodYoxla(gizli, String(req.body.kod ?? '').replace(/\s/g, '')); if (!ad) throw new Xeta('Kod uyğun gəlmədi. Telefonun saatının avtomatik olduğunu yoxlayın.', 400, 'kod');
    let y; try { [y] = await db.q('insert into admin(ad, parol, gizli, son_addim) values ($1,$2,$3,$4) returning id, ad', [v.ad, await parolHash(v.parol), gizle.sifrele(gizli), ad]); } catch (e) { if (e.code === '23505') throw new Xeta('Sahib hesabı artıq var.', 409); throw e; }
    const e = await yeniKodlar(y.id); await g.ac(res, y.id); await x.jurnal('Sahib hesabı yaradıldı', haradan(req)); return { men: y, ehtiyat: e };
  }));
  r.post('/giris', json, a(async (req, res) => { let d; try { d = await g.daxil(req, res, oxu(S.giris, req.body)); } catch (e) { if (e.status === 401) await x.jurnal('Uğursuz giriş cəhdi', haradan(req)); throw e; } await x.jurnal(`Daxil oldu (${d.usul})`, haradan(req)); return { men: d.men }; }));

  /* ---------- BURADAN AŞAĞI YALNIZ SAHİB ---------- */
  r.use(async (req, res, next) => { req.men = await g.kim(req); if (!req.men) throw new Xeta('Yenidən daxil olun.', 401); next(); });
  const no = (req) => oxu(id, req.params.id), pr = mehdud(5, 15), tezeKod = (req, res, next) => { if (!req.men.tezedir) throw new Xeta('Davam etmək üçün telefondakı kodu yazın.', 428); next(); }, parolLazim = async (req) => { if (pr.dolu('*')) throw new Xeta('Çox cəhd oldu. 15 dəqiqə sonra yenidən yoxlayın.', 429); pr.artir('*'); const [m] = await db.q('select parol from admin where id=$1', [req.men.id]); if (!(await parolYoxla(String(req.body?.kohne ?? ''), m.parol))) throw new Xeta('Hazırkı parol səhvdir.', 400, 'kohne'); pr.sil('*'); };
  r.post('/tesdiq', json, a((req) => g.tesdiqle(req, req.body?.kod)));
  r.post('/cixis', a((req, res) => g.cix(req, res)));
  r.post('/parol', json, a(async (req) => { await parolLazim(req); const y = oxu(S.hesab.pick({ parol: true }), req.body).parol; parolGuclu(y, req.men.ad); await db.q('update admin set parol=$2 where id=$1', [req.men.id, await parolHash(y)]); await g.digerleriniBagla(req); await qeyd(req, 'Parol dəyişdi', haradan(req)); }));
  r.post('/telefon', json, a(async (req) => {
    await parolLazim(req); if (!req.body.gizli) return dest(yeniGizli());
    const gizli = oxu(S.gizli, req.body.gizli), ad = kodYoxla(gizli, String(req.body.kod ?? '').replace(/\s/g, '')); if (!ad) throw new Xeta('Kod uyğun gəlmədi.', 400, 'kod');
    await db.q('update admin set gizli=$2, son_addim=$3 where id=$1', [req.men.id, gizle.sifrele(gizli), ad]); await g.digerleriniBagla(req); await qeyd(req, 'Kod tətbiqi yenidən quruldu', haradan(req)); return { ehtiyat: await yeniKodlar(req.men.id) };
  }));
  r.post('/basqacihazlar', a(async (req) => { const n = await g.digerleriniBagla(req); await qeyd(req, 'Başqa cihazlardan çıxarıldı', `${n} cihaz`); return { say: n }; }));
  r.get('/tehlukesizlik', a(async (req) => ({ jurnal: await db.q('select hadise, hedef, vaxt from jurnal order by id desc limit 100'), ehtiyat: (await db.q('select jsonb_array_length(ehtiyat) n from admin'))[0].n, cihaz: (await db.q('select count(*)::int n from sessiya where son > now()'))[0].n, subyekt: await x.subyektSayi() })));
  r.get('/icmal', a(() => x.icmal()));
  r.get('/statistika', a((req) => x.statistika(oxu(z.coerce.number().int().refine((n) => [7, 30, 90, 365].includes(n)), req.query.gun ?? 30))));
  r.get('/tedbir', a(() => x.tedbirler()));
  r.get('/tedbir/:id', a((req) => x.tedbir(no(req))));
  r.post('/tedbir', json, a(async (req) => { const t = await x.tedbirYaz(null, oxu(S.tedbir, req.body)); await qeyd(req, 'Tədbir yaratdı', t.ad); return t; }));
  r.put('/tedbir/:id', json, a(async (req) => { const t = await x.tedbirYaz(no(req), oxu(S.tedbir, req.body)); await qeyd(req, t.hal === 'legv' ? 'Tədbiri ləğv etdi' : 'Tədbiri dəyişdi', t.ad); return t; }));
  r.delete('/tedbir/:id', a(async (req) => { await x.tedbirSil(no(req)); await qeyd(req, 'Tədbiri sildi', `№${no(req)}`); }));
  r.get('/qeydiyyat', a((req) => x.qeydiyyatlar({ hal: oxu(z.enum(['yeni', 'tesdiq', 'geldi', 'gelmedi', 'legv', 'gozleme', '']).optional(), req.query.hal), axtar: oxu(metn(80).optional(), req.query.axtar) })));
  r.post('/qeydiyyat', json, a((req) => x.yazil({ ...oxu(S.elave, req.body), menbe: 'panel' })));
  r.patch('/qeydiyyat/:id', json, a((req) => x.qeydiyyatDeyis(no(req), oxu(S.qeyd, req.body))));
  r.get('/musteri', a((req) => x.musteriler(oxu(metn(80).optional(), req.query.axtar))));
  r.post('/musteri', json, a(async (req) => { const m = await x.musteriElave(oxu(S.musteriYeni, req.body)); if (!m.kohne) await qeyd(req, 'Müştəri əlavə etdi', `№${m.id}`); return m; }));
  r.get('/musteri/:id', a((req) => x.musteri(no(req))));
  r.put('/musteri/:id', json, a(async (req) => { const m = await x.musteriDeyis(no(req), oxu(S.musteri, req.body)); await qeyd(req, 'Müştərini dəyişdi', `№${m.id}`); return m; }));
  r.delete('/musteri/:id', tezeKod, a(async (req) => { await x.musteriSil(no(req)); await qeyd(req, 'Müştərinin məlumatını sildi', `№${no(req)}`); }));
  r.get('/sorgu', a((req) => x.sorgular({ axtar: oxu(metn(80).optional(), req.query.axtar) })));
  r.patch('/sorgu/:id', json, a((req) => x.sorguHal(no(req), oxu(S.sorguHal, req.body).hal)));
  r.put('/sorgu/:id', json, a((req) => x.sorguDeyis(no(req), oxu(S.sorguDeyis, req.body))));
  r.delete('/sorgu/:id', a(async (req) => { await x.sorguSil(no(req)); await qeyd(req, 'Sorğunu sildi', `№${no(req)}`); }));
  r.get('/tebrik', a(async () => ({ siyahi: await x.tebrikler(365), metn: (await x.param('tebrik'))?.metn || '' })));
  r.post('/tebrik', json, a((req) => x.tebrikYaz(oxu(S.tebrik, req.body))));
  r.get('/adgunu', a(() => x.adgunleri()));
  r.put('/adgunu/:id', json, a((req) => x.adgunuDeyis(no(req), oxu(S.adgunu, req.body))));

  /* ---------- SAYT VƏ FAYLLAR ---------- */
  r.get('/sayt', a(async () => ({ ...(await x.paramlar()), raziliq: await x.raziliq() })));
  r.put('/sayt/:bolme', json, a(async (req) => { const b = oxu(z.enum(Object.keys(SAYT)), req.params.bolme), d = oxu(SAYT[b], req.body); await x.paramYaz(b, d); await qeyd(req, 'Saytı dəyişdi', { huquqi: 'Hüquqi məlumat', elaqe: 'Əlaqə', reyler: 'Rəylər', suallar: 'Suallar', yarisma: 'Yarışma', bonus: 'Bonus', teklifler: 'Təkliflər', tebrik: 'Təbrik mətni' }[b]); return d; }));
  r.get('/tercume', a(() => x.tercumeler()));
  r.put('/tercume', json, a(async (req) => { await x.tercumeYaz(oxu(S.tercume, req.body)); await qeyd(req, 'Saytı dəyişdi', 'Tərcümələr'); }));
  const saxla = async (tip, bayt) => { const i = randomBytes(12).toString('hex'); await db.q('insert into media(id, tip, bayt) values ($1,$2,$3)', [i, tip, bayt]); return `media/${i}`; };
  r.post('/sekil', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '15mb' }), a(async (req) => {
    if (!sekildir(req.body)) throw new Xeta('Bu şəkil açılmadı. JPG, PNG və ya WebP seçin.');
    try { // yenidən yazılır: çəkiliş yeri və cihaz məlumatı şəkildə qalmır
      const s = sharp(req.body, { limitInputPixels: 80e6 }).rotate(), [k, b] = await Promise.all([s.clone().resize(1080, 720, { fit: 'cover', position: 'attention' }).webp({ quality: 84 }).toBuffer(), s.clone().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 86 }).toBuffer()]);
      return { sekil: await saxla('image/webp', k), boyuk: await saxla('image/webp', b) };
    } catch (e) { if (e.code) throw e; throw new Xeta('Bu şəkil açılmadı. Başqa fayl seçin.'); }
  }));
  /* ---------- QALEREYA ---------- */
  r.get('/qalereya', a(() => x.qovluqlar()));
  r.get('/qalereya/:id', a((req) => x.qovluq(no(req))));
  r.post('/qalereya', json, a(async (req) => { const q = await x.qovluqYaz(null, oxu(S.qovluq, req.body)); await qeyd(req, 'Foto qovluğu yaratdı', q.ad); return q; }));
  r.put('/qalereya/:id', json, a(async (req) => { const q = await x.qovluqYaz(no(req), oxu(S.qovluq, req.body)); await qeyd(req, 'Foto qovluğunu dəyişdi', q.ad); return q; }));
  r.delete('/qalereya/:id', a(async (req) => { const q = await x.qovluq(no(req)); unut(await x.qovluqSil(q.id)); await qeyd(req, 'Foto qovluğunu sildi', `${q.ad}, ${q.foto.length} foto`); }));
  /* Uşaq fotosu yalnız valideyn icazəsi təsdiqlənəndə qəbul olunur */
  r.post('/qalereya/:id/foto', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '20mb' }), a(async (req) => {
    if (req.query.icaze !== '1') throw new Xeta('Əvvəl valideyn icazəsini təsdiqləyin.', 400, 'icaze');
    if (!sekildir(req.body)) throw new Xeta('Bu şəkil açılmadı. JPG, PNG və ya WebP seçin.'); const q = no(req); await x.fotoYeri(q); let f;
    try { // yenidən yazılır: çəkiliş yeri və cihaz məlumatı fotoda qalmır
      const sh = sharp(req.body, { limitInputPixels: 80e6 }).rotate(), [k, b] = await Promise.all([sh.clone().resize(900, 900, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(), sh.clone().resize(1800, 1800, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true })]);
      f = { kicik: k, boyuk: b.data, en: b.info.width, hund: b.info.height };
    } catch { throw new Xeta('Bu şəkil açılmadı. Başqa fayl seçin.'); }
    return x.fotoElave(q, f);
  }));
  r.post('/qalereya/:id/bitdi', json, a(async (req) => { const q = await x.qovluq(no(req)); await qeyd(req, 'Foto əlavə etdi, valideyn icazəsini təsdiqlədi', `${q.ad}, ${oxu(z.object({ say: id }), req.body).say} foto`); }));
  r.post('/foto/:id/uz', a((req) => x.fotoUz(no(req))));
  r.delete('/foto/:id', a(async (req) => { unut(await x.fotoSil(no(req))); await qeyd(req, 'Fotonu sildi', `№${no(req)}`); }));
  /* Ana səhifənin videosu: tel (şaquli, telefon) və des (üfüqi, kompüter) ayrıca yüklənir */
  const VP = { tel: 'video_tel', des: 'video' }, VA = { tel: 'telefon', des: 'kompüter' }, vnov = (req) => oxu(z.enum(['tel', 'des']), req.params.nov), kohneSil = async (v) => { if (v) { const L = [v.fayl, v.poster].filter(Boolean).map((f) => f.slice(6)); await db.q('delete from media where id = any($1)', [L]); unut(L); } };
  r.post('/video/:nov', express.raw({ type: 'video/mp4', limit: '26mb' }), a(async (req) => {
    const n = vnov(req); if (!Buffer.isBuffer(req.body) || req.body.toString('latin1', 4, 8) !== 'ftyp') throw new Xeta('MP4 video seçin.');
    const kohne = await x.param(VP[n]), v = { fayl: await saxla('video/mp4', req.body), poster: null }; await x.paramYaz(VP[n], v); await kohneSil(kohne); await qeyd(req, 'Videonu dəyişdi', VA[n]); return v;
  }));
  r.post('/poster/:nov', express.raw({ type: 'image/jpeg', limit: '5mb' }), a(async (req) => {
    const n = vnov(req), v = await x.param(VP[n]); if (!v || !sekildir(req.body)) throw new Xeta('Əvvəl videonu yükləyin.'); let b; try { b = await sharp(req.body).resize(1920, 1920, { fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 78 }).toBuffer(); } catch { throw new Xeta('Videonun ilk kadrı oxunmadı.'); }
    v.poster = await saxla('image/jpeg', b); await x.paramYaz(VP[n], v); return v;
  }));
  r.delete('/video/:nov', a(async (req) => { const n = vnov(req), v = await x.param(VP[n]); await x.paramYaz(VP[n], null); await kohneSil(v); await qeyd(req, 'Videonu sildi', VA[n]); }));
  r.put('/video', json, a(async (req) => { await x.paramYaz('video_qeyd', oxu(z.object({ qeyd: z.boolean() }), req.body).qeyd); await qeyd(req, 'Saytı dəyişdi', 'Video yazısı'); }));
  r.get('/csv/:ne', tezeKod, a(async (req, res) => {
    const vaxt = (d) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Baku', dateStyle: 'short', timeStyle: 'short' }).format(new Date(d)).replace(',', '').replaceAll('/', '.'), tel = (t) => String(t || '').replace(/^\+(994)(\d\d)(\d{3})(\d\d)(\d\d)$/, '$1 $2 $3 $4 $5').replace(/^\+/, ''), gun = (d) => (d ? d.split('-').reverse().join('.') : ''), SH = { yeni: 'Yeni', qiymet: 'Qiymət verildi', razi: 'Razılaşdı', geldi: 'Gəldi', itdi: 'Alınmadı' }, MB = { sayt: 'Sayt', whatsapp: 'WhatsApp', instagram: 'Instagram', zeng: 'Zəng', studiya: 'Studiya', diger: 'Digər' }, H = { yeni: 'Yeni', tesdiq: 'Təsdiqlənib', geldi: 'Gəldi', gelmedi: 'Gəlmədi', legv: 'Ləğv', gozleme: 'Gözləmə' };
    const [bas, setir] = req.params.ne === 'musteri'
      ? [['Ad', 'Telefon', 'Uşaqlar', 'Gəliş sayı', 'Son gəliş', 'Haradan gəlib', 'Son sorğu', 'Kampaniya mesajı', 'Saytda razılıq', 'İmzalı vərəq', 'Qeyd', 'Bazaya düşüb'], (await x.musteriler()).map((m) => [m.ad, tel(m.telefon), m.usaqlar.map((u) => u.ad + (u.dogum ? ` (${gun(u.dogum)})` : '')).join(', '), m.gelis, gun(m.son), MB[m.menbe] || '', SH[m.sorgu] || '', m.reklam ? 'Razıdır' : 'Razılıq yoxdur', m.razi ? vaxt(m.razi) : '', gun(m.imza), m.qeyd, vaxt(m.yaranib)])]
      : req.params.ne === 'sorgu'
      ? [['Ad', 'Telefon', 'Nə istəyir', 'Uşaq sayı', 'Yer', 'Mərhələ', 'Qiymət, AZN', 'Gün', 'Haradan gəlib', 'Qeyd', 'Yazılıb'], (await x.sorgular()).map((s) => [s.ad, tel(s.telefon), s.movzu, s.say, s.yer, SH[s.hal], s.qiymet, gun(s.tarix), MB[s.menbe], s.qeyd, vaxt(s.yaranib)])]
      : [['Kod', 'Tədbir', 'Tarix', 'Valideyn', 'Telefon', 'Uşağın yaşı', 'Uşaq sayı', 'Vəziyyət', 'Qeyd', 'Yazılıb'], (await x.qeydiyyatlar()).map((q) => [q.kod, q.tedbir, gun(q.tarix), q.ad, tel(q.telefon), q.yas, q.say, H[q.hal], q.qeyd, vaxt(q.yaranib)])];
    const F = { musteri: ['Müştərilər', 'musteriler'], sorgu: ['Sorğular', 'sorgular'] }[req.params.ne] || ['Qeydiyyatlar', 'qeydiyyatlar']; await qeyd(req, 'CSV yüklədi', F[0]);
    res.set({ 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${F[1]}.csv"` }).send(csv([bas, ...setir]));
  }));
  r.use(() => { throw new Xeta('Tapılmadı.', 404); });
  return r;
}
/* Excel üçün: UTF-8 BOM, nöqtəli vergül; = + - @ ilə başlayan mətn düstur kimi açılmır */
export const csv = (s) => '\uFEFF' + s.map((r) => r.map((v) => { let t = String(v ?? ''); if (/^[=+\-@\t\r]/.test(t)) t = `'${t}`; return /[;"\n\r]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t; }).join(';')).join('\r\n');
