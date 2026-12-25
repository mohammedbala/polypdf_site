#!/usr/bin/env node
/*
 * Generate every crawler-facing discovery artifact from the same blog registry the UI renders.
 * This runs before the CRA build so a new post cannot ship without route metadata, sitemap, RSS,
 * llms.txt, and share-image coverage. Generated files are committed as well, which keeps them
 * useful on GitHub and lets tests catch drift before a production build starts.
 */

'use strict';

process.env.NODE_ENV = process.env.NODE_ENV || 'production';

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const srcDirectory = path.join(root, 'src');
const routeMetadataPath = path.join(srcDirectory, 'lib', 'route-metadata.json');
const sitemapPath = path.join(root, 'public', 'sitemap.xml');
const llmsPath = path.join(root, 'public', 'llms.txt');
const feedPath = path.join(root, 'public', 'feed.xml');
const indexTemplatePath = path.join(root, 'public', 'index.html');
const siteRelease = require(path.join(srcDirectory, 'lib', 'siteRelease.json'));
const ORIGIN = 'https://www.polypdf.com';
const SCREENSHOT_IMAGE_VERSION = siteRelease.screenshotCacheToken;
const DEFAULT_IMAGE = `/og-image.png?v=${SCREENSHOT_IMAGE_VERSION}`;
const DEFAULT_IMAGE_ALT =
  'PolyPDF — measure and mark up PDF drawings on Mac and Windows, no subscription';

// Reuse CRA's Babel installation so this dependency-free script can read the ES module guide
// records directly. Image imports only need a stable placeholder here: crawler images come from
// public/guides/<slug>.png, while webpack resolves the in-page screenshots during the real build.
const babel = require('@babel/core');
const originalJsLoader = require.extensions['.js'];
require.extensions['.js'] = (module_, filename) => {
  if (!filename.startsWith(srcDirectory + path.sep)) {
    return originalJsLoader(module_, filename);
  }
  const source = fs.readFileSync(filename, 'utf8');
  const { code } = babel.transformSync(source, {
    filename,
    presets: [[require.resolve('babel-preset-react-app'), { runtime: 'automatic' }]],
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
    babelrc: false,
    configFile: false,
    compact: false,
    sourceMaps: false
  });
  module_._compile(code, filename);
};

for (const extension of ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp']) {
  require.extensions[extension] = (module_, filename) => {
    module_.exports = `/source-assets/${path.basename(filename)}`;
  };
}

const { guidePosts } = require(path.join(srcDirectory, 'content', 'guides', 'index.js'));
const { blogPosts, blogPostPath } = require(path.join(srcDirectory, 'lib', 'blogPosts.js'));
const { growthMetadata } = require(path.join(srcDirectory, 'lib', 'growthPages.js'));
const { workflowAnswers } = require(path.join(srcDirectory, 'lib', 'workflowAnswers.js'));
const { commercialOffer } = require(path.join(srcDirectory, 'lib', 'commercialOffer.js'));
const { toolsetMetadata } = require(path.join(srcDirectory, 'lib', 'toolsetMetadata.js'));
const toolsetLibrary = require(path.join(srcDirectory, 'lib', 'toolsets.json'));
const handoffChecklist = require(path.join(srcDirectory, 'lib', 'handoffChecklist.json'));

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const pngDimensions = (filename) => {
  const header = fs.readFileSync(filename).subarray(0, 24);
  assert(
    header.length === 24 && header.subarray(0, 8).toString('hex') === '89504e470d0a1a0a',
    `${filename} is not a readable PNG`
  );
  return { width: header.readUInt32BE(16), height: header.readUInt32BE(20) };
};

const absolute = (route) => {
  if (route === '/') return `${ORIGIN}/`;
  if (/\.[a-z0-9]+(?:\?|$)/i.test(route)) return `${ORIGIN}${route}`;
  return `${ORIGIN}${route.replace(/\/+$/, '')}/`;
};
const postImagePath = (entry) => `/guides/${entry.slug}.png?v=${entry.imageCacheToken || SCREENSHOT_IMAGE_VERSION}`;
const publicFileForUrl = (urlPath) => path.join(
  root,
  'public',
  new URL(urlPath, `${ORIGIN}/`).pathname.slice(1)
);
const xmlEscape = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;');

