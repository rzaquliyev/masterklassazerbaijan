/* SERVER: sayt, admin paneli və API */
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { bazaAc } from './db.js';
import { DILLER } from './tercume.js';
import { axtaris } from './axtaris.js';
import { xidmet, Xeta } from './xidmet.js';
import { giris } from './giris.js';
import { acarlar } from './qoruma.js';
import { sirler } from './sirler.js';
import { aciqYollar, panelYollari } from './yollar.js';

const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), PUBLIC = path.join(KOK, 'public'), ADMIN = path.join(KOK, 'admin');

export async function server({ db, prod = process.env.NODE_ENV === 'production', kod = process.env.QURASDIRMA_KODU, yol = process.env.PANEL_YOLU || (prod ? '' : 'panel-sinaq'), sirr = process.env.GIZLI_ACAR || (prod ? '' : 'yalniz-komputerde-sinaq-ucun-acar'), sayt = process.env.SAYT || '' } = {}) {
  const nov = () => randomBytes(24).toString('hex'), domen = sayt.split(',').map((d) => d.trim().toLowerCase()).filter(Boolean);
  if (sirr.length < 32) throw new Error('GIZLI_ACAR yazılmayıb və ya qısadır (ən azı 32 simvol). Məsələn: ' + nov());
  if (prod && !domen.length) throw new Error('SAYT yazılmayıb: saytın domeni, məsələn masterklas.az');
  if (prod && kod && kod.length < 16) throw new Error('QURASDIRMA_KODU qısadır (ən azı 16 simvol). Məsələn: ' + nov().slice(0, 24));
  if (!/^[a-z0-9-]+$/.test(yol) || (prod && yol.length < 20)) throw new Error('PANEL_YOLU yazılmayıb və ya qısadır: ən azı 20 kiçik latın hərfi, rəqəm və ya defis. Məsələn: ' + randomBytes(15).toString('hex'));
  const x = xidmet(db), gizle = acarlar(sirr), g = giris(db, { prod, yol, gizle }); await x.ilkin(JSON.parse(fs.readFileSync(path.join(KOK, 'server/ilkin.json'), 'utf8')));
  if (!kod) { kod = randomBytes(8).toString('hex'); if (!(await db.q('select 1 from admin limit 1')).length) console.log(`\n  İlk giriş üçün quraşdırma kodu: ${kod}\n`); }
  const app = express(); app.disable('x-powered-by'); app.set('trust proxy', prod ? 1 : false); app.set('query parser', 'simple');

  /* Yalnız saytın öz faylları işləyir; səhifədəki tək qısa skriptin barmaq izi burada hesablanır */
  const izler = new Set(); for (const f of [...fs.readdirSync(PUBLIC).map((f) => path.join(PUBLIC, f)), path.join(ADMIN, 'admin.html')]) if (f.endsWith('.html')) for (const m of fs.readFileSync(f, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)) izler.add(`'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  const CSP = `default-src 'self'; script-src 'self' ${[...izler].join(' ')}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; connect-src 'self'; font-src 'self'; frame-src 'none'; worker-src 'none'; manifest-src 'self'${prod ? '; upgrade-insecure-requests' : ''}`;
  app.use((req, res, next) => {
    res.set({
      'Content-Security-Policy': CSP, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin', 'Origin-Agent-Cluster': '?1',
    });
    if (!['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) return res.status(405).end();
    if (prod && req.path !== '/saglam') {
      res.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
      /* Yalnız öz domenimiz: saxta Host başlığı ilə başqa sayta yönləndirmək olmur */
      const h = String(req.headers.host || '').toLowerCase(); if (!domen.includes(h)) return h === `www.${domen[0]}` ? res.redirect(308, `https://${domen[0]}${req.originalUrl.startsWith('//') ? '/' : req.originalUrl}`) : res.status(421).type('text').send('Bu ünvan tanınmır.');
      if (!req.secure) return res.redirect(308, `https://${h}${req.originalUrl.startsWith('//') ? '/' : req.originalUrl}`);
    }
    next();
  });
  app.get('/saglam', async (req, res) => { await db.q('select 1'); res.send('ok'); });
  app.use('/api', aciqYollar({ x, gizle }));

  /* Baza qısa müddət cavab verməsə, sayt son məlumatla açıq qalır */
  const sonData = {}, fayl = (ad, dil) => `/js/${ad}${dil === 'az' ? '' : `-${dil}`}.js`;
  for (const dil of DILLER) {
    app.get(fayl('data', dil), async (req, res) => {
      try { sonData[dil] = Object.entries(await x.sayt(dil)).map(([k, v]) => `const ${k} = ${JSON.stringify(v)};`).join('\n'); } catch (e) { if (!sonData[dil]) throw e; console.error('Baza cavab vermir, son məlumat göstərilir:', e.code || e.message); }
      res.set('Cache-Control', 'no-cache').type('js').send(sonData[dil]);
    });
    /* Qalereya ayrıca fayldadır: başqa səhifələr onu yükləmir */
    app.get(fayl('qalereya-data', dil), async (req, res) => { res.set('Cache-Control', 'no-cache').type('js').send(`const QALEREYA = ${JSON.stringify(await x.qalereya(dil))};`); });
  }
  /* Yüklənən fayllar bazada durur, diskdə yalnız surəti var */
  const KES = fs.mkdtempSync(path.join(os.tmpdir(), 'mk-')), media = async (id, res, saat) => {
    const f = path.join(KES, id); let tip;
    if (!/^[a-f0-9]{24}$/.test(id)) throw new Xeta('Tapılmadı.', 404);
    if (fs.existsSync(f)) tip = fs.readFileSync(f + '.t', 'utf8'); else { const [m] = await db.q('select tip, bayt from media where id=$1', [id]); if (!m) throw new Xeta('Tapılmadı.', 404); tip = m.tip; fs.writeFileSync(f + '.t', tip); fs.writeFileSync(f + '.y', m.bayt); fs.renameSync(f + '.y', f); }
    res.type(tip); res.sendFile(f, { dotfiles: 'allow', cacheControl: false, headers: { 'Cache-Control': saat } });
  };
  /* Silinən foto serverin surətindən də silinir; brauzerlərdə ən çox bir gün, axtarış sistemində isə heç qalmır */
  const unut = (idler) => { for (const i of idler) for (const f of ['', '.t']) fs.rmSync(path.join(KES, i + f), { force: true }); };
  const fayllar = express.Router();
  fayllar.get('/media/:id', (req, res) => { res.set('X-Robots-Tag', 'noindex'); return media(req.params.id, res, 'public, max-age=86400'); });
  /* video: kompüter üçün üfüqi, video_tel: telefon üçün şaquli. Yalnız biri yüklənibsə, hər ekranda o oynayır; heç biri yoxdursa, saytın öz faylları */
  for (const [y, p, k] of [['/video/mekan.mp4', ['video', 'video_tel'], 'fayl'], ['/img/poster.jpg', ['video', 'video_tel'], 'poster'], ['/video/mekan-tel.mp4', ['video_tel', 'video'], 'fayl'], ['/img/poster-tel.jpg', ['video_tel', 'video'], 'poster']]) fayllar.get(y, async (req, res, next) => { const v = (await x.param(p[0])) || (await x.param(p[1])); if (!v?.[k]) return next(); await media(v[k].slice(6), res, 'no-cache'); });
  fayllar.use(express.static(PUBLIC, { index: false, redirect: false, setHeaders: (res, f) => res.set('Cache-Control', /video|poster/.test(path.basename(f) + path.basename(path.dirname(f))) ? 'no-cache' : /\.(woff2)$/.test(f) ? 'public, max-age=31536000' : /\.(webp|jpg|mp4|svg)$/.test(f) ? 'public, max-age=3600' : 'no-cache') }));

  /* Panel yalnız gizli ünvandadır. Saytda ona keçid yoxdur, /admin adi "tapılmadı" səhifəsidir */
  const panel = express.Router();
  panel.use((req, res, next) => { res.set({ 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' }); next(); });
  panel.use('/api', panelYollari({ x, db, g, kod, gizle, unut }));
  panel.get('/', (req, res) => (req.originalUrl.split('?')[0].endsWith('/') ? res.sendFile(path.join(ADMIN, 'admin.html'), { cacheControl: false }) : res.redirect(`/${yol}/`)));
  panel.use('/admin', express.static(ADMIN, { index: false, redirect: false, cacheControl: false }));
  panel.use(fayllar);
  app.use(`/${yol}`, panel);

  /* WhatsApp və Instagram paylaşma şəklini yalnız tam ünvanla oxuyur, ona görə domen səhifəyə burada yazılır */
  /* Səhifələr üç qovluqdadır: / (az), /ru/, /en/ */
  const KOKU = prod ? `https://${domen[0]}` : '', oxu = (f) => fs.readFileSync(f, 'utf8'), axt = axtaris({ KOKU, x, sablon: Object.fromEntries(DILLER.map((d) => [d, oxu(path.join(KOK, `server/sablon/teklif-${d}.html`)).replace(/(<meta property="og:image" content=")\//, `$1${KOKU}/`)])) });
  const SEHIFE = new Map(['', 'ru/', 'en/'].filter((q) => fs.existsSync(path.join(PUBLIC, q))).flatMap((q) => fs.readdirSync(path.join(PUBLIC, q)).filter((f) => f.endsWith('.html')).map((f) => [q + f, axt.sehife(oxu(path.join(PUBLIC, q, f)), q.slice(0, 2) || 'az', f.replace('.html', '').replace('index', '')).replace(/(<meta property="og:image" content=")\//, `$1${KOKU}/`)])));
  let yazi = true; const anaSehife = async (h) => { try { yazi = (await x.param('video_qeyd')) !== false; } catch { /* baza cavab vermir: son hal qalır */ } return yazi ? h : h.replace(/ *<span class="video-q">[^<]*<\/span>\n?/, ''); };
  let tel = '994558199901'; const isareli = async (h, dil, y) => { try { tel = (await x.param('elaqe'))?.whatsapp || tel; } catch { /* son nömrə qalır */ } return axt.isare(h, dil, y, tel); };
  /* Müvəqqəti Railway ünvanı axtarışa düşmür. SAYT-da masterklas.az birinci yazılan kimi bu qadağa özü götürülür */
  const axtarisda = prod && !/\.up\.railway\.app$/.test(domen[0]), ver = (res, h) => { if (!axtarisda) res.set('X-Robots-Tag', 'noindex'); res.set('Cache-Control', 'no-cache').type('html').send(h); };
  app.get('/robots.txt', (req, res) => res.set('Cache-Control', 'public, max-age=3600').type('txt').send(axt.robots()));
  app.get('/sitemap.xml', async (req, res) => res.set('Cache-Control', 'public, max-age=3600').type('xml').send(await axt.sitemap()));
  app.use(async (req, res, next) => {
    if (!['GET', 'HEAD'].includes(req.method)) return next(); const m = req.path.match(/^\/(?:(ru|en)(?:\/|$))?(.*)$/); if (!m) return next();
    const dil = m[1] || 'az', q = m[1] ? `${m[1]}/` : '', son = req.originalUrl.includes('?') ? req.originalUrl.slice(req.originalUrl.indexOf('?')) : '', tk = m[2].match(/^master-klass\/([a-z0-9-]{1,80})$/), f = m[2].replace(/\.html$/, '') || 'index';
    if (!tk && (!SEHIFE.has(`${q}${f}.html`) || f === '404')) return next();
    /* Hər səhifənin bir ünvanı var: .html, /ru və köhnə domen ora yönlənir */
    const y = tk ? m[2] : f === 'index' ? '' : f, dogru = `/${q}${y}`;
    if (req.path !== dogru || (prod && String(req.headers.host).toLowerCase() !== domen[0])) return res.redirect(301, `${KOKU}${dogru}${son}`);
    if (tk) { const h = await axt.teklif(dil, tk[1]); return h ? ver(res, h) : next(); }
    const h = SEHIFE.get(`${q}${f}.html`); ver(res, f === 'index' ? await isareli(await anaSehife(h), dil, '') : f === 'elaqe' ? await isareli(h, dil, 'elaqe') : h);
  });
  app.use(fayllar);
  app.use((req, res) => res.status(404).type('html').send(SEHIFE.get(`${req.path.match(/^\/((ru|en)\/)/)?.[1] || ''}404.html`)));
  app.use((e, req, res, next) => {
    if (res.headersSent) return next(e);
    let st = e instanceof URIError ? 400 : e.status || 500, m = e.message; if (!(e instanceof Xeta)) { m = st === 413 ? 'Fayl çox böyükdür.' : st < 500 ? 'Sorğu oxunmadı.' : 'Serverdə xəta oldu. Bir azdan yenidən yoxlayın.'; if (st >= 500) console.error(new Date().toISOString(), req.method, req.path.replace(yol, '…'), e.code || '', e.stack?.split('\n').slice(0, 3).join(' | ')); }
    if (/^(\/[a-z0-9-]+)?\/api\//.test(req.originalUrl)) res.status(st).json({ xeta: m, sahe: e.sahe }); else res.status(st).type('text').send(m);
  });
  /* Saxlanma müddəti bitən məlumat hər gün silinir */
  const sil = () => x.vaxtiBitenler().then((n) => n && console.log(`Saxlanma müddəti bitdi: ${n} müştəri silindi`), (e) => console.error('Silmə alınmadı:', e.code || e.message));
  setTimeout(sil, 30e3).unref(); setInterval(sil, 864e5).unref();
  return app;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.env.NODE_ENV === 'production' && !process.env.DATABASE_URL) { console.error('DATABASE_URL yazılmayıb: real saytda məlumat yalnız PostgreSQL-də saxlanmalıdır.'); process.exit(1); }
  const db = await bazaAc(), sr = sirler(); let app; try { app = await server({ db, ...Object.fromEntries(Object.entries(sr).filter(([, v]) => v)) }); } catch (e) { console.error(e.message); process.exit(1); } const qurulub = (await db.q('select 1 from admin limit 1')).length > 0, port = +process.env.PORT || 3000;
  const h = app.listen(port, () => console.log(process.env.NODE_ENV === 'production' ? `Server işləyir. Baza: ${db.nov}${qurulub ? '' : `\n\nPANELİ QURUN (yalnız siz görürsünüz):\n  Ünvan: https://${process.env.SAYT.split(',')[0].trim()}/${sr.yol}/\n  Quraşdırma kodu: ${sr.kod}\nHesab yaranandan sonra bu yazı bir daha çıxmır.\n`}` : `Sayt: http://localhost:${port}\nPanel: http://localhost:${port}/${process.env.PANEL_YOLU || 'panel-sinaq'}/\nBaza: ${db.nov}`));
  h.headersTimeout = 20e3; h.requestTimeout = 180e3; h.keepAliveTimeout = 65e3; h.maxHeadersCount = 60; // yavaş göndərməklə serveri tutmaq olmasın
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { setTimeout(() => process.exit(0), 8000).unref(); h.close(() => db.bagla().then(() => process.exit(0))); });
}
