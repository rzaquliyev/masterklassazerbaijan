import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { bazaAc } from '../server/db.js';
import { server } from '../server/index.js';
import { telefon, bugun, xidmet } from '../server/xidmet.js';
import { kodHesabla, kodYoxla } from '../server/ikiaddim.js';
import { acarlar, blok, parolGuclu } from '../server/qoruma.js';
import http from 'node:http';
process.env.RAILWAY_ENVIRONMENT_ID = 'sinaq'; const SIRR = 'sinaq-ucun-uzun-acar-0123456789-abcdef';

const db = await bazaAc({ qovluq: ':memory:', url: process.env.TEST_DATABASE_URL }), KOD = 'sinaq-kodu-1', YOL = 'gizli-unvan-0123456789', app = await server({ db, prod: false, kod: KOD, yol: YOL, sirr: SIRR });
const h = await new Promise((r) => { const s = app.listen(0, () => r(s)); }), U = `http://localhost:${h.address().port}`;
test.after(async () => { h.close(); await db.bagla(); });
const c = async (m, y, b, { cookie, bas = {}, xam, ip = '10.0.0.1' } = {}) => { if (y.startsWith('/api/') && !['/api/yazil', '/api/sorgu#'].includes(y)) y = `/${YOL}${y}`; const r = await fetch(U + y.replace('#', ''), { method: m, redirect: 'manual', headers: { 'x-real-ip': ip, ...(m !== 'GET' ? { 'x-mk': '1' } : {}), ...(b && !xam ? { 'Content-Type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...bas }, body: b ? (xam ? b : JSON.stringify(b)) : undefined }); const t = await r.text(); let j; try { j = JSON.parse(t); } catch { /* mətn */ } return { s: r.status, j, t, r }; };
const cer = (r) => r.r.headers.get('set-cookie').split(';')[0];
const sonra = new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10);
const TD = { ad: 'Sınaq', tarix: sonra, saat: '12:00', yas_min: 5, yas_max: 9, qiymet: 20, ev: 'gil', sekil: 'img/gil.webp', boyuk: 'img/foto-gil.webp', reng: '#FBB427', metn: 'Mətn', yer: 3, hal: 'aciq' };
const evvelki = (ms, fn) => { const n = Date.now; Date.now = () => n() - ms; try { return fn(); } finally { Date.now = n; } }, bilet = (ms = 5000) => evvelki(ms, () => acarlar(SIRR).bilet());
let ipn = 0; const yeniIp = () => ({ ip: `10.1.${++ipn >> 8}.${ipn & 255}` });
const Y = (o) => ({ bilet: bilet(), nov: 'tedbir', ad: 'Ələkbər Şığıyev', telefon: '055 111 22 33', yas: 7, say: 1, raziyam: true, versiya: RV, reklam: false, acar: randomUUID(), ...o });
const RV = (await xidmet(db).raziliq()).versiya, addim = () => Math.floor(Date.now() / 30000); /* 30 saniyəlik pəncərənin sonuna düşməmək üçün */ const pencere = async () => { const q = 30000 - Date.now() % 30000; if (q < 9000) await new Promise((r) => setTimeout(r, q + 60)); }; let sahib, gizli, ehtiyat, td; const yazil = (o) => db && xid.yazil({ ad: 'Test', telefon: '0551112233', say: 1, acar: randomUUID(), ...o });
const xid = xidmet(db);

test('nömrə eyni şəklə düşür', () => {
  for (const n of ['055 819 99 01', '55 819 99 01', '+994 55 819 99 01', '994558199901', '+994 055 819 99 01', '00994558199901']) assert.equal(telefon(n), '+994558199901', n);
  assert.equal(telefon('+90 532 111 22 33'), '+905321112233'); for (const n of ['', '123', '05581999', '+994 55 819']) assert.throws(() => telefon(n), n);
});
test('admin yolları girişsiz bağlıdır', async () => {
  for (const y of ['icmal', 'tedbir', 'qeydiyyat', 'musteri', 'musteri/1', 'adgunu', 'sayt', 'tehlukesizlik', 'csv/musteri', 'qalereya', 'qalereya/1', 'statistika', 'sorgu', 'tebrik', 'tercume', 'csv/sorgu']) assert.equal((await c('GET', '/api/' + y)).s, 401, y);
  assert.equal((await c('POST', '/api/tedbir', TD)).s, 401); assert.equal((await c('DELETE', '/api/musteri/1')).s, 401);
});
test('panelin ünvanı saytda görünmür, adi ünvanlarda panel yoxdur', async () => {
  const yox = await c('GET', '/yoxdur'); for (const y of ['/admin', '/admin/', '/admin.html', '/admin/admin.js', '/panel', '/login']) { const r = await c('GET', y); assert.equal(r.s, 404, y); assert.equal(r.t, yox.t, y); }
  for (const y of ['men', 'icmal', 'giris', 'csv/musteri']) assert.equal((await fetch(`${U}/api/${y}`)).status, 404, y); assert.equal((await fetch(`${U}/api/giris`, { method: 'POST', headers: { 'x-mk': '1' } })).status, 404);
  for (const y of ['/', '/master-klasslar', '/elaqe', '/mexfilik', '/js/site.js', '/js/core.js', '/js/data.js', '/js/masterklass.js', '/css/style.css']) assert.ok(!/admin|gizli-unvan/i.test((await c('GET', y)).t), y);
  const p = await c('GET', `/${YOL}/`); assert.equal(p.s, 200); assert.match(p.r.headers.get('x-robots-tag'), /noindex/); assert.equal(p.r.headers.get('referrer-policy'), 'no-referrer'); assert.equal((await c('GET', `/${YOL}`)).s, 302);
  for (const y of ['admin/admin.js', 'admin/admin.css', 'img/gil.webp', 'fonts/quicksand-latin-700.woff2']) assert.equal((await c('GET', `/${YOL}/${y}`)).s, 200, y);
  await assert.rejects(server({ db, prod: true, kod: '', yol: '', sirr: SIRR, sayt: 'x.az' }), /PANEL_YOLU/); await assert.rejects(server({ db, prod: true, kod: '', yol: 'admin', sirr: SIRR, sayt: 'x.az' }), /PANEL_YOLU/);
  await assert.rejects(server({ db, prod: true, kod: KOD, yol: YOL, sirr: 'qisa' }), /GIZLI_ACAR/); await assert.rejects(server({ db, prod: true, kod: KOD, yol: YOL, sirr: SIRR }), /SAYT/); await assert.rejects(server({ db, prod: true, kod: 'qisa', yol: YOL, sirr: SIRR, sayt: 'x.az' }), /QURASDIRMA_KODU/);
});
test('telefon kodu RFC 6238 nümunələrinə uyğundur', () => {
  const g = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ'; for (const [t, k] of [[59, '287082'], [1111111109, '081804'], [1111111111, '050471'], [1234567890, '005924'], [2000000000, '279037']]) { assert.equal(kodHesabla(g, Math.floor(t / 30)), k); assert.ok(kodYoxla(g, k, 0, t * 1000)); assert.equal(kodYoxla(g, k, 0, t * 1000 + 95e3), 0); }
});
test('hesab yalnız bir dəfə, quraşdırma və telefon kodu ilə yaranır', async () => { await pencere();
  const v = { qkod: KOD, ad: 'Rza', parol: 'dəniz-kürəkən-47-limon' };
  assert.equal((await c('POST', '/api/qurasdir', { ...v, qkod: 'səhv' })).s, 403); assert.equal((await c('POST', '/api/qurasdir', { ...v, parol: 'qisa' })).j.sahe, 'parol');
  const q = (await c('POST', '/api/qurasdir', v)).j; gizli = q.gizli; assert.match(q.qr, /^<svg/); assert.equal((await db.q('select 1 from admin')).length, 0);
  assert.equal((await c('POST', '/api/qurasdir', { ...v, gizli, kod: '000000' })).j.sahe, 'kod');
  const r = await c('POST', '/api/qurasdir', { ...v, gizli, kod: kodHesabla(gizli, addim() - 1) }); assert.equal(r.s, 200); sahib = cer(r); ehtiyat = r.j.ehtiyat; assert.equal(ehtiyat.length, 8);
  const ck = r.r.headers.get('set-cookie'); for (const x of [/HttpOnly/, /SameSite=Strict/, new RegExp(`Path=/${YOL}`)]) assert.match(ck, x);
  assert.equal((await c('POST', '/api/qurasdir', v)).s, 409); await assert.rejects(db.q(`insert into admin(ad, parol, gizli) values ('b','b','b')`));
  const b = JSON.stringify(await db.q('select * from admin')); assert.ok(!b.includes(gizli)); assert.match(b, /"gizli":"v1\./); assert.ok(!b.includes('kürəkən') && !ehtiyat.some((e) => b.includes(e)));
});
test('parol tək kifayət etmir; kod və ehtiyat kod bir dəfə işləyir', async () => { await pencere();
  const g = (parol, kod) => c('POST', '/api/giris', { parol, kod }), k = kodHesabla(gizli, addim()); assert.equal((await g('dəniz-kürəkən-47-limon', '000000')).s, 401); assert.equal((await g('səhv-parol-000-xx', k)).s, 401);
  const r = await Promise.all([g('dəniz-kürəkən-47-limon', k), g('dəniz-kürəkən-47-limon', k)]); assert.deepEqual(r.map((x) => x.s).sort(), [200, 401]);
  assert.equal((await g('dəniz-kürəkən-47-limon', ehtiyat[0].toUpperCase())).s, 200); assert.equal((await g('dəniz-kürəkən-47-limon', ehtiyat[0])).s, 401);
  const t = (await c('GET', '/api/tehlukesizlik', null, { cookie: sahib })).j; assert.equal(t.ehtiyat, 7); assert.equal(t.cihaz, 3); assert.ok(t.jurnal.some((j) => /Uğursuz/.test(j.hadise)));
  assert.equal((await c('POST', '/api/basqacihazlar', null, { cookie: sahib })).j.say, 2);
});
test('başqa saytdan gələn sorğu keçmir', async () => {
  assert.equal((await c('POST', '/api/tedbir', TD, { cookie: sahib, bas: { origin: 'https://pis.example' } })).s, 403);
  assert.equal((await c('POST', '/api/tedbir', TD, { cookie: sahib, bas: { 'x-mk': '' } })).s, 403);
});
test('tədbir yaranır və sayta düşür', async () => {
  const r = await c('POST', '/api/tedbir', TD, { cookie: sahib }); assert.equal(r.s, 200); td = r.j.id;
  const js = (await c('GET', '/js/data.js')).t, o = new Function(js + ';return TEDBIRLER')().find((t) => t.id === td); assert.deepEqual([o.qalan, o.yas, o.qiymet, o.tarix], [3, [5, 9], 20, sonra]);
  for (const b of [{ ad: '' }, { tarix: '2026-13-40' }, { tarix: '2027-02-30' }, { yas_min: 10 }, { qiymet: -1 }, { ev: 'x' }, { reng: 'red' }, { sekil: 'https://x/y.png' }, { yer: 0 }]) assert.equal((await c('POST', '/api/tedbir', { ...TD, ...b }, { cookie: sahib })).s, 400, JSON.stringify(b));
});
test('saytdan qeydiyyat: razılıqsız və səhv məlumat keçmir', async () => {
  assert.equal((await c('POST', '/api/yazil', Y({ tedbir_id: td, versiya: 'kohne' }), yeniIp())).s, 409);
  for (const b of [{ raziyam: false }, { versiya: undefined }, { telefon: '12' }, { ad: '' }, { yas: 0 }, { say: 0 }, { say: 31 }, { acar: 'x' }, { tedbir_id: undefined }]) assert.equal((await c('POST', '/api/yazil', Y({ tedbir_id: td, ...b }), yeniIp())).s, 400, JSON.stringify(b));
  assert.equal((await db.q('select count(*)::int n from qeydiyyat'))[0].n, 0);
});
test('eyni forma iki dəfə göndərilsə, bir dəfə yazılır', async () => {
  const y = Y({ tedbir_id: td }), [a, b] = await Promise.all([c('POST', '/api/yazil', y, yeniIp()), c('POST', '/api/yazil', y, yeniIp())]); assert.equal(a.j.kod, b.j.kod); assert.match(a.j.kod, /^MK-/);
  assert.equal((await xid.tedbir(td)).dolu, 1); const [r] = await db.q('select * from raziliq'); assert.equal(r.versiya, RV); for (const x of [/qanuni nümayəndə/, /Məqsəd/, /Müddət/, /geri götürmək/, /kənardakı serverində/, /7 iş günü/]) assert.match(r.metn, x); assert.deepEqual(Object.keys(a.j).sort(), ['hal', 'kod']);
});
test('axırıncı yer yalnız bir nəfərə düşür', async () => {
  const r = await Promise.all(Array.from({ length: 12 }, (_, i) => yazil({ tedbir_id: td, telefon: `05022233${10 + i}` })));
  assert.equal(r.filter((x) => x.hal === 'yeni').length, 2); assert.equal(r.filter((x) => x.hal === 'gozleme').length, 10); assert.equal((await xid.tedbir(td)).dolu, 3);
});
test('bir nömrə bir müştəridir', async () => {
  await yazil({ tedbir_id: td, telefon: '+994551112233', ad: 'Başqa yazılış' }); const m = (await xid.musteriler('055 111 22 33')); assert.equal(m.length, 1); assert.equal(m[0].yazilis, 2); assert.equal(m[0].ad, 'Ələkbər Şığıyev');
});
test('ləğv yeri açır, gözləyən yerə keçir, artıq yer verilmir', async () => {
  let t = await xid.tedbir(td); const [a, b] = t.siyahi.filter((q) => q.hal === 'gozleme'), y = t.siyahi.find((q) => q.hal === 'yeni');
  await assert.rejects(xid.qeydiyyatDeyis(a.id, { hal: 'tesdiq' }), /boş yer yoxdur/);
  await xid.qeydiyyatDeyis(y.id, { hal: 'legv' }); await xid.qeydiyyatDeyis(y.id, { hal: 'legv' }); assert.equal((await xid.tedbir(td)).dolu, 2);
  const r = await Promise.allSettled([xid.qeydiyyatDeyis(a.id, { hal: 'tesdiq' }), xid.qeydiyyatDeyis(b.id, { hal: 'tesdiq' })]); assert.equal(r.filter((x) => x.status === 'fulfilled').length, 1); assert.equal((await xid.tedbir(td)).dolu, 3);
  await assert.rejects(xid.qeydiyyatDeyis(r[0].status === 'fulfilled' ? a.id : b.id, { say: 3 }), /boş yer/);
  t = await xid.tedbir(td); assert.equal(t.dolu, t.siyahi.filter((q) => !['legv', 'gozleme'].includes(q.hal)).reduce((s, q) => s + q.say, 0));
});
test('yer sayı yazılanlardan az ola bilmir; yazılanı olan tədbir silinmir', async () => {
  const r = await c('PUT', `/api/tedbir/${td}`, { ...TD, yer: 2 }, { cookie: sahib }); assert.equal(r.s, 409); assert.equal(r.j.sahe, 'yer');
  assert.equal((await c('DELETE', `/api/tedbir/${td}`, null, { cookie: sahib })).s, 409);
  const y = (await c('POST', '/api/tedbir', { ...TD, yer: '', saat: '' }, { cookie: sahib })).j; assert.equal(y.yer, null); assert.equal((await yazil({ tedbir_id: y.id, say: 30 })).hal, 'yeni');
  const b = (await c('POST', '/api/tedbir', TD, { cookie: sahib })).j; assert.equal((await c('DELETE', `/api/tedbir/${b.id}`, null, { cookie: sahib })).s, 200);
});
test('bağlı, gizli və keçmiş tədbirə saytdan yazılmaq olmur', async () => {
  for (const o of [{ hal: 'qaralama' }, { hal: 'legv' }, { tarix: '2026-01-05' }]) { const t = (await c('POST', '/api/tedbir', { ...TD, ...o }, { cookie: sahib })).j; assert.equal((await c('POST', '/api/yazil', Y({ tedbir_id: t.id, telefon: '0509990011' }), yeniIp())).s, 409); }
  const ad = new Function((await c('GET', '/js/data.js')).t + ';return TEDBIRLER')(); assert.ok(ad.every((t) => t.tarix > '2026-02'));
});
test('ad günü sorğusu düşür və tarix yazılır', async () => {
  assert.equal((await c('POST', '/api/yazil', Y({ nov: 'adgunu', ad: 'Nərgiz', telefon: '0703334455', say: 12 }), yeniIp())).s, 200); const [a] = (await c('GET', '/api/adgunu', null, { cookie: sahib })).j; assert.equal(a.say, 12);
  assert.equal((await c('PUT', `/api/adgunu/${a.id}`, { hal: 'tesdiq', tarix: sonra, saat: '15:00', say: 12, qiymet: 300, qeyd: 'Tort' }, { cookie: sahib })).s, 200); assert.equal((await xid.adgunleri())[0].tarix, sonra);
});
test('hamıya açıq fayllarda müştəri məlumatı yoxdur', async () => {
  for (const y of ['/', '/js/data.js', '/master-klasslar.html']) { const t = (await c('GET', y)).t; assert.ok(!/Ələkbər|1112233|0703334455/.test(t), y); }
});
test('CSV Azərbaycan hərflərini saxlayır, düstur açılmır', async () => {
  await yazil({ tedbir_id: td, telefon: '0771234567', ad: '=HYPERLINK("x")' }); const r = await fetch(`${U}/${YOL}/api/csv/musteri`, { headers: { cookie: sahib } }), b = Buffer.from(await r.arrayBuffer()); assert.deepEqual([...b.subarray(0, 3)], [0xef, 0xbb, 0xbf]); const t = b.toString(); assert.match(t, /Ələkbər Şığıyev/); assert.match(t, /"'=HYPERLINK\(""x""\)"/);
});
test('müştəri dəyişir, sonra məlumatı tam silinir', async () => {
  const [m] = await xid.musteriler('0551112233'), g = { ad: m.ad, telefon: m.telefon, qeyd: 'q', reklam: true, imza: '2026-12-20', usaqlar: [{ ad: 'Çinarə', dogum: '2019-05' }] };
  assert.equal((await c('PUT', `/api/musteri/${m.id}`, g, { cookie: sahib })).j.usaqlar[0].ad, 'Çinarə'); const tam = (await c('GET', `/api/musteri/${m.id}`, null, { cookie: sahib })).j; assert.equal(tam.imza, '2026-12-20'); assert.equal(tam.raziliqlar[0].versiya, RV); assert.equal((await c('PUT', `/api/musteri/${m.id}`, { ...g, telefon: '0771234567' }, { cookie: sahib })).s, 409);
  const d = (await xid.tedbir(td)).dolu; assert.equal((await c('DELETE', `/api/musteri/${m.id}`, null, { cookie: sahib })).s, 200); assert.equal((await c('GET', `/api/musteri/${m.id}`, null, { cookie: sahib })).s, 404); assert.equal((await xid.tedbir(td)).dolu, d);
  assert.ok(!JSON.stringify([await db.q('select * from musteri'), await db.q('select * from qeydiyyat'), await db.q('select * from jurnal')]).match(/Ələkbər|551112233/)); assert.equal((await db.q('select count(*)::int n from raziliq where musteri_id=$1', [m.id]))[0].n, 0);
});
test('sayt bölmələri saxlanır', async () => {
  const p = (await c('GET', '/api/sayt', null, { cookie: sahib })).j; for (const b of ['elaqe', 'bonus', 'yarisma', 'reyler', 'suallar', 'teklifler']) assert.equal((await c('PUT', `/api/sayt/${b}`, p[b], { cookie: sahib })).s, 200, b);
  assert.equal((await c('PUT', '/api/sayt/elaqe', { whatsapp: '994501112233', is_saati: '</script>' }, { cookie: sahib })).s, 200); assert.match((await c('GET', '/js/data.js')).t, /994501112233/); const hq = { ad: 'Sınaq MMC', voen: '1234567891', unvan: 'Bakı, Nizami küç. 1', saxlama_ay: 6, xaric: '' }; assert.equal((await c('PUT', '/api/sayt/huquqi', { ...hq, voen: '12' }, { cookie: sahib })).j.sahe, 'voen'); await c('PUT', '/api/sayt/huquqi', hq, { cookie: sahib }); const rz = await xid.raziliq(); assert.notEqual(rz.versiya, RV); assert.match(rz.bendler.join(), /Sınaq MMC \(VÖEN 1234567891\)/); assert.match(rz.bendler.join(), /6 ay/); assert.doesNotMatch(rz.bendler.join(), /kənardakı/); assert.equal((await c('PUT', '/api/sayt/video', {}, { cookie: sahib })).s, 400);
});
test('təkliflər: saytda görünür, gizli qalan düşmür, işləyən bazaya bir dəfə yazılır', async () => {
  const oxu = async () => new Function((await c('GET', '/js/data.js')).t + ';return TEKLIFLER')(), p = (await c('GET', '/api/sayt', null, { cookie: sahib })).j.teklifler, yaz = (v) => c('PUT', '/api/sayt/teklifler', v, { cookie: sahib });
  assert.equal(p.siyahi.length, 15); assert.equal((await oxu()).siyahi.length, 15); for (const t of p.siyahi) assert.equal((await c('GET', '/' + t.sekil)).s, 200, t.sekil);
  assert.equal((await yaz({ ...p, siyahi: [{ ...p.siyahi[0], gorun: false }, { ...p.siyahi[1], ad: 'Yeni ad' }] })).s, 200); const y = await oxu(); assert.deepEqual(y.siyahi.map((t) => t.ad), ['Yeni ad']); assert.ok(!('gorun' in y.siyahi[0]));
  assert.equal((await yaz({ ...p, siyahi: [{ ...p.siyahi[0], sekil: 'https://x.az/a.png' }] })).s, 400); assert.equal((await yaz({ ...p, siyahi: [{ ...p.siyahi[0], ad: '' }] })).j.sahe, 'ad');
  const d = { param: { teklifler: p, elaqe: {} }, tedbirler: [] }; await xid.ilkin(d); assert.equal((await oxu()).siyahi[0].ad, 'Yeni ad', 'dəyişdirilənə toxunmur'); await db.q("delete from param where ad='teklifler'"); assert.deepEqual((await oxu()).siyahi, []); await xid.ilkin(d); assert.equal((await oxu()).siyahi.length, 15);
});
test('statistika: ümumi say yığılır, uydurma ad və robot düşmür, şəxsi məlumat yoxdur', async () => {
  const UA = 'Mozilla/5.0 (iPhone)', say = (h, o = {}) => fetch(`${U}/api/say`, { method: 'POST', headers: { 'x-mk': '1', 'Content-Type': 'application/json', 'x-real-ip': '10.77.0.1', 'user-agent': UA, ...o }, body: JSON.stringify(h) }).then((r) => r.status), st = async (g = 7) => (await c('GET', `/api/statistika?gun=${g}`, null, { cookie: sahib })).j, e = (await st()).cem;
  assert.equal(await say([{ nov: 'baxis', ad: 'ana', ilk: true }, { nov: 'menbe', ad: 'instagram' }, { nov: 'cihaz', ad: 'telefon' }]), 200); await say([{ nov: 'baxis', ad: 'elaqe' }]); await say([{ nov: 'wa', ad: 'teklif', ilk: true }, { nov: 'teklif', ad: 'Bento tort' }, { nov: 'teklif', ad: 'Uydurma' }]); await say([{ nov: 'wa', ad: 'elaqe' }]);
  await say([{ nov: 'wa', ad: '<script>' }, { nov: 'constructor', ad: 'x' }, { nov: 'forma', ad: 'gonderildi' }]); await say([{ nov: 'baxis', ad: 'ana', ilk: true }], { 'user-agent': 'Googlebot/2.1' }); await say({ a: 1 }); assert.equal(await say([{ nov: 'baxis', ad: 'ana' }], { 'x-mk': '' }), 403);
  const d = await st(); assert.deepEqual([d.cem.ziyaret, d.cem.wa, d.cem.wa_klik, d.cem.gonderildi], [1, 1, 2, e.gonderildi]); assert.ok(e.gonderildi > 0, 'saytdan qeydiyyat da sayılır'); assert.deepEqual(d.teklif, [{ ad: 'Bento tort', say: 1 }]); assert.deepEqual(d.wa.map((x) => x.ad).sort(), ['elaqe', 'teklif']); assert.equal(d.gunler.length, 7); assert.equal(d.gunler.at(-1).gun, bugun()); assert.equal(d.gunler.at(-1).ziyaret, 1); assert.deepEqual(d.evvel.ziyaret, 0);
  await db.q(`insert into sayac values ($1::date - 8, 'baxis', 'ana', 5, 4), ($1::date - 900, 'baxis', 'ana', 5, 4)`, [bugun()]); assert.equal((await st()).evvel.ziyaret, 4); assert.equal((await st(30)).cem.ziyaret, 5); await xid.vaxtiBitenler(); assert.equal((await db.q('select count(*)::int n from sayac where gun < now() - interval \'2 years\''))[0].n, 0);
  assert.deepEqual((await db.q(`select column_name c from information_schema.columns where table_name='sayac' and table_schema='studiya' order by 1`)).map((x) => x.c), ['ad', 'gun', 'nefer', 'nov', 'say']); assert.equal((await c('GET', '/api/statistika?gun=9999', null, { cookie: sahib })).s, 400); assert.equal((await xid.icmal()).say.ziyaret, 1);
});
test('stiker albomu: kod, iki cihaz, təkrar sorğu, səhv kod, müddət', async () => {
  const A = 'aaaaaaaaaa', B = 'bbbbbbbbbb', q = (o, ip) => fetch(`${U}/api/albom`, { method: 'POST', headers: { 'x-mk': '1', 'Content-Type': 'application/json', 'x-real-ip': ip || '10.88.0.1' }, body: JSON.stringify(o) }).then(async (r) => ({ s: r.status, j: await r.json() }));
  const y = (await q({ cihaz: A, oz: 9 })).j; assert.match(y.kod, /^[A-Z]{3}[2-9A-HJKMNP-Z]{6}$/); assert.equal(y.ulduz, 9);
  assert.equal((await q({ kod: y.kod, cihaz: B, oz: 0 })).j.ulduz, 9); assert.equal((await q({ kod: y.kod, cihaz: B, oz: 3 })).j.ulduz, 12); assert.equal((await q({ kod: y.kod, cihaz: B, oz: 3 })).j.ulduz, 12, 'təkrar sorğu ikiqat saymır'); assert.equal((await q({ kod: y.kod, cihaz: A, oz: 2 })).j.ulduz, 12, 'azalmır'); assert.equal((await q({ kod: y.kod, cihaz: A, oz: 10 })).j.ulduz, 13);
  for (const o of [{ cihaz: 'x', oz: 1 }, { cihaz: A, oz: -1 }, { cihaz: A, oz: 1e9 }, { kod: "a'; drop", cihaz: A, oz: 1 }]) assert.equal((await q(o)).s, 400);
  assert.equal((await q({ kod: 'AYI222222', cihaz: A, oz: 1 })).j.sahe, 'kod'); let s; for (let i = 0; i < 16; i++) s = (await q({ kod: 'AYI22222' + (i % 7 + 2), cihaz: A, oz: 1 }, '10.88.0.2')).s; assert.equal(s, 429, 'kod axtarmaq dayanır');
  const d = (await c('GET', '/api/statistika', null, { cookie: sahib })).j.albom; assert.deepEqual(d, { cem: 1, acilan: 1, aktiv: 1 }); assert.deepEqual((await db.q(`select column_name c from information_schema.columns where table_name='albom' and table_schema='studiya' order by 1`)).map((x) => x.c), ['acilis', 'cihaz', 'kod', 'son', 'yaranib']);
  await db.q(`update albom set son = son - 366`); await xid.vaxtiBitenler(); assert.equal((await q({ kod: y.kod, cihaz: A, oz: 10 }, '10.88.0.3')).s, 404);
});
test('şəkil yenidən yazılır, məkan məlumatı qalmır; başqa fayl keçmir', async () => {
  const j = await sharp({ create: { width: 2000, height: 1500, channels: 3, background: '#fa0' } }).withExif({ IFD0: { Copyright: 'GIZLI' }, IFD3: { GPSLatitudeRef: 'N' } }).jpeg().toBuffer(), y = (b, t) => c('POST', '/api/sekil', b, { cookie: sahib, xam: true, bas: { 'Content-Type': t } });
  const r = await y(j, 'image/jpeg'); assert.equal(r.s, 200); const b = Buffer.from(await (await fetch(`${U}/${r.j.boyuk}`)).arrayBuffer()), m = await sharp(b).metadata(); assert.deepEqual([m.format, m.width, m.exif], ['webp', 1600, undefined]);
  assert.equal((await y(Buffer.from('<svg onload=x>'), 'image/png')).s, 400); const svg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="90" height="90"><rect width="90" height="90"/>${' '.repeat(200)}</svg>`); assert.equal((await y(svg, 'image/png')).s, 400, 'SVG keçmir'); await assert.rejects(sharp(svg).toBuffer()); assert.equal((await y(Buffer.concat([j.subarray(0, 3), Buffer.alloc(500, 7)]), 'image/jpeg')).s, 400, 'pozuq JPG'); assert.equal((await y(Buffer.from('x'), 'text/html')).s, 400); assert.equal((await c('GET', '/media/../server/db.js')).s, 404);
});
test('qalereya: qovluq, icazə, gizlətmək, üz qabığı, silmək', async () => {
  const S = { cookie: sahib }, data = async () => new Function((await c('GET', '/js/qalereya-data.js')).t + ';return QALEREYA')(), foto = async (id, en, hund, sorgu = '?icaze=1', o = S) => c('POST', `/api/qalereya/${id}/foto${sorgu}`, await sharp({ create: { width: en, height: hund, channels: 3, background: '#3af' } }).withExif({ IFD3: { GPSLatitudeRef: 'N' } }).jpeg().toBuffer(), { ...o, xam: true, bas: { 'Content-Type': 'image/jpeg' } });
  assert.deepEqual(await data(), []); const V = { qrup: 'bayram', ad: 'Novruz', tarix: '2026-03-20', gorun: true };
  for (const o of [{ qrup: 'x' }, { ad: '' }, { tarix: '2026-02-31' }]) assert.equal((await c('POST', '/api/qalereya', { ...V, ...o }, S)).s, 400);
  const q = (await c('POST', '/api/qalereya', V, S)).j, m = (await c('POST', '/api/qalereya', { ...V, qrup: 'mekan', ad: 'Metropark ƏTM', tarix: '' }, S)).j; assert.deepEqual(await data(), [], 'boş qovluq saytda görünmür');
  assert.equal((await foto(q.id, 100, 80, '?icaze=1', {})).s, 401); assert.equal((await foto(q.id, 100, 80, '')).j.sahe, 'icaze'); assert.equal((await foto(999, 100, 80)).s, 404);
  const a = (await foto(q.id, 3000, 2000)).j, b = (await foto(q.id, 800, 1200)).j; assert.deepEqual([a.en, a.hund, b.en, b.hund], [1800, 1200, 800, 1200]); await foto(m.id, 400, 400);
  const s = Buffer.from(await (await fetch(`${U}/${a.boyuk}`)).arrayBuffer()), md = await sharp(s).metadata(); assert.deepEqual([md.format, md.exif], ['webp', undefined]); assert.equal((await c('GET', `/${a.kicik}`)).r.headers.get('x-robots-tag'), 'noindex');
  let d = await data(); assert.deepEqual(d.map((x) => [x.qrup, x.ad, x.foto.length]), [['bayram', 'Novruz', 2], ['mekan', 'Metropark ƏTM', 1]]); assert.ok(!('gorun' in d[0])); assert.equal(d[0].foto[0].b, a.boyuk);
  assert.equal((await c('POST', `/api/foto/${b.id}/uz`, null, S)).s, 200); assert.equal((await data())[0].foto[0].b, b.boyuk); assert.equal((await c('GET', '/api/qalereya', null, S)).j.find((x) => x.id === q.id).uz, b.kicik);
  assert.equal((await c('PUT', `/api/qalereya/${m.id}`, { ...V, qrup: 'mekan', ad: 'Metropark', gorun: false }, S)).s, 200); assert.equal((await data()).length, 1); assert.equal((await c('POST', `/api/qalereya/${q.id}/bitdi`, { say: 2 }, S)).s, 200);
  assert.equal((await c('DELETE', `/api/foto/${b.id}`, null, S)).s, 200); assert.equal((await c('GET', `/${b.boyuk}`)).s, 404); assert.equal((await c('GET', `/${b.kicik}`)).s, 404);
  assert.equal((await c('DELETE', `/api/qalereya/${q.id}`, null, S)).s, 200); assert.equal((await c('GET', `/${a.boyuk}`)).s, 404, 'silinən qovluğun fotosu açılmır'); assert.deepEqual(await data(), []); await c('DELETE', `/api/qalereya/${m.id}`, null, S); assert.equal((await db.q('select count(*)::int n from foto'))[0].n, 0); assert.equal((await c('DELETE', `/api/qalereya/${q.id}`, null, S)).s, 404);
});
test('telefon və kompüter videosu ayrıca yüklənir, hissə-hissə oxunur, silinir', async () => {
  const vid = (n, k = 7) => Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypmp42'), Buffer.alloc(n, k)]), yuk = (n, b, s = sahib) => c('POST', `/api/video/${n}`, b, { cookie: s, xam: true, bas: { 'Content-Type': 'video/mp4' } }), ana = async (y = '/') => (await c('GET', y)).t, jpg = await sharp({ create: { width: 720, height: 1280, channels: 3, background: '#c33' } }).jpeg().toBuffer();
  assert.equal((await c('GET', '/video/mekan-tel.mp4')).s, 200); assert.equal((await c('GET', '/img/poster-tel.jpg')).s, 200); assert.equal((await c('GET', '/video/mekan.mp4')).s, 200); assert.equal((await yuk('des', vid(50), '')).s, 401); assert.equal((await yuk('yan', vid(50))).s, 400); assert.equal((await yuk('des', Buffer.alloc(200, 1))).s, 400);
  assert.equal((await yuk('des', vid(5000))).s, 200); const r = await fetch(U + '/video/mekan.mp4', { headers: { range: 'bytes=0-99' } }); assert.equal(r.status, 206); assert.equal(r.headers.get('content-range'), 'bytes 0-99/5012');
  for (const [y, k] of [['/', ''], ['/ru/', '../'], ['/en/', '../']]) { const h = await ana(y); assert.ok(h.includes(`<source media="(min-aspect-ratio:4/5)" src="${k}video/mekan.mp4" type="video/mp4"><source src="${k}video/mekan-tel.mp4"`), y); }
  const o = async (y) => (await (await fetch(U + y)).arrayBuffer()).byteLength; assert.equal(await o('/video/mekan-tel.mp4'), 5012, 'tək video hər ekranda oynayır');
  assert.equal((await yuk('tel', vid(3000))).s, 200); assert.equal((await c('POST', '/api/poster/tel', jpg, { cookie: sahib, xam: true, bas: { 'Content-Type': 'image/jpeg' } })).s, 200); assert.equal(await o('/video/mekan-tel.mp4'), 3012); assert.equal(await o('/video/mekan.mp4'), 5012);
  for (const y of ['/', '/ru/', '/en/']) assert.equal((await ana(y)).match(/<source [^>]*type="video\/mp4">/g).length, 2, y); const md = await sharp(Buffer.from(await (await fetch(U + '/img/poster-tel.jpg')).arrayBuffer())).metadata(); assert.deepEqual([md.width, md.height], [720, 1280]); const f = (await xid.param('video')).fayl; assert.equal((await yuk('des', vid(700))).s, 200); assert.equal((await c('GET', `/${f}`)).s, 404); assert.equal(await o('/video/mekan.mp4'), 712);
  assert.match(await ana('/ru/'), /Иллюстративное видео/); assert.equal((await c('PUT', '/api/video', { qeyd: false }, { cookie: sahib })).s, 200); assert.doesNotMatch(await ana(), /video-q/); await c('PUT', '/api/video', { qeyd: true }, { cookie: sahib });
  for (const n of ['des', 'tel']) assert.equal((await c('DELETE', `/api/video/${n}`, null, { cookie: sahib })).s, 200); assert.ok(await o('/video/mekan-tel.mp4') > 1e6); assert.ok(await o('/video/mekan.mp4') > 1e6);
});
test('təhlükəsizlik başlıqları və tapılmayan səhifə', async () => {
  const r = await c('GET', '/'); assert.equal(r.s, 200); assert.match(r.r.headers.get('content-security-policy'), /script-src 'self' 'sha256-/); assert.equal((await c('GET', '/yoxdur')).s, 404); assert.equal((await c('GET', '/api/yoxdur', null, { cookie: sahib })).s, 404);
});
test('forma bileti: saxta, köhnə, çox tez və təkrar işlənən bilet keçmir', async () => {
  const v = (await xid.raziliq()).versiya, t = (await c('POST', '/api/tedbir', { ...TD, yer: '' }, { cookie: sahib })).j.id, g = (o) => c('POST', '/api/yazil', Y({ tedbir_id: t, versiya: v, telefon: '0558880011', ...o }), yeniIp()), b = bilet();
  assert.equal((await g({ bilet: 'x.y.z' })).s, 409); assert.equal((await g({ bilet: b.slice(0, -2) + 'aa' })).s, 409); assert.equal((await g({ bilet: '' })).s, 409); assert.equal((await g({ bilet: bilet(7 * 36e5) })).s, 409); assert.equal((await g({ bilet: (await c('GET', '/api/bilet')).j?.bilet ?? acarlar(SIRR).bilet() })).s, 429);
  const acar = randomUUID(), k = await g({ bilet: b, acar }); assert.equal(k.s, 200); assert.equal((await g({ bilet: b, acar })).j.kod, k.j.kod); assert.equal((await g({ bilet: b })).s, 409); assert.equal((await g({ say: 7 })).j.sahe, 'say');
});
test('yad kod ada, qeydə yazılsa da mətn kimi qalır', async () => {
  const v = (await xid.raziliq()).versiya, t = (await c('POST', '/api/tedbir', { ...TD, ad: '</script><script>alert(1)</script>', yer: '' }, { cookie: sahib })).j, js = (await c('GET', '/js/data.js')).t; assert.equal(new Function(js + ';return TEDBIRLER')().find((x) => x.id === t.id).ad, '</script><script>alert(1)</script>');
  assert.equal((await c('POST', '/api/yazil', Y({ tedbir_id: t.id, versiya: v, ad: "x'); drop table studiya.musteri;--", telefon: '0558880012' }), yeniIp())).s, 200); assert.ok((await xid.musteriler("drop table")).length); assert.equal((await xid.musteriler("%' or 1=1 --")).length, 0); assert.equal((await xid.musteriler('%')).length, 0);
});
test('müştəri siyahısını yükləmək və silmək təzə telefon kodu istəyir', async () => { await pencere();
  await db.q(`update sessiya set tesdiq = now() - interval '11 minutes'`); const [m] = await xid.musteriler('0558880012');
  assert.equal((await c('GET', '/api/csv/musteri', null, { cookie: sahib })).s, 428); assert.equal((await c('DELETE', `/api/musteri/${m.id}`, null, { cookie: sahib })).s, 428); assert.equal((await c('GET', '/api/icmal', null, { cookie: sahib })).s, 200);
  await db.q('update admin set son_addim = 0'); const k = kodHesabla(gizli, addim()); assert.equal((await c('POST', '/api/tesdiq', { kod: '000000' }, { cookie: sahib })).s, 400); assert.equal((await c('POST', '/api/tesdiq', { kod: k }, { cookie: sahib })).s, 200); assert.equal((await c('POST', '/api/tesdiq', { kod: k }, { cookie: sahib })).s, 400);
  assert.equal((await c('GET', '/api/csv/musteri', null, { cookie: sahib })).s, 200); assert.equal((await c('DELETE', `/api/musteri/${m.id}`, null, { cookie: sahib })).s, 200);
});
test('2 saat toxunulmayan panel bağlanır', async () => { await db.q(`update sessiya set fealiyyet = now() - interval '121 minutes'`); assert.equal((await c('GET', '/api/icmal', null, { cookie: sahib })).s, 401); await db.q('update sessiya set fealiyyet = now()'); assert.equal((await c('GET', '/api/icmal', null, { cookie: sahib })).s, 200); });
test('sındırma cəhdləri: yol keçidi, saxta mənbə, qırıq sorğu', async () => {
  const xam = (yol, bas = {}, met = 'GET') => new Promise((ok) => { const q = http.request({ port: h.address().port, path: yol, method: met, headers: bas }, (r) => { let t = ''; r.on('data', (d) => { t += d; }); r.on('end', () => ok({ s: r.statusCode, t })); }); q.on('error', () => ok({ s: 0, t: '' })); q.end(); });
  for (const y of ['/../package.json', '/..%2f..%2fpackage.json', '/%2e%2e/server/index.js', '/media/..%2f..%2fserver%2fdb.js', '/.env', '/.git/config', '/server/ilkin.json', '/package.json', '/%00', '/%E0%A4%A', `/${YOL}/admin/..%2f..%2fpackage.json`, `/${YOL}/../package.json`, '/js/../../server/db.js']) { const r = await xam(y); assert.ok([400, 404].includes(r.s), `${y} → ${r.s}`); assert.ok(!/dependencies|pg\.Pool|import /.test(r.t), y); }
  for (const o of ['null', 'https://pis.example', 'xxx']) assert.equal((await c('POST', '/api/tedbir', TD, { cookie: sahib, bas: { origin: o } })).s, 403, o); assert.equal((await c('POST', '/api/tedbir', TD, { cookie: sahib, bas: { 'sec-fetch-site': 'cross-site' } })).s, 403);
  assert.equal((await xam('/', {}, 'TRACE')).s, 405); assert.equal((await c('GET', '/api/qeydiyyat?hal=yeni&hal=legv', null, { cookie: sahib })).s, 400); assert.equal((await c('GET', '/api/tedbir/1%20or%201=1', null, { cookie: sahib })).s, 400); assert.equal((await c('GET', '/api/tedbir/99999999999999', null, { cookie: sahib })).s, 400);
  const q = await fetch(`${U}/${YOL}/api/tedbir`, { method: 'POST', headers: { 'x-mk': '1', cookie: sahib, 'content-type': 'application/json' }, body: '{pis' }); assert.equal(q.status, 400); assert.ok(!/at |node_modules/.test(await q.text())); assert.equal((await c('POST', '/api/tedbir', { ...TD, metn: 'x'.repeat(3e5) }, { cookie: sahib })).s, 413);
});
test('real rejim: yad Host, http və www düzgün idarə olunur', async () => {
  const a2 = await server({ db, prod: true, kod: 'uzun-kod-0123456789', yol: YOL, sirr: SIRR, sayt: 'masterklas.az' }), s2 = await new Promise((r) => { const s = a2.listen(0, () => r(s)); });
  const g = (host, yol = '/', proto = 'https') => new Promise((ok) => http.get({ port: s2.address().port, path: yol, headers: { host, 'x-forwarded-proto': proto } }, (r) => { r.resume(); ok({ s: r.statusCode, l: r.headers.location, h: r.headers }); }));
  try {
    assert.equal((await g('pis.example')).s, 421); assert.equal((await g('pis.example', '/', 'http')).s, 421); assert.equal((await g('masterklas.az', '/elaqe', 'http')).l, 'https://masterklas.az/elaqe'); assert.equal((await g('www.masterklas.az', '/elaqe')).l, 'https://masterklas.az/elaqe'); assert.equal((await g('www.masterklas.az', '//pis.example')).l, 'https://masterklas.az/'); assert.equal((await g('healthcheck.railway.app', '/saglam', 'http')).s, 200);
    assert.ok(!(await g('masterklas.az')).h['x-robots-tag'], 'öz domeni axtarışa açıqdır');
    /* Əvvəl Railway ünvanı tək: axtarışa düşmür. Sonra öz domeni birinci: köhnə ünvanın səhifələri ora yönlənir, panel və API yerində qalır */
    for (const [sayt, tek] of [['a-1.up.railway.app', 1], ['masterklas.az,a-1.up.railway.app', 0]]) { const a3 = await server({ db, prod: true, kod: 'uzun-kod-0123456789', yol: YOL, sirr: SIRR, sayt }), s3 = await new Promise((r) => { const s = a3.listen(0, () => r(s)); }), q = (p) => new Promise((ok) => http.get({ port: s3.address().port, path: p, headers: { host: 'a-1.up.railway.app', 'x-forwarded-proto': 'https' } }, (r) => { r.resume(); ok({ s: r.statusCode, l: r.headers.location, n: r.headers['x-robots-tag'] }); }));
      try { if (tek) { for (const p of ['/', '/elaqe', '/master-klass/bento-tort']) { const r = await q(p); assert.equal(r.s, 200, p); assert.equal(r.n, 'noindex'); } assert.equal((await q('/elaqe.html')).l, 'https://a-1.up.railway.app/elaqe'); } else { assert.deepEqual([(await q('/ru/ad-gunu?a=1')).s, (await q('/ru/ad-gunu?a=1')).l], [301, 'https://masterklas.az/ru/ad-gunu?a=1']); assert.equal((await q(`/${YOL}/`)).s, 200); assert.equal((await q('/js/data.js')).s, 200); } } finally { s3.close(); s3.closeAllConnections(); } }
    const r = await g('masterklas.az'); assert.equal(r.s, 200); assert.match(r.h['strict-transport-security'], /max-age=31536000/); assert.match(r.h['content-security-policy'], /upgrade-insecure-requests/); assert.ok(!r.h['x-powered-by']);
  } finally { s2.close(); s2.closeAllConnections(); }
});
test('sirlər bir dəfə yaranır, diskdə qalır, dəyişən üstündür', async () => {
  const fs = await import('node:fs'), os = await import('node:os'), { sirler } = await import('../server/sirler.js'), d = fs.mkdtempSync(os.tmpdir() + '/mk-'), e = { NODE_ENV: 'production', RAILWAY_VOLUME_MOUNT_PATH: d };
  const a = sirler(e); assert.deepEqual(sirler(e), a); assert.ok(a.yol.length >= 30 && a.sirr.length >= 64 && a.kod.length >= 24); assert.equal(fs.statSync(d + '/.masterklass-sirler.json').mode & 0o777, 0o600);
  assert.equal(sirler({ ...e, PANEL_YOLU: 'oz-unvanim' }).yol, 'oz-unvanim'); assert.equal(sirler({ NODE_ENV: 'production' }).yol, undefined); fs.writeFileSync(d + '/.masterklass-sirler.json', 'qırıq'); assert.throws(() => sirler(e));
});
test('IPv6 bir blok sayılır, asan parol keçmir', () => {
  assert.equal(blok('2a01:4f8:1:2:3:4:5:6'), blok('2a01:4f8:1:2::9')); assert.notEqual(blok('2a01:4f8:1:3::1'), blok('2a01:4f8:1:2::1')); assert.equal(blok('1.2.3.4'), '1.2.3.4');
  for (const p of ['aaaaaaaaaaaa', 'masterklas123', 'Parol123456789'.slice(0, 13), 'qwerty123456', 'rzarzarza123456']) assert.throws(() => parolGuclu(p, 'Rza'), p); parolGuclu('dəniz-kürəkən-47-limon', 'Rza');
});
test('saxlanma müddəti bitən müştəri silinir, qalanı qalır', async () => {
  const t = (await c('POST', '/api/tedbir', { ...TD, tarix: '2025-01-10', yer: '' }, { cookie: sahib })).j; await yazil({ tedbir_id: t.id, telefon: '0559000001', ad: 'Köhnə', menbe: 'panel' }); await yazil({ tedbir_id: td, telefon: '0559000002', ad: 'Təzə' });
  await db.q(`update musteri set yaranib='2025-01-01' where telefon in ('+994559000001','+994559000002')`); await db.q(`update qeydiyyat set yaranib='2025-01-01' where tedbir_id=$1`, [t.id]);
  assert.equal(await xid.vaxtiBitenler(), 1); assert.equal((await xid.musteriler('0559000001')).length, 0); assert.equal((await xid.musteriler('0559000002')).length, 1); assert.equal(await xid.vaxtiBitenler(), 0);
});
/* '/api/sorgu#' saytın açıq ünvanıdır, '/api/sorgu' isə paneldəki */
const SO = async (o) => ({ bilet: bilet(), ad: 'Türkanə', telefon: '0559998877', teklif: [(await xid.param('teklifler')).siyahi.find((t) => t.gorun).ad], say: 12, yer: 'Məktəb', raziyam: true, versiya: (await xid.raziliq(true)).versiya, reklam: false, acar: randomUUID(), ...o });
test('qiymət sorğusu bazaya düşür, razılıqsız və uydurma təklif keçmir', async () => {
  for (const [b, s] of [[{ raziyam: false }, 400], [{ telefon: '12' }, 400], [{ ad: '' }, 400], [{ say: 0 }, 400], [{ say: 501 }, 400], [{ teklif: [] }, 400], [{ teklif: ['uydurma'] }, 409], [{ versiya: 'kohne' }, 409], [{ bilet: 'x.y.z' }, 409], [{ bilet: bilet(100) }, 429]]) assert.equal((await c('POST', '/api/sorgu#', await SO(b), yeniIp())).s, s, JSON.stringify(b));
  assert.equal((await db.q('select count(*)::int n from sorgu'))[0].n, 0); const v = await SO({}), r = await Promise.all([c('POST', '/api/sorgu#', v, yeniIp()), c('POST', '/api/sorgu#', v, yeniIp())]); assert.deepEqual(r.map((x) => x.s), [200, 200]);
  assert.equal((await c('POST', '/api/sorgu#', await SO({ sirket: 'robot', ad: 'Robot' }), yeniIp())).s, 200); const L = (await c('GET', '/api/sorgu', null, { cookie: sahib })).j; assert.equal(L.length, 1); assert.deepEqual([L[0].ad, L[0].movzu, L[0].say, L[0].yer, L[0].hal, L[0].menbe], ['Türkanə', v.teklif[0], 12, 'Məktəb', 'yeni', 'sayt']);
  const m = (await c('GET', `/api/musteri/${L[0].musteri_id}`, null, { cookie: sahib })).j; assert.equal(m.menbe, 'sayt'); assert.equal(m.raziliqlar.length, 1); assert.doesNotMatch(m.raziliqlar[0].metn, /uşağın adı|valideyni/); assert.match(m.raziliqlar[0].metn, /qiymət sorğunuza/); assert.equal(m.sorgular.length, 1);
  assert.ok(!(await c('GET', '/js/data.js')).t.includes('Türkanə'));
});
test('sorğunun mərhələləri və qiyməti', async () => {
  const k = { cookie: sahib }, [q] = await xid.sorgular(), bu = async () => (await c('GET', '/api/icmal', null, k)).j.sorgu.map((x) => x.id); assert.deepEqual(await bu(), [q.id]);
  const g = { movzu: q.movzu, say: '15', yer: 'Bağça', qiymet: '250', tarix: '', qeyd: 'Axşam', hal: 'qiymet' }, r = (await c('PUT', `/api/sorgu/${q.id}`, g, k)).j; assert.deepEqual([r.qiymet, r.say, r.tarix, r.hal], [250, 15, null, 'qiymet']); assert.deepEqual(await bu(), []);
  await db.q(`update sorgu set deyisib = now() - interval '4 days'`); assert.deepEqual(await bu(), [q.id]); for (const b of [{ hal: 'x' }, { qiymet: -1 }, { say: 0 }, { tarix: '2026-02-30' }, { movzu: '' }]) assert.equal((await c('PUT', `/api/sorgu/${q.id}`, { ...g, ...b }, k)).s, 400, JSON.stringify(b));
  assert.equal((await c('PATCH', `/api/sorgu/${q.id}`, { hal: 'razi' }, k)).s, 200); assert.deepEqual(await bu(), []); await c('PUT', `/api/sorgu/${q.id}`, { ...g, hal: 'razi', tarix: sonra }, k); assert.deepEqual(await bu(), [q.id]);
  await c('PATCH', `/api/sorgu/${q.id}`, { hal: 'geldi' }, k); assert.equal((await xid.statistika(30)).sorgu.geldi, 1); assert.equal((await xid.musteriler('Türkanə'))[0].sorgu, 'geldi'); assert.equal((await c('PATCH', '/api/sorgu/99999', { hal: 'razi' }, k)).s, 404);
  assert.equal((await c('GET', '/api/sorgu?axtar=055999', null, k)).j.length, 1); assert.equal((await c('GET', '/api/sorgu?axtar=yoxdur', null, k)).j.length, 0);
});
test('müştəri əl ilə əlavə olunur, eyni nömrə ikiləşmir', async () => {
  const k = { cookie: sahib }, v = (o) => ({ ad: 'Könül', telefon: '0501234567', menbe: 'instagram', reklam: false, qeyd: 'Axşam yazın', movzu: '', say: '', acar: randomUUID(), ...o });
  const a = (await c('POST', '/api/musteri', v(), k)).j; assert.equal(a.kohne, false); assert.equal((await xid.musteri(a.id)).menbe, 'instagram'); assert.equal((await xid.musteri(a.id)).sorgular.length, 0);
  const w = v({ ad: 'Başqa ad', telefon: '+994 50 123 45 67', movzu: 'Ad günü', say: '10', menbe: 'zeng', qeyd: 'İkinci' }); for (let i = 0; i < 2; i++) assert.deepEqual((await c('POST', '/api/musteri', w, k)).j, { id: a.id, kohne: true });
  const m = await xid.musteri(a.id); assert.equal(m.ad, 'Könül'); assert.equal(m.menbe, 'instagram'); assert.equal(m.sorgular.length, 1); assert.equal(m.sorgular[0].menbe, 'zeng'); assert.match(m.qeyd, /^Axşam yazın\nİkinci/);
  for (const b of [{ ad: '' }, { telefon: '1' }, { menbe: 'x' }, { acar: 'x' }]) assert.equal((await c('POST', '/api/musteri', v(b), k)).s, 400); assert.equal((await c('POST', '/api/musteri', v())).s, 401);
});
test('uşağın ad günü saytdan düşür və təbrik siyahısı düz hesablanır', async () => {
  const k = { cookie: sahib }, t = (await c('POST', '/api/tedbir', { ...TD, yer: '' }, k)).j.id, vr = (await xid.raziliq()).versiya, g = (o) => c('POST', '/api/yazil', Y({ tedbir_id: t, versiya: vr, ad: 'Səidə', telefon: '0776665544', ...o }), yeniIp());
  for (const b of [{ dogum: '05-14' }, { usaq: 'Ayan', dogum: '02-30' }, { usaq: 'Ayan', dogum: '13-01' }, { usaq: 'Ayan', dogum: '2019-05-14' }]) assert.equal((await g(b)).s, 400, JSON.stringify(b));
  assert.equal((await g({ usaq: 'Ayan' })).s, 200); assert.equal((await g({ usaq: 'ayan', dogum: '02-29' })).s, 200); assert.equal((await g({ usaq: 'Ayan', dogum: '01-01' })).s, 200); assert.equal((await g({ usaq: 'İlkin', dogum: '01-02' })).s, 200);
  const [m] = await xid.musteriler('0776665544'); assert.deepEqual(m.usaqlar, [{ ad: 'Ayan', dogum: '02-29' }, { ad: 'İlkin', dogum: '01-02' }]);
  const L = async (g_, n = 14) => (await xid.tebrikler(n, g_)).filter((x) => x.musteri_id === m.id).map((x) => [x.usaq, x.tarix, x.qalan, x.edilib]);
  assert.deepEqual(await L('2027-02-28'), [['Ayan', '2027-02-28', 0, false]]); assert.deepEqual(await L('2028-02-28'), [['Ayan', '2028-02-29', 1, false]]); assert.deepEqual(await L('2026-12-25'), [['İlkin', '2027-01-02', 8, false]]); assert.deepEqual(await L('2027-01-05'), [['İlkin', '2027-01-02', -3, false]]); assert.deepEqual(await L('2027-01-06'), []);
  assert.equal((await c('POST', '/api/tebrik', { musteri_id: m.id, usaq: 'İlkin', il: 2027, edilib: true }, k)).s, 200); assert.deepEqual(await L('2027-01-02'), [['İlkin', '2027-01-02', 0, true]]); assert.deepEqual(await L('2027-01-03'), []); assert.deepEqual(await L('2028-01-02'), [['İlkin', '2028-01-02', 0, false]]);
  assert.equal((await c('POST', '/api/tebrik', { musteri_id: m.id, usaq: 'Yad', il: 2027, edilib: true }, k)).s, 404); await c('POST', '/api/tebrik', { musteri_id: m.id, usaq: 'İlkin', il: 2027, edilib: false }, k); assert.equal((await L('2027-01-02'))[0][3], false);
  const tb = (await c('GET', '/api/tebrik', null, k)).j; assert.match(tb.metn, /\{uşaq\}/); assert.equal((await c('PUT', '/api/sayt/tebrik', { metn: 'Təbrik edirik, {uşaq}!' }, k)).s, 200); assert.equal((await c('GET', '/api/icmal', null, k)).j.tebrikMetni, 'Təbrik edirik, {uşaq}!');
  for (const d of ['2019-05-14', '05-14', '2019-05', '']) assert.equal((await c('PUT', `/api/musteri/${m.id}`, { ad: m.ad, telefon: m.telefon, qeyd: '', reklam: false, imza: null, usaqlar: [{ ad: 'Ayan', dogum: d }] }, k)).s, 200, d); assert.equal((await xid.tebrikler(365)).filter((x) => x.musteri_id === m.id).length, 0);
});
test('müştəri silinəndə sorğu və təbriklər də silinir, sorğu müddəti uzadır', async () => {
  const [m] = await xid.musteriler('Türkanə'); await db.q(`update musteri set yaranib = now() - interval '5 years' where id=$1`, [m.id]); await xid.vaxtiBitenler(); assert.ok(await xid.musteri(m.id)); await db.q(`update sorgu set yaranib = now() - interval '5 years', tarix = null where musteri_id=$1`, [m.id]);
  await xid.vaxtiBitenler(); await assert.rejects(xid.musteri(m.id)); assert.equal((await db.q('select count(*)::int n from sorgu where musteri_id=$1', [m.id]))[0].n, 0);
});
test('rus və ingilis səhifələri: mətn, məlumat və ünvanlar', async () => {
  for (const [d, l, s] of [['ru', /Записаться/, /Мастер-классы/], ['en', /Sign Up/, /Workshops/]]) {
    const r = await c('GET', `/${d}`); assert.equal(r.s, 301); assert.equal(r.r.headers.get('location'), `/${d}/`); const h = await c('GET', `/${d}/`); assert.equal(h.s, 200); assert.match(h.t, new RegExp(`<html lang="${d}"`)); assert.match(h.t, l); assert.match(h.t, s);
    for (const y of ['index', 'master-klasslar', 'ad-gunu', 'oyunlar', 'yarismalar', 'qalereya', 'haqqimizda', 'elaqe', 'mexfilik', 'oyun-cut', 'oyun-reng', 'oyun-xerite']) {
      const dg = `/${d}/${y === 'index' ? '' : y}`, q = await c('GET', dg); assert.equal(q.s, 200, y); { const k = await c('GET', `/${d}/${y}.html?a=1`); assert.equal(k.s, 301); assert.equal(k.r.headers.get('location'), `${dg}?a=1`); } const m = q.t.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<details class="dil">[\s\S]*?<\/details>/, ''); assert.doesNotMatch(m, /[əƏğĞ]/, `${d}/${y}`);
      for (const [, u] of q.t.matchAll(/(?:src|href|poster)="(\.\.\/(?:img|css|js|fonts)\/[^"]+)"/g)) assert.equal((await c('GET', new URL(u, `http://x/${d}/${y}`).pathname)).s, 200, u);
    }
    const j = (await c('GET', `/js/data-${d}.js`)).t; const o = new Function(j + ';return { TEKLIFLER, RAZILIQ, SUALLAR, EVLER, TEDBIRLER }')(); assert.doesNotMatch(JSON.stringify([o.TEKLIFLER.siyahi.map((t) => t.ad), o.TEKLIFLER.daxil, o.RAZILIQ.sorgu, o.EVLER, o.SUALLAR.filter((x) => x[1])]), /[əƏ]/); assert.ok(o.TEKLIFLER.siyahi.every((t) => t.az && t.sekil.startsWith('../')));
    const y = await c('GET', `/${d}/yoxdur`); assert.equal(y.s, 404); assert.match(y.t, new RegExp(`<base href="/${d}/">`)); assert.equal((await c('GET', `/${d}/admin`)).s, 404);
  }
  assert.match((await c('GET', '/')).t, /hreflang="ru" href="\/ru\/"/); assert.equal((await c('GET', '/fr/')).s, 404);
});
test('axtarış: hər səhifənin bir ünvanı, sitemap, robots və işarələr', async () => {
  for (const y of ['', 'master-klasslar', 'ad-gunu', 'oyunlar', 'yarismalar', 'qalereya', 'haqqimizda', 'elaqe', 'mexfilik', 'oyun-cut']) { const r = await c('GET', `/${y}`); assert.equal(r.s, 200, y); assert.ok(r.t.includes(`<link rel="canonical" href="/${y}">`), y); assert.equal((r.t.match(/rel="canonical"/g) || []).length, 1); assert.equal((r.t.match(/hreflang="ru" href="\/ru\//g) || []).length, 1, y); assert.doesNotMatch(r.t, /href="[^":]*\.html/, y); }
  for (const [y, l] of [['/index.html', '/'], ['/index', '/'], ['/elaqe.html', '/elaqe'], ['/ru', '/ru/'], ['/elaqe/', null], ['/404', null], ['/teklif', null], ['/teklif.html', null], ['/english', null]]) { const r = await c('GET', y); if (l) { assert.equal(r.s, 301, y); assert.equal(r.r.headers.get('location'), l); } else assert.equal(r.s, 404, y); }
  const r = await c('GET', '/robots.txt'); assert.equal(r.s, 200); assert.match(r.t, /Sitemap: .*\/sitemap\.xml/); assert.doesNotMatch(r.t, new RegExp(`${YOL}|admin|panel`, 'i')); const s = await c('GET', '/sitemap.xml'); assert.equal(s.s, 200); assert.match(s.r.headers.get('content-type'), /xml/); assert.doesNotMatch(s.t, new RegExp(YOL));
  const L = [...s.t.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]); assert.equal(L.length, new Set(L).size); assert.equal(L.length, (8 + (await xid.sayt()).TEKLIFLER.siyahi.length) * 3); for (const u of L) assert.equal((await c('GET', u)).s, 200, u);
  for (const y of ['/', '/elaqe', '/ru/']) { const J = [...(await c('GET', y)).t.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1])), b = J.find((o) => o['@type'] === 'LocalBusiness'); assert.match(b.telephone, /^\+994\d{9}$/); assert.equal(b.address.addressCountry, 'AZ'); assert.ok(!b.aggregateRating); }
  const T = new Set(), B = []; for (const u of L) { const t = (await c('GET', u)).t; B.push(t.match(/<title>([^<]*)/)[1]); assert.ok(t.match(/<meta name="description" content="([^"]*)"/)[1].length > 25, u); } B.forEach((b) => T.add(b)); assert.equal(T.size, B.length, 'başlıqlar təkrarlanmır');
});
test('təklifin öz səhifəsi: üç dil, paneldəki dəyişiklik, yad mətn, gizli təklif', async () => {
  const k = { cookie: sahib }, p = (await c('GET', '/api/sayt', null, k)).j.teklifler, U1 = '/master-klass/t-shirt-rengleme'; assert.ok(p.siyahi.every((t) => t.metn));
  for (const [d, m] of [['', /T-shirt rəngləmə: uşaqlar üçün master-klass/], ['/ru', /Роспись футболки: мастер-класс для детей/], ['/en', /T-shirt painting: kids’ workshop/]]) {
    const r = await c('GET', d + U1); assert.equal(r.s, 200); assert.match(r.t, m); assert.doesNotMatch(r.t, /%%/); assert.ok(r.t.includes(`<link rel="canonical" href="${d}${U1}">`)); assert.ok(r.t.includes(`href="${d}/master-klasslar?sec=t-shirt-rengleme#teklifler"`)); for (const e of ['', '/ru', '/en']) assert.ok(r.t.includes(`<a href="${e}${U1}"`), 'dil seçimi'); assert.ok(r.t.includes(`href="${d}${U1}#mezmun"`));
    if (d) assert.doesNotMatch(r.t.replace(/<(script|style)[\s\S]*?<\/\1>/g, '').replace(/<details class="dil">[\s\S]*?<\/details>/, ''), /[əƏğĞ]/); const bz = r.t.match(/<base href="([^"]+)"/)[1]; for (const [, u] of r.t.matchAll(/(?:src|href)="((?:\.\.\/|\/)?(?:img|css|js|fonts)\/[^"]+)"/g)) assert.equal((await c('GET', new URL(u, `http://x${bz}`).pathname)).s, 200, u);
  }
  assert.equal((await c('GET', '/master-klass/yoxdur')).s, 404); assert.equal((await c('GET', '/master-klass/')).s, 404);
  assert.equal((await c('PUT', '/api/sayt/teklifler', { ...p, siyahi: [{ ...p.siyahi[0], ad: 'Şam <b>"1"', metn: '</script><script>alert(1)</script>' }, { ...p.siyahi[1], ad: 'Şam b 1' }, { ...p.siyahi[2], gorun: false }] }, k)).s, 200);
  const y = await c('GET', '/master-klass/sam-b-1'); assert.equal(y.s, 200); assert.doesNotMatch(y.t, /<script>alert|Şam <b>/); assert.equal((await c('GET', '/master-klass/sam-b-1-2')).s, 200); assert.equal((await c('GET', '/master-klass/bento-tort')).s, 404);
  /* Əvvəlki quruluşdan qalan baza: təsviri heç olmayan təklifə hazır təsvir düşür, sahibin sildiyi boş qalır */
  const kohne = p.siyahi.map(({ metn, ...t }, i) => (i ? t : { ...t, metn: '' })), M = await xid.param('tercume'), il = JSON.parse((await import('node:fs')).readFileSync(new URL('../server/ilkin.json', import.meta.url), 'utf8')), t1 = p.siyahi[1].metn; delete M[t1]; await xid.paramYaz('tercume', M); await xid.paramYaz('teklifler', { ...p, siyahi: kohne }); await xid.ilkin(il);
  const yn = (await xid.param('teklifler')).siyahi; assert.equal(yn[0].metn, ''); assert.equal(yn[1].metn, t1); assert.ok((await xid.param('tercume'))[t1].ru); assert.equal((await c('PUT', '/api/sayt/teklifler', p, k)).s, 200);
});
test('rus dilində yazılan müştəri: razılıq öz dilində, təklif azərbaycanca düşür', async () => {
  const k = { cookie: sahib }, rz = await xid.raziliq(true, 'ru'); assert.notEqual(rz.versiya, (await xid.raziliq(true)).versiya); assert.equal((await c('POST', '/api/sorgu#', await SO({ dil: 'ru', telefon: '0501112299' }), yeniIp())).s, 409); assert.equal((await c('POST', '/api/sorgu#', await SO({ dil: 'fr' }), yeniIp())).s, 400);
  const v = await SO({ dil: 'ru', telefon: '0501112299', ad: 'Ольга', versiya: rz.versiya }); assert.equal((await c('POST', '/api/sorgu#', v, yeniIp())).s, 200); const [m] = await xid.musteriler('0501112299'), t = await xid.musteri(m.id); assert.equal(t.dil, 'ru'); assert.match(t.raziliqlar[0].metn, /Цель: ответить/); assert.equal(t.sorgular[0].movzu, v.teklif[0]); assert.equal(t.sorgular[0].dil, 'ru');
  assert.equal((await c('PUT', `/api/musteri/${m.id}`, { ad: m.ad, telefon: m.telefon, qeyd: '', reklam: false, imza: null, usaqlar: [] }, k)).j.dil, 'ru'); assert.equal((await c('PUT', `/api/musteri/${m.id}`, { ad: m.ad, telefon: m.telefon, qeyd: '', reklam: false, imza: null, dil: 'en', usaqlar: [] }, k)).j.dil, 'en');
});
test('tərcümələr paneldə dəyişir və sayta düşür', async () => {
  const k = { cookie: sahib }, ad = 'Yeni şam dükanı', id = (await c('POST', '/api/tedbir', { ...TD, ad, metn: '', yer: '' }, k)).j.id, oxu = async (d) => new Function((await c('GET', d === 'az' ? '/js/data.js' : `/js/data-${d}.js`)).t + ';return TEDBIRLER')().find((t) => t.id === id).ad; assert.equal(await oxu('ru'), ad);
  const n = (await c('GET', '/api/icmal', null, k)).j.tercumesiz; assert.ok((await c('GET', '/api/tercume', null, k)).j[0].metn.some((x) => x.az === ad && !x.ru)); assert.equal((await c('PUT', '/api/tercume', [{ az: ad, ru: 'Свечная мастерская', en: 'Candle making' }], k)).s, 200);
  assert.deepEqual([await oxu('az'), await oxu('ru'), await oxu('en')], [ad, 'Свечная мастерская', 'Candle making']); assert.equal((await c('GET', '/api/icmal', null, k)).j.tercumesiz, n - 1); assert.ok((await xid.param('tercume'))['Bento tort'].ru);
  await c('PUT', '/api/tercume', [{ az: ad, ru: '', en: '' }], k); assert.equal(await oxu('en'), ad); assert.equal((await c('PUT', '/api/tercume', [{ az: '', ru: 'x', en: '' }], k)).s, 400);
});
test('parol və telefon dəyişəndə köhnəsi işləmir', async () => { await pencere();
  assert.equal((await c('POST', '/api/parol', { kohne: 'səhv', parol: 'buludlu-traktor-81-nar' }, { cookie: sahib })).j.sahe, 'kohne'); assert.equal((await c('POST', '/api/parol', { kohne: 'dəniz-kürəkən-47-limon', parol: 'buludlu-traktor-81-nar' }, { cookie: sahib })).s, 200);
  assert.equal((await c('POST', '/api/telefon', { kohne: 'səhv' }, { cookie: sahib })).s, 400); const q = (await c('POST', '/api/telefon', { kohne: 'buludlu-traktor-81-nar' }, { cookie: sahib })).j, r = await c('POST', '/api/telefon', { kohne: 'buludlu-traktor-81-nar', gizli: q.gizli, kod: kodHesabla(q.gizli, addim() - 1) }, { cookie: sahib }); assert.equal(r.j.ehtiyat.length, 8);
  assert.equal((await c('POST', '/api/giris', { parol: 'buludlu-traktor-81-nar', kod: ehtiyat[1] })).s, 401); assert.equal((await c('POST', '/api/giris', { parol: 'buludlu-traktor-81-nar', kod: kodHesabla(q.gizli, addim()) })).s, 200);
});
test('çıxış girişi dayandırır', async () => { await c('POST', '/api/cixis', null, { cookie: sahib }); assert.equal((await c('GET', '/api/icmal', null, { cookie: sahib })).s, 401); });
test('5 səhv cəhddən sonra 15 dəqiqə bağlanır; forma da məhduddur', async () => {
  const x = []; for (let i = 0; i < 6; i++) x.push((await c('POST', '/api/giris', { parol: 'səhv' + i, kod: '111111' })).s); assert.deepEqual(x, [401, 401, 401, 401, 401, 429]);
  const v = (await xid.raziliq()).versiya; let r; for (let i = 0; i < 9; i++) r = await c('POST', '/api/yazil', Y({ tedbir_id: td, versiya: v, sirket: 'robot' })); assert.equal(r.s, 429);
});
test('ilkin məlumat ikinci dəfə yazılmır', async () => { const n = (await xid.tedbirler()).length; await server({ db, prod: false, kod: KOD, yol: YOL, sirr: SIRR }); assert.equal((await xid.tedbirler()).length, n); assert.ok(bugun()); });
