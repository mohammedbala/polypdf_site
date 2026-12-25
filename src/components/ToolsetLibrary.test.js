import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router';
import { ToolsetLibraryPage, ToolsetPackPage } from './ToolsetLibrary';
import library from '../lib/toolsets.json';
import { searchPacks } from '../lib/toolsetSymbols';

const directory = path.join(process.cwd(), 'public');
const publicFile = (url) => path.join(directory, url.split('?')[0]);
const symbols = JSON.parse(fs.readFileSync(path.join(directory, 'toolsets/symbols.json'), 'utf8'));
let container;
let root;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.fetch = jest.fn(async () => ({ ok: true, json: async () => symbols }));
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => { act(() => root.unmount()); container.remove(); globalThis.IS_REACT_ACT_ENVIRONMENT = false; });
const render = (route) => act(async () => root.render(<MemoryRouter initialEntries={[route]}><Routes>
  <Route path="/toolsets" element={<ToolsetLibraryPage />} /><Route path="/toolsets/:slug" element={<ToolsetPackPage />} />
</Routes></MemoryRouter>));

test('every download matches its published checksum and every image exists', () => {
  const lines = fs.readFileSync(path.join(directory, 'toolsets/SHA256SUMS.txt'), 'utf8').trim().split('\n');
  const files = [library.complete, ...library.packs.flatMap((pack) => [pack.toolset, pack.zip])];
  expect(lines).toHaveLength(files.length);
  const sums = Object.fromEntries(lines.map((line) => line.split('  ').reverse()));
  files.forEach(({ file, bytes }) => {
    const content = fs.readFileSync(publicFile(file));
    expect(content.length).toBe(bytes);
    expect(createHash('sha256').update(content).digest('hex')).toBe(sums[path.basename(file)]);
  });
  library.packs.forEach((pack) => {
    [pack.thumbnail, ...pack.sheets.map((sheet) => sheet.preview)].forEach(({ file }) => expect(fs.existsSync(publicFile(file))).toBe(true));
    expect(symbols[pack.slug].flatMap(([, items]) => items)).toHaveLength(pack.count);
    expect(pack.sheets.reduce((total, sheet) => total + sheet.count, 0)).toBe(pack.count);
  });
});

test('search matches symbol names as well as packs', () => {
  const slugs = (query) => searchPacks(library.packs, symbols, query).map(({ pack }) => pack.slug);
  expect(slugs('gate valve')).toContain('plumbing-piping');
  expect(slugs('landscaping')).toContain('landscape-irrigation');
  expect(slugs('zzzz')).toEqual([]);
  expect(slugs(' ')).toHaveLength(library.packCount);
});

test('the library page lists every pack and filters as you type', async () => {
  await render('/toolsets');
  expect(container.querySelectorAll('.toolset-grid li')).toHaveLength(library.packCount);
  const input = container.querySelector('#toolset-query');
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'gate valve');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  expect(container.querySelector('[role="status"]').textContent).toMatch(/packs? match/);
  expect(container.querySelector('.toolset-grid').textContent).toContain('Plumbing');
});

test('the library and pack pages say that importing a toolset needs Pro', async () => {
  for (const route of ['/toolsets', '/toolsets/plumbing-piping']) {
    await render(route);
    expect(container.textContent).toContain('The free version cannot import a toolset');
    expect(container.querySelector('a[href^="/buy/"]')).not.toBeNull();
  }
});

test('a pack page offers both downloads and names every symbol', async () => {
  await render('/toolsets/landscape-irrigation');
  const pack = library.packs.find(({ slug }) => slug === 'landscape-irrigation');
  expect([...container.querySelectorAll('.toolset-download')].map((link) => link.getAttribute('href'))).toEqual([pack.toolset.file, pack.zip.file]);
  expect(container.querySelectorAll('.toolset-sheet')).toHaveLength(19);
  expect(container.querySelectorAll('.toolset-names li')).toHaveLength(pack.count);
  expect(container.querySelector('.toolset-names a').getAttribute('href')).toMatch(/^\/toolsets\/landscape-irrigation\/[a-z0-9-]+\/$/);
  expect(container.textContent).toContain('No licensed professional or standards body has reviewed');
});
