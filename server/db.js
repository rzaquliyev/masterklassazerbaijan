/* BAZA: DATABASE_URL varsa PostgreSQL, yoxdursa kompüterdə sınaq üçün qovluqda saxlanan PGlite.
   Bütün cədvəllər "studiya" sxemindədir, ona görə eyni bazadakı başqa cədvəllərə toxunmur. */
import fs from 'node:fs';
import { MIQRASIYALAR } from './sxem.js';

export async function bazaAc({ url = process.env.DATABASE_URL, qovluq = process.env.BAZA_QOVLUGU || './baza' } = {}) {
  const db = url ? await pgAc(url) : await liteAc(qovluq);
  await db.q('create table if not exists miqrasiya (n int primary key, vaxt timestamptz not null default now())');
  for (const [i, sql] of MIQRASIYALAR.entries()) {
    await db.tx(async (t) => {
      await t.q('lock table miqrasiya in exclusive mode');
      if ((await t.q('select 1 from miqrasiya where n=$1', [i + 1])).length) return;
      for (const s of sql.split(/;\s*\n/).map((x) => x.trim()).filter(Boolean)) await t.q(s);
      await t.q('insert into miqrasiya(n) values ($1)', [i + 1]);
    });
  }
  return db;
}

async function pgAc(url) {
  const { default: pg } = await import('pg');
  const ilk = new pg.Client({ connectionString: url }); await ilk.connect(); await ilk.query('create schema if not exists studiya'); await ilk.end();
  const pool = new pg.Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 10e3, options: '-c search_path=studiya -c statement_timeout=15000 -c idle_in_transaction_session_timeout=15000' });
  pool.on('error', (e) => console.error('Baza əlaqəsi kəsildi:', e.code || e.message));
  const sar = (c) => ({ q: async (sql, p) => (await c.query(sql, p)).rows });
  return {
    ...sar(pool), nov: 'PostgreSQL', bagla: () => pool.end(),
    async tx(fn) {
      const c = await pool.connect(); let qirildi; const xeta = (e) => { qirildi = e; }; c.on('error', xeta); // baza yenidən açılanda server çökməsin
      try { await c.query('begin'); const r = await fn(sar(c)); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.off('error', xeta); c.release(qirildi); }
    },
  };
}

async function liteAc(qovluq) {
  const { PGlite } = await import('@electric-sql/pglite');
  if (qovluq !== ':memory:') fs.mkdirSync(qovluq, { recursive: true });
  const c = await PGlite.create(qovluq === ':memory:' ? undefined : qovluq);
  await c.exec('create schema if not exists studiya; set search_path to studiya');
  const sar = (x) => ({ q: async (sql, p) => (await x.query(sql, p)).rows });
  return { ...sar(c), nov: 'PGlite (sınaq)', bagla: () => c.close(), tx: (fn) => c.transaction((t) => fn(sar(t))) };
}
