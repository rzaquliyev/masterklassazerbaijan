/* TELEFON KODU: Google Authenticator və oxşar tətbiqlərin 30 saniyəlik kodu (RFC 6238) */
import { createHmac, randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import qrcode from 'qrcode-generator';

const H = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export const yeniGizli = () => { let s = '', bit = 0, n = 0; for (const b of randomBytes(20)) { n = (n << 8) | b; bit += 8; while (bit >= 5) { bit -= 5; s += H[(n >> bit) & 31]; } n &= (1 << bit) - 1; } return s; };
const bayt = (s) => { const o = []; let bit = 0, n = 0; for (const c of s) { n = (n << 5) | H.indexOf(c); bit += 5; if (bit >= 8) { bit -= 8; o.push((n >> bit) & 255); } n &= (1 << bit) - 1; } return Buffer.from(o); };
export function kodHesabla(gizli, addim) { const b = Buffer.alloc(8); b.writeBigUInt64BE(BigInt(addim)); const h = createHmac('sha1', bayt(gizli)).update(b).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); }
/* Uyğun gələn addımı qaytarır; işlədilmiş kod (sonAddim) ikinci dəfə keçmir. Saat 30 saniyə fərqlənə bilər. */
export function kodYoxla(gizli, kod, sonAddim = 0, vaxt = Date.now()) {
  const a = Math.floor(vaxt / 30000); let tapildi = 0; if (!/^\d{6}$/.test(kod)) return 0;
  for (const d of [-1, 0, 1]) if (timingSafeEqual(Buffer.from(kodHesabla(gizli, a + d)), Buffer.from(kod)) && a + d > sonAddim) tapildi = a + d;
  return tapildi;
}
export const link = (gizli) => `otpauth://totp/${encodeURIComponent('Masterklass paneli')}?secret=${gizli}&issuer=Masterklass`;
export const qr = (gizli) => { const q = qrcode(0, 'M'); q.addData(link(gizli)); q.make(); return q.createSvgTag({ cellSize: 5, margin: 12, scalable: true }); };
const HERF = 'abcdefghjkmnpqrstuvwxyz23456789';
export const ehtiyatlar = () => Array.from({ length: 8 }, () => { const b = [...randomBytes(10)].map((x) => HERF[x % HERF.length]).join(''); return `${b.slice(0, 5)}-${b.slice(5)}`; });
export const ehtiyatHash = (k) => createHash('sha256').update('mk:' + k.toLowerCase().replace(/[^a-z0-9]/g, '')).digest('hex');
