'use strict';

const assert = require('node:assert/strict');
const { once } = require('node:events');
const { createServer } = require('node:http');
const { test } = require('node:test');
const webpack = require('webpack');
const Server = require('webpack-dev-server');
const { options } = require('../scripts/start-browser.cjs');

test('local development serves the SPA and assets while routing API and feed requests', { timeout: 30000 }, async t => {
  const host = '127.0.0.1';
  const requests = [];
  const upstream = createServer((request, response) => {
    requests.push(request.method + ' ' + request.url);
    response.end('local fixture');
  });
  upstream.listen(0, host);
  await once(upstream, 'listening');
  t.after(() => upstream.close());
  const proxy = 'http://' + host + ':' + upstream.address().port;
  const config = options({ host, port: 0, proxy });
  assert.equal(config.proxy[0].secure, true);
  assert.equal(config.allowedHosts, 'auto');
  const compiler = webpack({
    mode: 'development',
    entry: {},
    infrastructureLogging: { level: 'error' },
    stats: 'errors-only',
  });
  const server = new Server({ ...config, setupExitSignals: false, static: { ...config.static, watch: false } }, compiler);
  t.after(async () => {
    await server.stop();
    await new Promise((resolve, reject) => compiler.close(err => err ? reject(err) : resolve()));
  });
  await server.start();
  const base = 'http://' + host + ':' + server.server.address().port;
  const request = async (path, headers, method = 'GET') => {
    const response = await fetch(base + path, { headers, method, redirect: 'error' });
    assert.equal(response.status, 200, path);
    return response.text();
  };
  assert.match(await request('/versions/', { Accept: 'text/html' }), /<div id="root">/);
  assert.match(await request('/service-worker.js'), /skipWaiting/);
  assert.equal(await request('/api/offer?x=1'), 'local fixture');
  assert.equal(await request('/api/example', {}, 'POST'), 'local fixture');
  assert.equal(await request('/downloads/windows/latest.yml'), 'local fixture');
  assert.deepEqual(requests, ['GET /api/offer?x=1', 'POST /api/example', 'GET /downloads/windows/latest.yml']);
});
