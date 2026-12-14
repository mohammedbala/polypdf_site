'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { mkdtemp, mkdir, readFile, readdir, rm, writeFile } = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const webpack = require('webpack');
const PortableBrowserAssets = require('../scripts/portable-browser-assets.cjs');

async function compile(context, imports) {
  const output = path.join(context, 'dist');
  await mkdir(context, { recursive: true });
  for (const specifier of imports) {
    const file = path.join(context, 'node_modules', specifier);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, 'console.log(import.meta.url, import.meta.url);\n');
  }
  await writeFile(path.join(context, 'entry.mjs'), imports.map(id => 'import "' + id + '";').join('\n'));
  const stats = await new Promise((resolve, reject) => webpack({
    mode: 'production', context, entry: './entry.mjs', devtool: 'source-map',
    output: { path: output, filename: '[contenthash:8].js' },
    plugins: [new PortableBrowserAssets()],
  }, (err, result) => err ? reject(err) : resolve(result)));
  assert.equal(stats.hasErrors(), false, stats.toString('errors-only'));
  const files = {};
  for (const name of await readdir(output)) files[name] = await readFile(path.join(output, name), 'utf8');
  return files;
}

test('dependency URLs, content hashes and maps are independent of checkout location', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'site-bundle-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const imports = [
    'pdfjs-dist/legacy/build/pdf.mjs',
    '@jsquash/webp/codec/enc/webp_enc.js',
    '@jsquash/webp/codec/enc/webp_enc_simd.js',
  ];
  const first = await compile(path.join(dir, 'short'), imports);
  const second = await compile(path.join(dir, 'long checkout with spaces'), imports);
  assert.deepEqual(second, first);
  const script = Object.keys(first).find(file => file.endsWith('.js'));
  assert.ok(first[script + '.map']);
  for (const id of imports) assert.equal(first[script].split('file:///node_modules/' + id + '"').length, 3);
  for (const contents of Object.values(first)) assert.ok(!contents.includes(path.basename(dir)));
});

test('an unexpected local file URL stops the browser build', async t => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'site-bundle-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  await assert.rejects(compile(dir, ['unreviewed/example.mjs']), /Unexpected build directory/);
});

test('copied HTML, public metadata and source maps cannot disclose private directories', async t => {
  const check = require('../scripts/verify-browser-paths.cjs');
  const dir = await mkdtemp(path.join(os.tmpdir(), 'site-artifacts-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const checkout = path.join(dir, 'example root');
  for (const [name, value] of [
    ['README.md', '/Users/example/file'],
    ['manifest.json', 'file:///home/example/folder'],
    ['client.js.map', JSON.stringify('C:\\Users\\example\\project')],
    ['index.html', require('node:url').pathToFileURL(checkout + path.sep).href],
  ]) {
    await writeFile(path.join(dir, name), value);
    assert.throws(() => check(dir, checkout), { message: 'Local build path in ' + name });
    await writeFile(path.join(dir, name), './public/resource');
  }
  assert.equal(check(dir, checkout), 4);
});