const validatePosts = () => {
  assert(guidePosts.length === 15, `Expected exactly 15 guides, found ${guidePosts.length}`);
  assert(blogPosts.length === 20, `Expected 15 guides plus five product posts, found ${blogPosts.length}`);

  const fields = [
    ['slug', (value) => /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)],
    ['title', (value) => typeof value === 'string' && value.length > 10],
    ['metaTitle', (value) => typeof value === 'string' && value.length <= 60],
    ['metaDescription', (value) => typeof value === 'string' && value.length >= 50 && value.length <= 155]
  ];
  for (const entry of blogPosts) {
    for (const [field, check] of fields) {
      assert(check(entry[field]), `${entry.slug || 'Blog post'} has invalid ${field}`);
    }
  }

  for (const entry of blogPosts) {
    assert(entry.heroImage?.alt, `${entry.slug} is missing hero image alt text`);
    assert(entry.heroImage?.caption, `${entry.slug} is missing a hero image caption`);
    assert(Number.isInteger(entry.heroImage?.width), `${entry.slug} is missing image width`);
    assert(Number.isInteger(entry.heroImage?.height), `${entry.slug} is missing image height`);
    const shareImagePath = publicFileForUrl(postImagePath(entry));
    assert(fs.existsSync(shareImagePath), `${entry.slug} is missing ${shareImagePath}`);
    assert(fs.statSync(shareImagePath).size > 0, `${entry.slug} share image is empty`);
    const dimensions = pngDimensions(shareImagePath);
    assert(
      dimensions.width === entry.heroImage.width && dimensions.height === entry.heroImage.height,
      `${entry.slug} share image is ${dimensions.width}x${dimensions.height}, expected ${entry.heroImage.width}x${entry.heroImage.height}`
    );
  }
};

const metadataForPost = (entry) => ({
  title: entry.metaTitle,
  description: entry.metaDescription,
  robots: 'index, follow',
  type: 'article',
  image: postImagePath(entry),
  imageAlt: entry.heroImage.alt,
  imageWidth: entry.heroImage.width,
  imageHeight: entry.heroImage.height
});

