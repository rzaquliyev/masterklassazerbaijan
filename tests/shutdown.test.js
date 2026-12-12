// Təmiz bağlanma: SIGTERM alanda proses gedən sorğunu bitirməli, DB-ni bağlamalı və 0 kodu ilə çıxmalıdır
// (əks halda Railway köhnə deploy-un dayanmasını "çökmə" kimi qeyd edir).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const fixture = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'shutdownServer.js');

function startServer() {
  const child = spawn(process.execPath, [fixture], { stdio: ['ignore', 'pipe', 'inherit'] });
  let output = '';
  const port = new Promise((resolve, reject) => {
    child.stdout.on('data', (chunk) => {
      output += chunk;
      const m = output.match(/PORT (\d+)/);
      if (m) resolve(Number(m[1]));
    });
    child.on('exit', () => reject(new Error('server başlamadı')));
  });
  const exited = new Promise((resolve) => child.on('exit', (code, signal) => resolve({ code, signal })));
  return { child, port, exited, output: () => output };
}

function get(port, urlPath) {
  return new Promise((resolve, reject) => {
    http.get({ port, path: urlPath, agent: false }, (res) => {
      let body = '';
      res.on('data', (c) => (body += c));
      res.on('end', () => resolve(body));
    }).on('error', reject);
  });
}

test('SIGTERM: proses 0 kodu ilə çıxır və DB bağlanır', async () => {
  const s = startServer();
  await s.port;
  s.child.kill('SIGTERM');
  const { code, signal } = await s.exited;
  assert.equal(signal, null);
  assert.equal(code, 0);
  assert.match(s.output(), /təmiz bağlandı\. db=true/);
});

test('SIGTERM: gedən sorğu yarımçıq kəsilmir', async () => {
  const s = startServer();
  const port = await s.port;
  const pending = get(port, '/slow');
  await new Promise((r) => setTimeout(r, 50));
  s.child.kill('SIGTERM');
  assert.equal(await pending, 'ok');
  const { code } = await s.exited;
  assert.equal(code, 0);
});

test('SIGINT də eyni şəkildə təmiz bağlanır', async () => {
  const s = startServer();
  await s.port;
  s.child.kill('SIGINT');
  const { code, signal } = await s.exited;
  assert.equal(signal, null);
  assert.equal(code, 0);
});
