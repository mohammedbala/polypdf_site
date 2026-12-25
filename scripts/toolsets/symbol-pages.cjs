'use strict';
// Builds the data behind every /toolsets/<pack>/<symbol>/ page from the pack files and src/content/symbols.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const Module = require('node:module');
const zlib = require('node:zlib');
const { promisify } = require('node:util');

const root = path.resolve(__dirname, '../..');
const ORIGIN = 'https://www.polypdf.com';
const readJson = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const routeOf = (pack, slug) => `/toolsets/${pack}/${slug}`;
const hash = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex').slice(0, 8);
const IMAGE = { width: 1200, height: 900 };
const RELATED = 8;
const LICENSE = { name: 'PolyPDF Symbol License', url: `${ORIGIN}/toolsets/#license`, text: `${ORIGIN}/toolsets/LICENSE.txt`,
  summary: 'Free for personal and commercial use, including work sold or issued to clients. Editing is allowed. Credit is not required. Do not sell or republish the symbols as a symbol collection.' };
const FILE_TYPES = { svg: 'image/svg+xml', dxf: 'image/vnd.dxf', pdf: 'application/pdf', png: 'image/png' };
const REVIEW_NOTE = 'These are original drawings of common conventions. Symbols vary by standard, region and office. No licensed professional or standards body has reviewed them, and they are not drawn to scale.';

