import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router';
import ToolsetSymbolPage from './ToolsetSymbol';
import { resolveRouteMetadata } from './RouteMetadata';
import { canonicalAnalyticsPath } from '../lib/analyticsPath';

const fs = jest.requireActual('fs');
const os = jest.requireActual('os');
const path = jest.requireActual('path');
const { loadSymbolPages, symbolSitemap, symbolStructuredData, writeCatalog } = jest.requireActual('../../scripts/toolsets/symbol-pages.cjs');
const library = jest.requireActual('../lib/toolsets.json');
let pages;
beforeAll(async () => { pages = (await loadSymbolPages()).map(({ data }) => data); }, 60000);
let container;
let root;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete globalThis.__POLYPDF_SYMBOL_PAGE__;
  globalThis.IS_REACT_ACT_ENVIRONMENT = false;
});
const show = (page, route = page.route) => {
  globalThis.__POLYPDF_SYMBOL_PAGE__ = page;
  return act(async () => root.render(<MemoryRouter initialEntries={[`${route}/`]}><Routes><Route path="/toolsets/:slug/:symbol" element={<ToolsetSymbolPage />} /></Routes></MemoryRouter>));
};

test('every symbol has its own page with usable search text', () => {
  expect(pages).toHaveLength(library.symbolCount);
  const unique = (values) => new Set(values).size;
  for (const read of [(page) => page.route, (page) => page.heading, (page) => page.metadata.title, (page) => page.metadata.description, (page) => page.answer]) {
    expect(unique(pages.map(read))).toBe(pages.length);
  }
  expect(pages.filter(({ metadata }) => metadata.title.length > 60 || metadata.description.length < 50 || metadata.description.length > 155)).toEqual([]);
});

test('every symbol page is linked from other symbol pages', () => {
  const linked = new Set(pages.flatMap(({ related, similar }) => [...related, ...similar].map(([pack, slug]) => `/toolsets/${pack}/${slug}`)));
  expect(pages.filter(({ route }) => !linked.has(route)).map(({ route }) => route)).toEqual([]);
});

test('a symbol page answers first, then offers every format', async () => {
  const page = pages.find(({ route }) => route === '/toolsets/plumbing-piping/gate-valve');
  await show(page);
  expect(container.querySelector('h1').textContent).toBe('Gate Valve symbol for Plumbing & Piping');
  expect(container.querySelector('.growth-lede').textContent).toBe(page.answer);
  expect([...container.querySelectorAll('.symbol-formats .symbol-button')].map((button) => button.textContent))
    .toEqual(['SVG', 'DXF', 'PDF', 'EPS', 'EMF', 'PNG', 'JPG', 'WebP', 'TIFF', 'PolyPDF toolset']);
  // These three are stored files, so software can fetch them without running the page.
  expect([...container.querySelectorAll('.symbol-formats a')].map((link) => link.getAttribute('href')))
    .toEqual([page.svg, `${page.route}/gate-valve-symbol.dxf`, `${page.route}/gate-valve-symbol.pdf`]);
  expect(container.querySelector('.symbol-downloads').textContent).toContain('Free for commercial use');
  expect(container.textContent).toContain('No licensed professional or standards body has reviewed');
  expect(container.textContent).toContain('This requires PolyPDF Pro');
  expect(resolveRouteMetadata(`${page.route}/`).route.title).toBe(page.metadata.title);
  expect(canonicalAnalyticsPath(`${page.route}/`)).toBe(`${page.route}/`);
});

test('an unknown symbol is a missing page', async () => {
  await show(pages[0], '/toolsets/plumbing-piping/not-a-symbol');
  expect(container.querySelector('.symbol-downloads')).toBeNull();
  expect(canonicalAnalyticsPath('/toolsets/plumbing-piping/not-a-symbol/')).toBe('/404/');
  expect(resolveRouteMetadata('/toolsets/plumbing-piping/not-a-symbol/').route.robots).toContain('noindex');
});

test('structured data and the sitemap match the page', () => {
  const page = pages[0], pack = library.packs.find(({ slug }) => slug === page.packSlug);
  const [breadcrumb, webPage] = symbolStructuredData(page, pack);
  expect(breadcrumb.itemListElement).toHaveLength(4);
  expect(webPage).toMatchObject({ name: page.metadata.title, description: page.metadata.description, mainEntity: { '@type': 'DefinedTerm', description: page.answer } });
  expect(webPage.associatedMedia.map(({ encodingFormat }) => encodingFormat)).toEqual(['image/svg+xml', 'image/vnd.dxf', 'application/pdf']);
  for (const media of [webPage.primaryImageOfPage, ...webPage.associatedMedia]) expect(media).toMatchObject({ license: 'https://www.polypdf.com/toolsets/#license', contentUrl: expect.stringMatching(/^https:/) });
  expect(symbolSitemap(pages).match(/<loc>/g)).toHaveLength(pages.length);
});

test('the JSON catalog lists every pack and every symbol with its files', () => {
  const build = fs.mkdtempSync(path.join(os.tmpdir(), 'symbols-'));
  try {
    for (const { slug } of library.packs) fs.mkdirSync(path.join(build, 'toolsets', slug), { recursive: true });
    writeCatalog(pages, build);
    const read = (file) => JSON.parse(fs.readFileSync(path.join(build, 'toolsets', file), 'utf8')), catalog = read('catalog.json');
    expect(catalog.license.summary).toMatch(/^Free for personal and commercial use/);
    const symbols = catalog.packs.flatMap((pack) => {
      expect(pack.symbols).toBe(`https://www.polypdf.com/toolsets/${pack.id}/symbols.json`);
      return read(`${pack.id}/symbols.json`).symbols;
    });
    expect(symbols).toHaveLength(library.symbolCount);
    const page = pages[0], [first] = symbols;
    expect(first).toMatchObject({ name: page.name, meaning: page.answer, page: `https://www.polypdf.com${page.route}/` });
    const address = (type) => catalog.addresses[type].replaceAll('{pack}', page.packSlug).replaceAll('{symbol}', page.slug);
    expect(Object.fromEntries(Object.entries(first.files).map(([type, url]) => [type, url.split('?')[0]]))).toEqual(Object.fromEntries(['svg', 'dxf', 'pdf', 'png'].map((type) => [type, address(type)])));
  } finally { fs.rmSync(build, { recursive: true, force: true }); }
});
