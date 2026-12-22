/* GİRİŞ: panelin bir sahibi var. Parol scrypt ilə, sessiya və ehtiyat kodlar hash kimi saxlanır. */
import { scrypt, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';
import { Xeta } from './xidmet.js';
import { kodYoxla, ehtiyatHash } from './ikiaddim.js';
import { unvan, blok } from './qoruma.js';

const sc = promisify(scrypt), P = { N: 2 ** 16, r: 8, p: 2, maxmem: 160 * 2 ** 20 }, SAAT = 12, BOS_SAAT = 2, TESDIQ_DEQ = 10;
/* Parol hesabı 128 MB yaddaş istəyir: növbə ilə gedir ki, çoxlu cəhd serveri yormasın */
let nov = Promise.resolve(); const novbe = (fn) => { const p = nov.then(fn); nov = p.catch(() => {}); return p; };
const hash = (t) => createHash('sha256').update(t).digest('hex');
export async function parolHash(p) { const d = randomBytes(16); return `${d.toString('hex')}:${(await novbe(() => sc(p.normalize('NFKC'), d, 32, P))).toString('hex')}`; }
export async function parolYoxla(p, h) { const [d, k] = h.split(':'); return timingSafeEqual(await novbe(() => sc(p.normalize('NFKC'), Buffer.from(d, 'hex'), 32, P)), Buffer.from(k, 'hex')); }

/* Sadə məhdudiyyət: açar üzrə vaxt pəncərəsində neçə cəhd olub */
export function mehdud(say, deqiqe) {
  const m = new Map(); setInterval(() => { const n = Date.now(); for (const [k, v] of m) if (v.son < n) m.delete(k); }, 60e3).unref();
  return {
    dolu: (k) => { const v = m.get(k); return !!v && v.son > Date.now() && v.say >= say; },
    artir: (k) => { const n = Date.now(), v = m.get(k); if (!v || v.son < n) m.set(k, { say: 1, son: n + deqiqe * 60e3 }); else v.say++; },
    sil: (k) => m.delete(k),
  };
}

export function giris(db, { prod, yol, gizle }) {
  /* Çərəz yalnız panelin gizli ünvanına göndərilir */
  const AD = prod ? '__Secure-mk' : 'mk', cerez = { httpOnly: true, secure: prod, sameSite: 'strict', path: `/${yol}`, maxAge: SAAT * 36e5 };
  const token = (req) => (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(AD + '='))?.slice(AD.length + 1);
  const ip5 = mehdud(5, 15), hami = mehdud(60, 15);
  async function ac(res, id) {
    const t = randomBytes(32).toString('base64url');
    await db.q('delete from sessiya where son < now()'); await db.q(`insert into sessiya(token, admin_id, son) values ($1,$2, now() + interval '${SAAT} hours')`, [hash(t), id]);
    res.cookie(AD, t, cerez);
  }
  return {
    ac,
    async kim(req) {
      const t = token(req); if (!t) return null;
      /* 2 saat toxunulmayan panel özü bağlanır */
      return (await db.q(`update sessiya s set fealiyyet=now() from admin a where a.id=s.admin_id and s.token=$1 and s.son > now() and s.fealiyyet > now() - interval '${BOS_SAAT} hours'
        returning a.id, a.ad, s.tesdiq > now() - interval '${TESDIQ_DEQ} minutes' tezedir`, [hash(t)]))[0] || null;
    },
    /* Müştəri siyahısını yükləmək və silmək üçün son 10 dəqiqədə telefon kodu yazılmış olmalıdır */
    async tesdiqle(req, kod) {
      const k = blok(unvan(req)); if (ip5.dolu(k)) throw new Xeta('Çox cəhd oldu. 15 dəqiqə sonra yenidən yoxlayın.', 429); ip5.artir(k);
      const [a] = await db.q('select * from admin'), ad = kodYoxla(gizle.ac(a.gizli), String(kod ?? '').replace(/\s/g, ''), a.son_addim);
      if (!ad || !(await db.q('update admin set son_addim=$1 where id=$2 and son_addim<$1 returning id', [ad, a.id])).length) throw new Xeta('Kod səhvdir və ya artıq işlənib. Tətbiqdəki növbəti kodu yazın.', 400, 'kod');
      ip5.sil(k); await db.q('update sessiya set tesdiq=now() where token=$1', [hash(token(req) || '')]);
    },
    /* Hansının səhv olduğu deyilmir: parol, yoxsa kod */
    async daxil(req, res, { parol, kod }) {
      const ip = blok(unvan(req)); if (ip5.dolu(ip) || hami.dolu('*')) throw new Xeta('Çox cəhd oldu. 15 dəqiqə sonra yenidən yoxlayın.', 429); ip5.artir(ip); hami.artir('*');
      const [a] = await db.q('select * from admin'), sehv = () => new Xeta('Parol və ya kod səhvdir.', 401); if (!a) throw sehv();
      const pOk = await parolYoxla(parol, a.parol); let usul = '';
      if (pOk) {
        const k = kod.replace(/\s/g, ''), ad = kodYoxla(gizle.ac(a.gizli), k, a.son_addim);
        if (ad) { if ((await db.q('update admin set son_addim=$1 where id=$2 and son_addim<$1 returning id', [ad, a.id])).length) usul = 'telefon kodu'; } // eyni kod eyni anda iki dəfə keçmir
        else if (k.length >= 10 && (await db.q('update admin set ehtiyat = ehtiyat - $1::text where ehtiyat ? $1::text returning id', [ehtiyatHash(k)])).length) usul = 'ehtiyat kod';
      }
      if (!usul) throw sehv();
      ip5.sil(ip); await ac(res, a.id); return { men: { id: a.id, ad: a.ad }, usul };
    },
    async cix(req, res) { const t = token(req); if (t) await db.q('delete from sessiya where token=$1', [hash(t)]); const { maxAge, ...c } = cerez; res.clearCookie(AD, c); },
    digerleriniBagla: async (req) => (await db.q('delete from sessiya where token<>$1 returning token', [hash(token(req) || '')])).length,
  };
}