const fits = (limit, ...choices) => choices.find((choice) => choice.length <= limit);
// People search for "exit sign symbol", so the word goes before a qualifier: Exit Sign Symbol, Wall.
const withSymbol = (name, word = 'Symbol') => {
  if (/\bsymbols?\b/i.test(name)) return name;
  const [, noun, qualifier] = name.match(/^([^,(]+)(, (?!.*\b(?:and|or)\b).+)$/) || [];
  return noun ? `${noun} ${word}${qualifier}` : `${name} ${word}`;
};
const nameKey = (name) => withSymbol(name).toLowerCase();
const shorten = (text, limit) => {
  if (text.length <= limit) return text;
  const cut = text.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,.:]+$/, '')}…`;
};
// A few names appear in several packs, such as Gate Valve in plumbing and P&ID. Those pages say which one they are.
const titleFor = (name, pack, shared) => {
  const base = withSymbol(name);
  if (shared) {
    const area = pack.title.split(/,| & /)[0];
    return fits(60, `${base} (${pack.title}): SVG, DXF | PolyPDF`, `${base} (${pack.title}) | PolyPDF`, `${base} (${area}) | PolyPDF`, `${base} (${area})`, shorten(`${area}: ${base}`, 60));
  }
  return fits(60, `${base}: Free SVG, DXF & PDF | PolyPDF`, `${base}: SVG, DXF & PDF | PolyPDF`, `${base}: SVG & DXF | PolyPDF`, `${base} | PolyPDF`, base, shorten(name, 60));
};
// A period after a single capital, as in T.O.C., does not end a sentence.
const firstSentence = (text) => text.match(/^.*?(?<![A-Z.][A-Z]|\s[A-Z])\.(?=\s+[A-Z0-9]|$)/s)[0];
const descriptionFor = (answer) => {
  const first = firstSentence(answer);
  const offer = 'Free SVG, DXF, PDF and PNG.';
  return fits(155, `${first} ${offer}`) || `${shorten(first, 154 - offer.length)} ${offer}`;
};

function readCopy() {
  const directory = path.join(root, 'src/content/symbols'), copy = {};
  for (const file of fs.readdirSync(directory).filter((name) => name.endsWith('.json')).sort()) {
    const pack = file.split('.')[0];
    for (const [slug, entry] of Object.entries(readJson(`src/content/symbols/${file}`))) copy[routeOf(pack, slug)] = entry;
  }
  return copy;
}

/** Every symbol page's data, with its SVG source. Pages are returned in library order. */
async function loadSymbolPages() {
  const JSZip = require('jszip');
  const library = readJson('src/lib/toolsets.json'), names = readJson('public/toolsets/symbols.json'), copy = readCopy();
  const uses = {}, svgs = {};
  for (const pack of library.packs) {
    const zip = await JSZip.loadAsync(fs.readFileSync(path.join(root, 'public', pack.zip.file)));
    for (const [, items] of names[pack.slug]) for (const [name, slug] of items) {
      uses[nameKey(name)] = (uses[nameKey(name)] || 0) + 1;
      const file = zip.file(`SVG/${slug}.svg`);
      if (!file) throw new Error(`${pack.slug}.zip has no SVG for ${slug}`);
      svgs[routeOf(pack.slug, slug)] = await file.async('string');
    }
  }
  const nameOf = Object.fromEntries(Object.entries(names).flatMap(([pack, groups]) => groups.flatMap(([, items]) => items.map(([name, slug]) => [routeOf(pack, slug), name]))));
  const svgUrl = (route) => `${route}/${route.split('/').pop()}-symbol.svg?v=${hash(svgs[route])}`;
  const link = (route, ...extra) => [...route.split('/').slice(2), nameOf[route], svgUrl(route), ...extra];
  const pages = [];
  for (const pack of library.packs) for (const [category, items] of names[pack.slug]) items.forEach(([name, slug], index) => {
    const route = routeOf(pack.slug, slug), text = copy[route];
    if (!text) throw new Error(`${route} has no copy in src/content/symbols. Run node scripts/toolsets/lint-copy.mjs.`);
    const shared = uses[nameKey(name)] > 1, svg = svgs[route];
    const [width, height] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).slice(1).map(Number);
    const others = new Set(text.similar.map(([target]) => (target.includes('/') ? `/toolsets/${target}` : routeOf(pack.slug, target))));
    // Take the next symbols in the group, wrapping around, so every page is linked from several others.
    const around = [...items.slice(index + 1), ...items.slice(0, index)].map(([, other]) => routeOf(pack.slug, other)).filter((other) => !others.has(other));
    const everywhere = names[pack.slug].flatMap(([, list]) => list.map(([, other]) => routeOf(pack.slug, other))).filter((other) => other !== route && !others.has(other) && !around.includes(other));
    const stem = `${route}/${slug}-symbol`, file = `${stem}.png`;
    const image = { file, ...IMAGE, alt: `${withSymbol(name, 'symbol')}. ${text.drawn}` };
    pages.push({ svg, data: {
      route, slug, name, packSlug: pack.slug, category, size: [width, height], svg: svgUrl(route), dxf: `${stem}.dxf`, pdf: `${stem}.pdf`, image,
      heading: `${withSymbol(name, 'symbol')}${shared ? (name.includes(',') ? ` (${pack.title})` : ` for ${pack.title}`) : ''}`,
      metadata: { title: titleFor(name, pack, shared), description: descriptionFor(text.answer), robots: 'index, follow, max-image-preview:large',
        image: file, imageAlt: image.alt, imageWidth: IMAGE.width, imageHeight: IMAGE.height, dateModified: library.releaseDate },
      answer: text.answer, drawn: text.drawn, use: text.use, aka: text.aka,
      similar: text.similar.map(([target, difference]) => link(target.includes('/') ? `/toolsets/${target}` : routeOf(pack.slug, target), difference)),
      related: [...around, ...everywhere].slice(0, RELATED).map((other) => link(other))
    } });
  });
  for (const field of ['title', 'description']) {
    const seen = new Map();
    for (const { data } of pages) {
      const value = data.metadata[field];
      if (seen.has(value)) throw new Error(`${data.route} and ${seen.get(value)} share a ${field}: ${value}`);
      seen.set(value, data.route);
    }
  }
  return pages;
}

// The drawings are black on white, so 16 grays look the same as full color at a third of the size.
async function grayPng(rgba, width, height) {
  const row = 1 + Math.ceil(width / 2), pixels = Buffer.alloc(row * height);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    pixels[y * row + 1 + (x >> 1)] |= Math.round(rgba[(y * width + x) * 4] / 17) << (x % 2 ? 0 : 4);
  }
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, 'latin1'), data]), out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 4; // Bits per pixel. The remaining zeros mean grayscale, deflate, no interlace.
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header),
    chunk('IDAT', await promisify(zlib.deflate)(pixels, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// The browser code makes these formats too. Compiling it here keeps one converter for both.
function loadExporter() {
  const babel = require('@babel/core');
  const compile = (file) => {
    const { code } = babel.transformSync(fs.readFileSync(file, 'utf8'), { filename: file, plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')], babelrc: false, configFile: false });
    const compiled = new Module(file, module);
    compiled.require = (request) => (request.startsWith('.') ? compile(path.join(path.dirname(file), `${request}.js`)) : require(request));
    compiled._compile(code, file);
    return compiled.exports;
  };
  return compile(path.join(root, 'src/lib/symbolExport.js'));
}

/** Writes each page's SVG, DXF, PDF and 1200 × 900 preview, and returns the page data with final addresses and sizes. */
async function writeSymbolFiles(pages, build) {
  const { createCanvas, loadImage } = require('@napi-rs/canvas');
  const { parseSymbol, toDxf, toPdf } = loadExporter();
  const write = async ({ data, svg }) => {
    const directory = path.join(build, data.route), [width, height] = data.size;
    fs.mkdirSync(directory, { recursive: true });
    const symbol = parseSymbol(svg), save = (type, contents) => {
      const bytes = Buffer.from(contents);
      fs.writeFileSync(path.join(directory, `${data.slug}-symbol.${type}`), bytes);
      return bytes.length;
    };
    data.bytes = { svg: save('svg', svg), dxf: save('dxf', await toDxf(symbol)), pdf: save('pdf', toPdf(symbol)) };
    const scale = Math.min((IMAGE.width - 160) / width, (IMAGE.height - 160) / height, 24);
    const size = [width * scale, height * scale].map(Math.round);
    const picture = await loadImage(Buffer.from(svg.replace(/width="[^"]*" height="[^"]*"/, `width="${size[0]}" height="${size[1]}"`)));
    const canvas = createCanvas(IMAGE.width, IMAGE.height), context = canvas.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, IMAGE.width, IMAGE.height);
    context.drawImage(picture, Math.round((IMAGE.width - size[0]) / 2), Math.round((IMAGE.height - size[1]) / 2), ...size);
    const png = await grayPng(context.getImageData(0, 0, IMAGE.width, IMAGE.height).data, IMAGE.width, IMAGE.height);
    data.bytes.png = save('png', png);
    // Images are cached for a year, so a changed drawing needs a new address.
    data.image.file = data.metadata.image = `${data.image.file}?v=${hash(png)}`;
  };
  for (let index = 0; index < pages.length; index += 16) await Promise.all(pages.slice(index, index + 16).map(write));
  return pages.map(({ data }) => data);
}

const xml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const symbolSitemap = (pages) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map(({ route, metadata }) => `  <url><loc>${ORIGIN}${route}/</loc><lastmod>${metadata.dateModified}</lastmod><image:image><image:loc>${xml(ORIGIN + metadata.image)}</image:loc></image:image></url>`).join('\n')}
</urlset>
`;

