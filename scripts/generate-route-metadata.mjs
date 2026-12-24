import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import symbolPages from './toolsets/symbol-pages.cjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const buildDirectory = path.resolve(root, process.env.BUILD_PATH || 'build');
const metadata = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/route-metadata.json'), 'utf8'));
const siteRelease = JSON.parse(fs.readFileSync(path.join(root, 'src/lib/siteRelease.json'), 'utf8'));
const baseHTML = fs.readFileSync(path.join(buildDirectory, 'index.html'), 'utf8');
const origin = 'https://www.polypdf.com';
const defaultImage = `/og-image.png?v=${siteRelease.screenshotCacheToken}`;
const defaultImageAlt =
  'PolyPDF — measure and mark up PDF drawings on Mac and Windows, no subscription';

const escapeHTML = (value) => value
  .replaceAll('&', '&amp;')
  .replaceAll('"', '&quot;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;');

const replace = (html, expression, replacement) => {
  if (!expression.test(html)) throw new Error(`Expected metadata pattern was not found: ${expression}`);
  return html.replace(expression, replacement);
};

const renderMetadata = (entry, url) => {
  const title = escapeHTML(entry.title);
  const description = escapeHTML(entry.description);
  const type = escapeHTML(entry.type || 'website');
  const imageURL = new URL(entry.image || defaultImage, `${origin}/`).href;
  const imageAlt = escapeHTML(entry.imageAlt || defaultImageAlt);
  const imageWidth = Number(entry.imageWidth) || 1200;
  const imageHeight = Number(entry.imageHeight) || 630;
  let html = baseHTML;

  html = replace(html, /<title>.*?<\/title>/, `<title>${title}</title>`);
  html = replace(html, /<meta name="title" content=".*?"\s*\/?>/, `<meta name="title" content="${title}" />`);
  html = replace(html, /<meta\s+name="description"\s+content=".*?"\s*\/?>/s, `<meta name="description" content="${description}" />`);
  html = replace(html, /<meta name="robots" content=".*?"\s*\/?>/, `<meta name="robots" content="${entry.robots}" />`);
  html = replace(html, /<meta property="og:type" content=".*?"\s*\/?>/, `<meta property="og:type" content="${type}" />`);
  html = replace(html, /<meta property="og:url" content=".*?"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  html = replace(html, /<meta property="og:title" content=".*?"\s*\/?>/, `<meta property="og:title" content="${title}" />`);
  html = replace(html, /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/s, `<meta property="og:description" content="${description}" />`);
  html = replace(html, /<meta property="og:image" content=".*?"\s*\/?>/, `<meta property="og:image" content="${imageURL}" />`);
  html = replace(html, /<meta property="og:image:width" content=".*?"\s*\/?>/, `<meta property="og:image:width" content="${imageWidth}" />`);
  html = replace(html, /<meta property="og:image:height" content=".*?"\s*\/?>/, `<meta property="og:image:height" content="${imageHeight}" />`);
  html = replace(html, /<meta property="og:image:alt" content=".*?"\s*\/?>/, `<meta property="og:image:alt" content="${imageAlt}" />`);
  html = replace(html, /<meta name="twitter:url" content=".*?"\s*\/?>/, `<meta name="twitter:url" content="${url}" />`);
  html = replace(html, /<meta name="twitter:title" content=".*?"\s*\/?>/, `<meta name="twitter:title" content="${title}" />`);
  html = replace(html, /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/s, `<meta name="twitter:description" content="${description}" />`);
  html = replace(html, /<meta name="twitter:image" content=".*?"\s*\/?>/, `<meta name="twitter:image" content="${imageURL}" />`);
  html = replace(html, /<meta name="twitter:image:alt" content=".*?"\s*\/?>/, `<meta name="twitter:image:alt" content="${imageAlt}" />`);
  html = replace(html, /<link rel="canonical" href=".*?"\s*\/?>/, `<link rel="canonical" href="${url}" />`);

  return html;
};

// Symbol pages have their own data file and sitemap, because there are too many to put in the JavaScript bundle.
const symbols = await symbolPages.writeSymbolFiles(await symbolPages.loadSymbolPages(), buildDirectory);
fs.mkdirSync(path.join(root, '.tmp'), { recursive: true });
fs.writeFileSync(path.join(root, symbolPages.DATA_FILE), JSON.stringify(symbols));
fs.writeFileSync(path.join(buildDirectory, 'sitemap-symbols.xml'), symbolPages.symbolSitemap(symbols));
symbolPages.writeCatalog(symbols, buildDirectory);
// The library and pack pages point to the same information as JSON.
const jsonVersion = (route) => (route === '/toolsets' ? `${origin}/toolsets/catalog.json` : /^\/toolsets\/[a-z0-9-]+$/.test(route) && `${origin}${route}/symbols.json`);

for (const [route, entry] of [...Object.entries(metadata), ...symbols.map((page) => [page.route, page.metadata])]) {
  const url = `${origin}${route === '/' ? '/' : `${route.replace(/\/+$/, '')}/`}`;
  const json = jsonVersion(route);
  const page = renderMetadata(entry, url);
  const html = json ? page.replace('</head>', `<link rel="alternate" type="application/json" href="${json}" /></head>`) : page;

  const outputDirectory = route === '/' ? buildDirectory : path.join(buildDirectory, route.slice(1));
  fs.mkdirSync(outputDirectory, { recursive: true });
  fs.writeFileSync(path.join(outputDirectory, 'index.html'), html);
}

const notFoundMetadata = {
  title: 'Page Not Found | PolyPDF',
  description: 'The PolyPDF page you requested could not be found.',
  robots: 'noindex, nofollow'
};
fs.writeFileSync(
  path.join(buildDirectory, '404.html'),
  renderMetadata(notFoundMetadata, `${origin}/404/`)
);

console.log(`Generated server-readable metadata for ${Object.keys(metadata).length} routes, ${symbols.length} symbol pages and the 404 page.`);
