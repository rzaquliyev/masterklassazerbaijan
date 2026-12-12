// Test üçün kiçik server: setupGracefulShutdown ilə qalxır, /slow sorğusu 300 ms çəkir.
import http from 'node:http';
import { setupGracefulShutdown } from '../../src/lib/shutdown.js';

let dbClosed = false;
const db = { close: async () => { dbClosed = true; } };
const server = http.createServer((req, res) => {
  if (req.url === '/slow') return setTimeout(() => res.end('ok'), 300);
  res.end('ok');
});
server.listen(0, () => {
  process.stdout.write(`PORT ${server.address().port}\n`);
});
setupGracefulShutdown({
  server,
  db,
  timeoutMs: Number(process.env.SHUTDOWN_TIMEOUT_MS || 5000),
  logger: { log: (m) => process.stdout.write(`${m}${m.includes('təmiz bağlandı') ? ` db=${dbClosed}` : ''}\n`), error: (...a) => process.stdout.write(`ERR ${a.join(' ')}\n`) },
});