const symbolFiles = (page) => ({ svg: ORIGIN + page.svg, dxf: ORIGIN + page.dxf, pdf: ORIGIN + page.pdf, png: ORIGIN + page.image.file });

/** Files that let software search the library without opening every page: one index, and one list per pack. */
function writeCatalog(pages, build) {
  const library = readJson('src/lib/toolsets.json');
  const common = { library: 'PolyPDF toolset library', version: library.version, released: library.releaseDate, language: 'en-US',
    publisher: { name: 'PolyPDF', url: `${ORIGIN}/` }, license: LICENSE, note: REVIEW_NOTE,
    sizes: 'sizeInches is [width, height] on a printed sheet. DXF and PDF files are drawn at that size. The SVG and PNG are larger, so scale them to it.' };
  const save = (file, value) => fs.writeFileSync(path.join(build, 'toolsets', file), `${JSON.stringify(value)}\n`);
  const download = ({ file, bytes }) => ({ url: ORIGIN + file, bytes });
  save('catalog.json', { ...common, page: `${ORIGIN}/toolsets/`, symbolCount: library.symbolCount, packCount: library.packCount,
    howToUse: 'Each pack\'s "symbols" address lists every symbol in it with its meaning, other names, page and file addresses. To find a symbol by name across all packs, search "names". The addresses in a pack\'s list always point to the current drawing. In "addresses", {pack} and {symbol} are ids, such as plumbing-piping and gate-valve. The polypdfToolset files require PolyPDF Pro; the other formats do not need PolyPDF. A cache may hold an older SVG or PNG for up to a year.',
    names: { url: `${ORIGIN}/toolsets/symbols.json`, shape: '{ pack: [[category, [[name, symbol], ...]], ...] }' },
    addresses: { page: `${ORIGIN}/toolsets/{pack}/{symbol}/`, ...Object.fromEntries(Object.keys(FILE_TYPES).map((type) => [type, `${ORIGIN}/toolsets/{pack}/{symbol}/{symbol}-symbol.${type}`])) },
    fileTypes: FILE_TYPES, complete: download(library.complete),
    packs: library.packs.map((pack) => ({ id: pack.slug, title: pack.title, summary: `${pack.summary}.`, symbolCount: pack.count, page: `${ORIGIN}/toolsets/${pack.slug}/`,
      symbols: `${ORIGIN}/toolsets/${pack.slug}/symbols.json`, zip: download(pack.zip), polypdfToolset: download(pack.toolset) })) });
  for (const pack of library.packs) {
    const symbols = pages.filter((page) => page.packSlug === pack.slug);
    if (symbols.length !== pack.count) throw new Error(`${pack.slug}: the catalog has ${symbols.length} of ${pack.count} symbols.`);
    save(`${pack.slug}/symbols.json`, { ...common, pack: { id: pack.slug, title: pack.title, page: `${ORIGIN}/toolsets/${pack.slug}/` }, catalog: `${ORIGIN}/toolsets/catalog.json`,
      symbolCount: pack.count, symbols: symbols.map((page) => ({ id: page.slug, name: page.name, category: page.category, page: `${ORIGIN}${page.route}/`,
        meaning: page.answer, drawn: page.drawn, use: page.use, otherNames: page.aka,
        similar: page.similar.map(([packSlug, slug, name, , difference]) => ({ name, page: `${ORIGIN}${routeOf(packSlug, slug)}/`, difference })),
        sizeInches: page.size.map((points) => Number((points / 72).toFixed(3))), files: symbolFiles(page), bytes: page.bytes })) });
  }
}