const buildRouteMetadata = () => {
  const existing = JSON.parse(fs.readFileSync(routeMetadataPath, 'utf8'));
  const next = {};

  for (const [route, entry] of Object.entries(existing)) {
    if (route.startsWith('/blog/') || /^\/toolsets(?:\/|$)/.test(route)) continue;
    next[route] = entry;
    if (route === '/blog') {
      for (const post of blogPosts) {
        next[blogPostPath(post.slug)] = metadataForPost(post);
      }
    }
  }

  for (const [route, [title, description]] of Object.entries(growthMetadata)) next[route] = {title, description, robots: 'index, follow', dateModified: '2026-10-16'};
  for (const route of Object.keys(workflowAnswers)) next[route].dateModified = ['/visual-search-pdf-count', '/electrical-takeoff-software'].includes(route) ? '2026-10-17' : '2026-10-16';
  next['/'].title = 'Construction PDF Takeoff & Markup Software | PolyPDF';
  next['/pdf-takeoff-software'].title = 'Construction Takeoff Software for Mac & Windows | PolyPDF';
  next['/pdf-takeoff-software'].description = 'Compare Free and Pro PDF takeoff for Mac and Windows. Try 3 measurements per document, inspect sample exports, and review one-time Pro licensing.';
  next['/construction-pdf-markup'].title = 'PDF Markup Software for Construction | PolyPDF';
  for (const route of ['/', '/pdf-takeoff-software', '/construction-pdf-markup']) next[route].dateModified = '2026-10-16';
  for (const route of ['/product-facts', '/samples', '/tools', '/tools/construction-takeoff-spreadsheet']) next[route].dateModified = '2026-10-17';
  for (const route of ['/', '/buy', '/windows', '/samples', '/product-facts', '/pdf-takeoff-software', '/measure-pdf-on-mac', '/pdf-measuring-tool', '/visual-search-pdf-count', '/tools/construction-takeoff-spreadsheet']) next[route].dateModified = '2026-11-06';
  for (const route of ['/electrical-takeoff-software', '/flooring-takeoff-software']) next[route].dateModified = '2026-11-06';
  for (const route of ['/privacy', '/cookies']) next[route].dateModified = '2026-11-01';
  // The sample drawings on these pages were corrected, and the pages say so.
  for (const route of ['/', '/samples', '/product-facts', '/pdf-takeoff-software', '/measure-pdf-on-mac', '/pdf-measuring-tool', '/electrical-takeoff-software', '/flooring-takeoff-software', '/visual-search-pdf-count', '/compare-pdf-drawings', '/construction-pdf-markup', '/bluebeam-alternative', '/bluebeam-alternative-for-mac']) next[route].dateModified = '2026-12-25';
  // These pages display the published desktop build or its release notes.
  for (const route of ['/', '/windows', '/support', '/versions', '/product-facts', '/teams/guide', '/build-a-plugin']) {
    next[route].dateModified = [next[route].dateModified, siteRelease.releaseDate].filter(Boolean).sort().at(-1);
  }
  const pdfTools = require('../src/toolkit/catalog.json');
  const toolContent = require('../src/toolkit/page-content.json');
  next['/tools'] = {title: '36 Free Online PDF Tools — No Upload | PolyPDF', description: 'Merge, split, convert, fill, number, and prepare PDFs in your browser. 36 free tools with local processing, previews, downloads, and MCP automation.', robots: 'index, follow', dateModified: '2026-10-18'};
  next['/tools/automation'] = {title: 'PDF Tools for AI Agents & MCP | PolyPDF', description: 'Connect 36 local PDF tools to your AI assistant. Download the MCP server with bounded file access, structured inputs, repeat-safe requests, and checksums.', robots: 'index, follow', dateModified: '2026-10-18'};
  for (const t of pdfTools) next['/tools/' + t.id] = {title: toolContent[t.id].title, description: toolContent[t.id].description, robots:'index, follow', dateModified:'2026-11-12', image:'/tools/social/'+t.id+'.png', imageAlt:t.name+' — free browser PDF tool', imageWidth:1200, imageHeight:630};
  Object.assign(next, toolsetMetadata);
  assert(next['/blog'], 'route-metadata.json must define the /blog index before generation');
  for (const post of blogPosts) {
    assert(next[blogPostPath(post.slug)], `Missing generated route for ${post.slug}`);
  }
  // Apply the same preview policy to generated posts/tools and curated routes.
  for (const entry of Object.values(next)) if (!entry.robots.includes('noindex') && !entry.robots.includes('max-image-preview:')) {
    entry.robots += ', max-image-preview:large';
  }
  return next;
};

const STATIC_LASTMOD = Object.freeze({
  '/': '2026-10-15',
  '/blog': '2026-10-15',
  '/bluebeam-alternative-for-mac': '2026-10-15',
  '/buy': '2026-09-03',
  '/build-a-plugin': siteRelease.releaseDate,
  '/privacy': '2026-09-03',
  '/refund': '2026-09-03',
  '/feature-requests': '2026-09-07',
  '/support': siteRelease.releaseDate,
  '/windows': '2026-10-16',
  '/terms': '2026-09-03',
  '/versions': siteRelease.releaseDate,
  '/revision-packages': '2026-09-07',
  '/pdf-takeoff-software': '2026-10-15',
  '/measure-pdf-on-mac': '2026-10-15',
  '/construction-pdf-markup': '2026-09-13',
  '/visual-search-pdf-count': '2026-10-17',
  '/compare-pdf-drawings': '2026-09-03'
});

const sitemapSettings = (route) => {
  if (route === '/') return { changefreq: 'weekly', priority: '1.0' };
  if (route === '/buy' || route === '/windows') return { changefreq: 'weekly', priority: '0.9' };
  if (route === '/blog') return { changefreq: 'weekly', priority: '0.8' };
  if (route.startsWith('/blog/')) return { changefreq: 'monthly', priority: '0.8' };
  if (route.startsWith('/pdf-') || route.startsWith('/measure-') || route.startsWith('/construction-')
      || route.startsWith('/visual-search-') || route.startsWith('/compare-')
      || route.startsWith('/revision-')) {
    return { changefreq: 'monthly', priority: '0.9' };
  }
  return { changefreq: 'monthly', priority: '0.7' };
};

