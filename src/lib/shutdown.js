// Təmiz bağlanma (graceful shutdown).
// Railway yeni deploy işə düşəndə köhnə konteynerə SIGTERM göndərir. Proses bu siqnalı
// tutmasa, Node siqnalla ölür (çıxış kodu 0 deyil) və Railway bunu "Deployment crashed"
// kimi qeyd edib məktub göndərir. Burada siqnalı tuturuq: yeni sorğu qəbulunu dayandırırıq,
// gedən sorğuların bitməsini gözləyirik, DB bağlantısını bağlayırıq və 0 kodu ilə çıxırıq.
// Nəsə ilişib qalsa, `timeoutMs` sonra məcburi çıxırıq ki, proses heç vaxt asılı qalmasın.

export function setupGracefulShutdown({
  server,
  db,
  timeoutMs = 8000,
  signals = ['SIGTERM', 'SIGINT'],
  exit = (code) => process.exit(code),
  logger = console,
  proc = process,
} = {}) {
  let shuttingDown = false;

  async function shutdown(signal) {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.log(`${signal} alındı — server təmiz bağlanır...`);

    const forceTimer = setTimeout(() => {
      logger.error(`Bağlanma ${timeoutMs} ms-də bitmədi, məcburi çıxılır.`);
      exit(1);
    }, timeoutMs);
    forceTimer.unref?.();

    try {
      await new Promise((resolve, reject) => {
        server.close((err) => (err && err.code !== 'ERR_SERVER_NOT_RUNNING' ? reject(err) : resolve()));
        // Boş (keep-alive) bağlantıları dərhal bağla ki, close() onları gözləməsin.
        server.closeIdleConnections?.();
      });
      if (db?.close) await db.close();
      clearTimeout(forceTimer);
      logger.log('Server təmiz bağlandı.');
      exit(0);
    } catch (err) {
      clearTimeout(forceTimer);
      logger.error('Bağlanma zamanı xəta:', err);
      exit(1);
    }
  }

  for (const signal of signals) proc.once(signal, () => shutdown(signal));
  return shutdown;
}