const symbolStructuredData = (page, pack) => {
  const url = `${ORIGIN}${page.route}/`, packUrl = `${ORIGIN}/toolsets/${pack.slug}/`;
  const rights = { license: LICENSE.url, acquireLicensePage: LICENSE.url, creditText: 'PolyPDF', creator: { '@id': `${ORIGIN}/#organization` }, copyrightNotice: 'Euclidean Software LLC' };
  const media = Object.entries(symbolFiles(page)).filter(([type]) => type !== 'png').map(([type, contentUrl]) => ({ '@type': type === 'svg' ? 'ImageObject' : 'MediaObject',
    name: `${page.heading} (${type.toUpperCase()})`, contentUrl, encodingFormat: FILE_TYPES[type], ...(page.bytes && { contentSize: `${page.bytes[type]} B` }), isAccessibleForFree: true, ...rights }));
  const image = { '@type': 'ImageObject', '@id': `${url}#image`, url: ORIGIN + page.image.file, contentUrl: ORIGIN + page.image.file, width: page.image.width, height: page.image.height, caption: page.image.alt, encodingFormat: FILE_TYPES.png, ...rights };
  return [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', `${ORIGIN}/`], ['Toolset library', `${ORIGIN}/toolsets/`], [pack.title, packUrl], [page.name, url]]
      .map(([name, item], index) => ({ '@type': 'ListItem', position: index + 1, name, item })) },
    { '@context': 'https://schema.org', '@type': 'WebPage', '@id': `${url}#webpage`, url, name: page.metadata.title, description: page.metadata.description, inLanguage: 'en-US', publisher: { '@id': `${ORIGIN}/#organization` },
      dateModified: page.metadata.dateModified, isPartOf: { '@id': `${ORIGIN}/#website` }, primaryImageOfPage: image, associatedMedia: media,
      mainEntity: { '@type': 'DefinedTerm', '@id': `${url}#symbol`, name: page.heading, description: page.answer, url, image: { '@id': image['@id'] },
        ...(page.aka.length && { alternateName: page.aka }), inDefinedTermSet: { '@type': 'DefinedTermSet', name: `${pack.title} symbols`, url: packUrl } } }
  ];
};

module.exports = { LICENSE, loadSymbolPages, writeSymbolFiles, writeCatalog, symbolSitemap, symbolStructuredData, DATA_FILE: '.tmp/symbol-pages.json' };
