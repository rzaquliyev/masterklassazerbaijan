/* QORUMA: şifrələmə, forma bileti, parol yoxlaması, istifadəçinin ünvanı */
import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual, hkdfSync } from 'node:crypto';
import { Xeta } from './xidmet.js';

/* GIZLI_ACAR-dan hər iş üçün ayrı açar alınır. Baza oğurlansa, telefon kodunun açarı oxunmur. */
export function acarlar(sirr) {
  const ac = (ad) => Buffer.from(hkdfSync('sha256', sirr, 'masterklass', ad, 32)), K = ac('totp'), B = ac('bilet');
  const imza = (m) => createHmac('sha256', B).update(m).digest('base64url').slice(0, 27), islenen = new Map();
  setInterval(() => { const n = Date.now(); for (const [k, v] of islenen) if (v.son < n) islenen.delete(k); }, 60e3).unref();
  return {
    sifrele(m) { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', K, iv), b = Buffer.concat([c.update(m, 'utf8'), c.final()]); return ['v1', iv, c.getAuthTag(), b].map((x) => (typeof x === 'string' ? x : x.toString('base64url'))).join('.'); },
    ac(s) { const [v, iv, t, b] = s.split('.'); if (v !== 'v1') throw new Error('Şifrə formatı tanınmadı'); const d = createDecipheriv('aes-256-gcm', K, Buffer.from(iv, 'base64url')); d.setAuthTag(Buffer.from(t, 'base64url')); return Buffer.concat([d.update(Buffer.from(b, 'base64url')), d.final()]).toString('utf8'); },
    /* Forma açılanda bilet verilir. Göndərmək üçün: imzası düz, ən azı 2 saniyəlik, 6 saatdan köhnə olmayan, başqa formada işlənməmiş bilet lazımdır. */
    bilet: () => { const m = `${Date.now()}.${randomBytes(9).toString('base64url')}`; return `${m}.${imza(m)}`; },
    biletYoxla(b, acar) {
      const [v, r, i] = String(b).split('.'), dogru = imza(`${v}.${r}`), yas = Date.now() - +v;
      if (!i || i.length !== dogru.length || !timingSafeEqual(Buffer.from(i), Buffer.from(dogru)) || !(yas >= 0 && yas < 6 * 36e5)) throw new Xeta('Forma köhnəlib. Səhifəni təzələyib yenidən göndərin.', 409);
      if (yas < 2000) throw new Xeta('Çox tez göndərildi. Bir saniyə gözləyib yenidən basın.', 429);
      const e = islenen.get(r); if (e && e.acar !== acar) throw new Xeta('Forma artıq göndərilib. Səhifəni təzələyin.', 409); islenen.set(r, { acar, son: +v + 6 * 36e5 });
    },
  };
}

/* Uzun, amma asan tapılan parollar */
export function parolGuclu(p, ad = '') {
  const k = p.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ''), pis = ['masterklas', 'parol', 'password', 'qwerty', '123456', 'azerbaycan', 'azerbaijan', 'admin'], qaliq = pis.reduce((s, x) => s.replaceAll(x, ''), k.replaceAll(ad.toLowerCase() || '\0', ''));
  if (new Set(p).size < 6 || qaliq.length < 8) throw new Xeta('Bu parol asan tapılır. Bir-birinə aid olmayan 4 söz və ya parol tətbiqinin verdiyi parol yazın.', 400, 'parol');
}

/* Railway ziyarətçinin ünvanını X-Real-IP başlığında özü yazır; başqa yerdə Express-in tapdığı ünvan götürülür */
export const unvan = (req) => (process.env.RAILWAY_ENVIRONMENT_ID && /^[0-9a-fA-F.:]{3,45}$/.test(req.headers['x-real-ip'] || '') ? req.headers['x-real-ip'] : req.ip);
/* IPv6-da bir evə bütöv /64 verilir, ona görə məhdudiyyət blok üzrə sayılır */
export const blok = (ip) => { if (!ip?.includes(':') || ip.includes('.')) return ip; const [a, b] = ip.split('::'), s = a.split(':').filter(Boolean), q = b === undefined ? [] : b.split(':').filter(Boolean); return [...s, ...Array(Math.max(0, 8 - s.length - q.length)).fill('0'), ...q].slice(0, 4).map((x) => x.replace(/^0+(?=.)/, '')).join(':'); };
