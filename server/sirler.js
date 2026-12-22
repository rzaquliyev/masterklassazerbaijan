/* SİRLƏR: Railway-də əl ilə yazmamaq üçün. İlk dəfə təsadüfi yaradılır və servisin diskində (volume) saxlanır, bazada yox.
   Dəyişən (PANEL_YOLU, GIZLI_ACAR, QURASDIRMA_KODU) yazılıbsa, o üstündür. */
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes } from 'node:crypto';

export function sirler(env = process.env) {
  const h = { yol: env.PANEL_YOLU, sirr: env.GIZLI_ACAR, kod: env.QURASDIRMA_KODU }, disk = env.RAILWAY_VOLUME_MOUNT_PATH;
  if (env.NODE_ENV !== 'production' || (h.yol && h.sirr && h.kod) || !disk) return h;
  const f = path.join(disk, '.masterklass-sirler.json'); let d;
  if (fs.existsSync(f)) d = JSON.parse(fs.readFileSync(f, 'utf8')); // oxunmursa, səhv verib dayanır: üstündən yazılsa, telefon kodu itərdi
  else { d = { yol: randomBytes(15).toString('hex'), sirr: randomBytes(32).toString('hex'), kod: randomBytes(12).toString('hex') }; fs.writeFileSync(f + '.y', JSON.stringify(d), { mode: 0o600 }); fs.renameSync(f + '.y', f); }
  return { yol: h.yol || d.yol, sirr: h.sirr || d.sirr, kod: h.kod || d.kod };
}