// Dated publisher test records. They are static pages outside the route registry, so they are listed here.
const EVIDENCE_RECORDS = [
  ['/samples/evaluation/public-mac-1.6.27-99/verification.html', '2026-12-25'],
  ['/samples/evaluation/public-mac-1.6.27-99/flooring-verification.html', '2026-12-25'],
  ['/samples/evaluation/public-mac-1.6.27-99/electrical-verification.html', '2026-12-25'],
  ['/samples/evaluation/public-mac-1.6.29-101/metric-verification.html', '2026-12-25']
];
const evidenceRecordUrls = EVIDENCE_RECORDS.map(([file, lastmod]) => [
  '  <url>',
  `    <loc>https://www.polypdf.com${file}</loc>`,
  `    <lastmod>${lastmod}</lastmod>`,
  '    <changefreq>yearly</changefreq>',
  '    <priority>0.5</priority>',
  '  </url>'
].join('\n')).join('\n');

const buildSitemap = (metadata) => {
  const postByRoute = new Map(blogPosts.map((entry) => [blogPostPath(entry.slug), entry]));
  const latestPostDate = blogPosts
    .map((entry) => entry.dateModified || entry.date)
    .sort()
    .at(-1);
  const entries = Object.entries(metadata)
    .filter(([, entry]) => !entry.robots.includes('noindex'))
    .map(([route]) => {
      const post = postByRoute.get(route);
      const lastmod = metadata[route]?.dateModified || post?.dateModified || post?.date
        || (route === '/blog' ? latestPostDate : STATIC_LASTMOD[route])
        || '2026-08-18';
      return { route, lastmod, ...sitemapSettings(route) };
    });

  const urls = entries.map(({ route, lastmod, changefreq, priority }) => {
    const post = postByRoute.get(route);
    const image = post?.heroImage ? [
      '    <image:image>',
      `      <image:loc>${xmlEscape(absolute(postImagePath(post)))}</image:loc>`,
      `      <image:title>${xmlEscape(post.heroImage.alt)}</image:title>`,
      `      <image:caption>${xmlEscape(post.heroImage.caption)}</image:caption>`,
      '    </image:image>'
    ] : [];
    return [
      '  <url>',
      `    <loc>${xmlEscape(absolute(route))}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      ...image,
      '  </url>'
    ].join('\n');
  }).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!-- Generated from src/lib/route-metadata.json and the shared blog registry. -->',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    urls,
    evidenceRecordUrls,
    '</urlset>',
    ''
  ].join('\n');
};

const rssDate = (date) => new Date(`${date}T12:00:00.000Z`).toUTCString();

const buildFeed = () => {
  const items = blogPosts.map((entry) => {
    const route = blogPostPath(entry.slug);
    const imagePath = entry.heroImage ? postImagePath(entry) : DEFAULT_IMAGE;
    const imageFile = publicFileForUrl(imagePath);
    const imageLength = fs.statSync(imageFile).size;
    return [
      '    <item>',
      `      <title>${xmlEscape(entry.title)}</title>`,
      `      <link>${xmlEscape(absolute(route))}</link>`,
      `      <guid isPermaLink="true">${xmlEscape(absolute(route))}</guid>`,
      `      <pubDate>${rssDate(entry.date)}</pubDate>`,
      `      <description>${xmlEscape(entry.excerpt)}</description>`,
      `      <category>${xmlEscape(entry.tag)}</category>`,
      `      <enclosure url="${xmlEscape(absolute(imagePath))}" length="${imageLength}" type="image/png" />`,
      '    </item>'
    ].join('\n');
  }).join('\n');

  const latestDate = blogPosts.map((entry) => entry.dateModified || entry.date).sort().at(-1);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>PolyPDF Guides and Product Notes</title>',
    `    <link>${ORIGIN}/blog/</link>`,
    `    <atom:link href="${ORIGIN}/feed.xml" rel="self" type="application/rss+xml" />`,
    '    <description>Practical guides for measuring, reviewing, securing, and preparing PDF drawings with PolyPDF.</description>',
    '    <language>en-us</language>',
    `    <lastBuildDate>${rssDate(latestDate)}</lastBuildDate>`,
    items,
    '  </channel>',
    '</rss>',
    ''
  ].join('\n');
};

const markdownLink = (label, route) => `- [${label}](${absolute(route)})`;

const buildLlmsText = () => {
  const guideSlugs = new Set(guidePosts.map(({ slug }) => slug));
  const productLines = blogPosts
    .filter(({ slug }) => !guideSlugs.has(slug))
    .map((entry) => `${markdownLink(entry.title, blogPostPath(entry.slug))}: ${entry.excerpt}`);
  const guideLines = guidePosts.map((entry) =>
    `${markdownLink(entry.title, blogPostPath(entry.slug))}: ${entry.excerpt}`
  );

  return [
    '# PolyPDF',
    '',
    '> PolyPDF is a Mac and Windows desktop app for reviewing, measuring, and marking up PDF construction drawings. It is built for solo AEC professionals and sold without a recurring subscription.',
    '',
    'Key facts:',
    '',
    `- Current release: PolyPDF ${siteRelease.version} (build ${siteRelease.build}) for macOS and Windows; /versions reads the live update feeds.`,
    `- Free download: the Free edition includes markup, review, calibration, up to 3 hand-created measurements per document, and Revision Package viewing and navigation. ${commercialOffer.name} removes the measurement cap and unlocks PDF content editing, toolsets, overlay, Symbol Search, installed plugins, and Revision Package creation, changes, and publishing for ${commercialOffer.price} USD once, activates up to 3 computers in any Mac/Windows mix, and includes a ${commercialOffer.moneyBackGuaranteeDays}-day money-back guarantee for direct website purchases; /buy has the current terms.`,
    '- Core PDF opening, rendering, markup, measurement, takeoff, OCR, forms, signatures, and export work is performed locally on the computer.',
    '- The PDF Maps plugin requests map imagery over the internet. Other connections may be needed for optional signature timestamping, license activation and validation, updates and downloads, purchases, account access, error diagnostics and separately opted-in usage statistics, and customer support.',
    '- Measurement and takeoff: page or region calibration, distance, area, perimeter, angle, radius, diameter, count, and dimension tools, plus a worksheet that exports CSV or PDF.',
    '- Symbol Search auto-count (Pro): capture one drawing symbol, review candidate matches, and commit an auditable numbered count series.',
    '- Revision Packages (view and navigation in Free; changes and publication in Pro): import a drawing issue, reconcile sheets, carry reviewed work forward, inspect changes and available quantity or cost impact, review references, and publish a current package with a revision report.',
    '- Local AEC OCR: recover searchable text and current-session structure for schedules, title blocks, drawing labels, dimensions, and spreadsheet-ready tables. Recognition remains best-effort and requires review.',
    '- Tool Chest: built-in Architectural, Landscape, Doors, Windows, Fire Protection, and MUTCD sets, plus BTX, SVG, and DXF import.',
    '- Collaboration Beta: approved Mac and Windows users can exchange live markups, cursors, offline edits, and signed history through a customer-owned host while the PDF remains on the company share.',
    '- Markup and review: callouts, text, highlights, shapes, freehand, interactive stamps, revision clouds, the Markup Table, and drawing-revision comparison.',
    '- Presentation Mode: open a PDF, choose View > Presentation Mode, use arrow keys for pages and Escape to exit.',
    '- New metric dimensions default to millimetres. A saved format is kept when the file matches the Unit system in Settings, which starts on Imperial; metric area and volume remain in square and cubic metres.',
    '- Document tools: form filling and form building, CMS/PKCS#7 digital signatures, visual signatures, OCR, Bates numbering, headers and footers, watermarks, and preflight.',
    '- Pro plugins included with the app: AISC Steel Sections draws steel section profiles as vector geometry, Professional Seal Maker composes a seal graphic, and PDF Maps places a map image for an address or place name. AISC Steel Sections performs no capacity or design checks, and a seal graphic is drafting artwork rather than a cryptographic digital signature: PolyPDF does not check licensure or board compliance.',
    '- Redaction can remove text mapped to supported PDF text-show operators, but it is not fail-closed for every content type: vector or outlined content and some nested images can remain under a black fill. Sanitize Document cleans selected structures but can miss some direct attachments and nested actions. Independently inspect sensitive output and use an approved specialist workflow when complete removal matters.',
    '- Privacy: PDF content and measurement work stay on the computer unless the user exports or shares it, or invokes a connected feature.',
    '',
    '## Product',
    '',
    `${markdownLink('PolyPDF home', '/')}: product overview, current offer, and free Mac and Windows downloads`,
    `${markdownLink('PolyPDF for Windows', '/windows')}: system requirements and Windows download`,
    `${markdownLink('Buy PolyPDF Pro', '/buy')}: one-time license terms, Stripe checkout, and license delivery`,
    `${markdownLink('Version history', '/versions')}: live Mac and Windows release feeds`,
    `${markdownLink('Bluebeam alternative for Mac', '/bluebeam-alternative-for-mac')}: a dated comparison of local PDF takeoff and markup, Bluebeam’s current Mac access routes, licensing, and collaboration limits`,
    '',
    '## Verified examples',
    '',
    'Publisher tests of the public Mac 1.6.27 build 99 app on synthetic drawings, with downloadable saved PDFs and native CSV exports. Windows and Pro workflows were not covered by these records. The drawings were corrected on December 25, 2026, after these tests. The measured dimensions did not change, but the corrected files have not been measured in the app again.',
    '',
    `${markdownLink('Architectural takeoff check', '/samples/evaluation/public-mac-1.6.27-99/verification.html')}: 96 ft and 60 ft independent dimensions and 5,760 sq ft gross footprint on sheet A101, including walls; not net flooring`,
    `${markdownLink('Flooring takeoff check', '/samples/evaluation/public-mac-1.6.27-99/flooring-verification.html')}: F1 5,184 sq ft and F2 576 sq ft on sheet I101, to dimension boundaries with no wall deductions or waste`,
    `${markdownLink('Electrical route check', '/samples/evaluation/public-mac-1.6.27-99/electrical-verification.html')}: 46 ft drawn route on sheet E101, circuit-diagram geometry rather than conduit; device counts not run`,
    `${markdownLink('Metric plan check', '/samples/evaluation/public-mac-1.6.29-101/metric-verification.html')}: public Mac 1.6.29 build 101 on nine fictional plans drawn in metres, one per language market, each with its own building, measured in the app; none was reviewed by a local construction professional or against a national drawing standard`,
    '',
    '## Practical guides',
    '',
    ...guideLines,
    '',
    '## Workflow pages',
    '',
    `${markdownLink('PDF takeoff software', '/pdf-takeoff-software')}: calibrate, measure, organize, and export takeoff records`,
    `${markdownLink('Revision Packages', '/revision-packages')}: reconcile drawing issues, carry reviewed work forward, review impact and references, and publish a current package`,
    `${markdownLink('Measure a PDF on Mac', '/measure-pdf-on-mac')}: calibrated drawing measurement on macOS`,
    `${markdownLink('Construction PDF markup', '/construction-pdf-markup')}: markups and review-list workflow`,
    `${markdownLink('Symbol Search PDF counting', '/visual-search-pdf-count')}: capture, review, and commit repeated-symbol matches`,
    `${markdownLink('Compare PDF drawings', '/compare-pdf-drawings')}: inspect revision differences and create review markups`,
    '',
    ...Object.entries(growthMetadata).map(([route, [title, description]]) => `${markdownLink(title.replace(' | PolyPDF', ''), route)}: ${description}`),
    '',
    '## Toolset library',
    '',
    `${markdownLink('PolyPDF toolset library', '/toolsets')}: ${toolsetLibrary.symbolCount.toLocaleString('en-US')} symbols in ${toolsetLibrary.packCount} free packs for construction trades and engineering disciplines, as importable PolyPDF toolsets and SVG files. Every symbol also has its own page that says what it means, how it is drawn and how it is used, with SVG, DXF, PDF, EPS, EMF, PNG, JPG, WebP and TIFF downloads, listed in https://www.polypdf.com/sitemap-symbols.xml. Free for commercial use, and editing is allowed. Do not sell or republish the symbols as a symbol collection: https://www.polypdf.com/toolsets/#license. Importing a toolset into the app, or placing its symbols, requires Pro. The other formats do not need PolyPDF. The drawings have not been reviewed by a licensed professional or a standards body.`,
    '- To find or fetch a symbol, start with the JSON catalog: https://www.polypdf.com/toolsets/catalog.json. Each pack has a list at /toolsets/{pack}/symbols.json with every symbol\'s meaning, other names and direct files. The file addresses in that list always point to the current drawing.',
    ...toolsetLibrary.packs.map((pack) => `${markdownLink(pack.title, `/toolsets/${pack.slug}`)}: ${pack.count} symbols. ${pack.summary}.`),
    '',
    '## Free browser PDF tools',
    '',
    '- Choose by task: use the 36 free browser tools to prepare PDF files without an account or Pro license. Calibrated drawing measurement and quantity takeoff require the Mac or Windows desktop app; browser tools do not measure drawing quantities.',
    '- Browser tools process files locally without uploading PDFs. They are separate from the native desktop app and hosted connector. No account is required; file/page limits apply.',
    '- Automation: https://www.polypdf.com/tools/automation/ — downloadable local MCP server and a machine-readable tool manifest.',
    ...require('../src/toolkit/catalog.json').map(t => `${markdownLink(t.name, '/tools/' + t.id)}: ${t.answer} Limit: ${t.limitation}`),
    '',
    '## Product notes',
    '',
    ...productLines,
    '',
    '## Support and policies',
    '',
    markdownLink('Support', '/support'),
    markdownLink('Feature requests', '/feature-requests'),
    markdownLink('Terms of use', '/terms'),
    markdownLink('Privacy policy', '/privacy'),
    markdownLink('Refund policy', '/refund'),
    ''
  ].join('\n');
};

const syncIndexShareImageToken = () => {
  const current = fs.readFileSync(indexTemplatePath, 'utf8');
  const next = current.replace(
    /\/og-image\.png\?v=[^"']+/g,
    `/og-image.png?v=${SCREENSHOT_IMAGE_VERSION}`
  );
  assert(next !== current || current.includes(`/og-image.png?v=${SCREENSHOT_IMAGE_VERSION}`),
    'public/index.html is missing the default Open Graph image');
  fs.writeFileSync(indexTemplatePath, next);
};

const writeDiscoveryFiles = () => {
  validatePosts();
  syncIndexShareImageToken();
  const checklistRows = [
    ['Section', 'Check', 'How to test', 'What to record', 'Status', 'Evidence / discrepancy', 'Reviewer / date'],
    ['Instructions', 'Project-specific test worksheet', 'Keep the original file. Use Pass, Fail or Not applicable with a reason. Not tested is not a pass.', 'Source: https://www.polypdf.com/bluebeam-alternative/#handoff-checklist', '', '', ''],
    ...handoffChecklist.checks.map((check, index) => [String(index + 1), check.title, check.test, check.record, 'Not tested', '', ''])
  ];
  const csv = checklistRows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\r\n') + '\r\n';
  fs.writeFileSync(path.join(root, 'public/samples/conversion/bluebeam-migration-checklist.csv'), '\uFEFF' + csv);
  const metadata = buildRouteMetadata();
  fs.writeFileSync(routeMetadataPath, `${JSON.stringify(metadata, null, 2)}\n`);
  fs.writeFileSync(sitemapPath, buildSitemap(metadata));
  fs.writeFileSync(llmsPath, buildLlmsText());
  fs.writeFileSync(feedPath, buildFeed());
  console.log(
    `Generated ${Object.keys(metadata).length} route records, ${guidePosts.length} guides, sitemap.xml, feed.xml and llms.txt.`
  );
};

if (require.main === module) writeDiscoveryFiles();

module.exports = {
  buildLlmsText,
  buildRouteMetadata,
  buildFeed,
  buildSitemap,
  validatePosts,
  syncIndexShareImageToken,
  writeDiscoveryFiles
};
