#!/usr/bin/env node
// Copies a built toolset library into the site and derives the data its pages use.
//   node scripts/toolsets/sync.mjs /path/to/polypdfmac/Website/toolset-library/downloads
// The app repository owns the packages. Every file is checked against catalog.json first.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import JSZip from 'jszip';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const source = process.argv[2] && path.resolve(process.argv[2]);
if (!source || !fs.existsSync(path.join(source, 'catalog.json'))) throw new Error('Pass the toolset library downloads directory.');
const target = path.join(root, 'public/toolsets');
const catalog = JSON.parse(fs.readFileSync(path.join(source, 'catalog.json'), 'utf8'));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const read = (entry) => {
  const bytes = fs.readFileSync(path.join(source, entry.file));
  assert.equal(bytes.length, entry.bytes, `${entry.file}: size`);
  assert.equal(sha256(bytes), entry.sha256, `${entry.file}: SHA-256`);
  return bytes;
};
const HEADER = 90; // The preview sheets carry a title above the first row.
const THUMB = { width: 720, height: 440 };
const saveImage = (bytes, name, { width, height }) => {
  fs.writeFileSync(path.join(target, 'previews', name), bytes);
  // Images are cached for a year, so a changed image needs a new address.
  return { file: `/toolsets/previews/${name}?v=${sha256(bytes).slice(0, 8)}`, width, height };
};
const anchor = (value) => value.toLowerCase().replaceAll('&', 'and').replaceAll(/[^a-z0-9]+/g, '-').replaceAll(/^-|-$/g, '');

fs.rmSync(target, { recursive: true, force: true });
fs.mkdirSync(path.join(target, 'previews'), { recursive: true });
const checksums = [];
const copy = (entry) => {
  fs.writeFileSync(path.join(target, entry.file), read(entry));
  checksums.push(`${entry.sha256}  ${entry.file}`);
  return { file: `/toolsets/${entry.file}`, bytes: entry.bytes };
};

const symbols = {};
const packs = [];
for (const pack of catalog.packs) {
  const parts = pack.sections ?? [{ category: pack.title, symbolCount: pack.symbolCount, preview: pack.preview }];
  const sheets = [];
  for (const part of parts) {
    const id = pack.sections ? anchor(part.category) : 'preview';
    const bytes = read(part.preview);
    const image = await loadImage(bytes);
    const preview = saveImage(bytes, path.basename(part.preview.file), image);
    sheets.push({ id, title: part.category, count: part.symbolCount, image, preview });
  }
  const { image } = sheets[0];
  const canvas = createCanvas(THUMB.width, THUMB.height);
  const crop = Math.round(image.width * THUMB.height / THUMB.width);
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, THUMB.width, THUMB.height);
  context.drawImage(image, 0, HEADER, image.width, crop, 0, 0, THUMB.width, THUMB.height);
  const groups = pack.categories.map((category) => [category, pack.symbols.filter((symbol) => symbol.category === category).map((symbol) => [symbol.name, symbol.file.replace(/\.svg$/, '')])]);
  assert.equal(groups.flatMap(([, items]) => items).length, pack.symbolCount, `${pack.slug}: symbol count`);
  symbols[pack.slug] = groups;
  packs.push({
    slug: pack.slug, title: pack.title, group: pack.group, summary: pack.summary, count: pack.symbolCount,
    toolsetCount: pack.sections?.length ?? 1,
    thumbnail: saveImage(await canvas.encode('webp', 82), `${pack.slug}-thumb.webp`, THUMB),
    sheets: sheets.map(({ image: _image, ...entry }) => entry),
    toolset: copy(pack.toolset), zip: copy(pack.zip)
  });
}
assert.equal(packs.reduce((total, pack) => total + pack.count, 0), catalog.symbolCount);
const library = {
  version: catalog.version, releaseDate: catalog.releasedAt.slice(0, 10), minimumAppVersion: catalog.minimumAppVersion,
  packCount: packs.length, symbolCount: catalog.symbolCount, complete: copy(catalog.complete), packs
};
fs.writeFileSync(path.join(root, 'src/lib/toolsets.json'), JSON.stringify(library, null, 1) + '\n');
// Names stay out of the JavaScript bundle. Pages embed their own list; search loads this file.
fs.writeFileSync(path.join(target, 'symbols.json'), JSON.stringify(symbols) + '\n');

// Every ZIP carries the same license. The site also offers it on its own.
const license = (await JSZip.loadAsync(read(catalog.complete))).file('LICENSE.txt');
assert.ok(license, 'The library has no LICENSE.txt');
fs.writeFileSync(path.join(target, 'LICENSE.txt'), await license.async('nodebuffer'));

fs.writeFileSync(path.join(target, 'SHA256SUMS.txt'), checksums.join('\n') + '\n');

const englishOnlyFile = path.join(root, 'src/lib/englishOnlyRoutes.json');
const routes = JSON.parse(fs.readFileSync(englishOnlyFile, 'utf8')).filter((route) => !/^\/toolsets(?:\/|$)/.test(route));
fs.writeFileSync(englishOnlyFile, JSON.stringify([...routes, '/toolsets', ...packs.map((pack) => `/toolsets/${pack.slug}`)], null, 2) + '\n');
console.log(`Synced toolset library ${library.version}: ${packs.length} packs, ${library.symbolCount} symbols.`);
