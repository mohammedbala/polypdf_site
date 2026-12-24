/*
 * Per-route JSON-LD builders for scripts/prerender.js.
 *
 * Only ever require this module from prerender.js — it imports files from src/, which need the
 * Babel/asset require hooks prerender.js installs first.
 *
 * Every route-specific value here is sourced from the same modules the visible pages render from
 * (landingPages.js, blogPosts.js, route-metadata.json), so the structured data cannot drift from
 * the on-page claims. Deliberate omissions:
 * - No aggregateRating / review markup: PolyPDF has no collected ratings, and inventing them is
 *   exactly the kind of overclaim the product review process exists to catch.
 * - The Pro offer mirrors the standard price the visible pages state (commercialOffer.js). It carries
 *   no availabilityEnds or priceValidUntil, and the ended Founder offer never appears here.
 */

'use strict';

const path = require('path');

const srcDirectory = path.resolve(__dirname, '..', 'src');
const req = (relative) => require(path.join(srcDirectory, relative));

const routeMetadata = req('lib/route-metadata.json');
const { landingPages } = req('lib/landingPages.js');
const { growthPages } = req('lib/growthPages.js');
const { blogPosts, blogPostPath } = req('lib/blogPosts.js');
const { DOWNLOADS } = req('lib/platform.js');
const siteRelease = req('lib/siteRelease.json');
const toolsetLibrary = req('lib/toolsets.json');
const { LICENSE: symbolLicense } = require('./toolsets/symbol-pages.cjs');
const { commercialOffer } = req('lib/commercialOffer.js');

const ORIGIN = 'https://www.polypdf.com';
const ORG_ID = `${ORIGIN}/#organization`;
const WEBSITE_ID = `${ORIGIN}/#website`;
const APP_ID = `${ORIGIN}/#software`;
const SOCIAL_IMAGE = `${ORIGIN}/og-image.png?v=${siteRelease.screenshotCacheToken}`;

const absolute = (route) => {
  if (route === '/') return `${ORIGIN}/`;
  if (/\.[a-z0-9]+(?:\?|$)/i.test(route)) return `${ORIGIN}${route}`;
  return `${ORIGIN}${route.replace(/\/+$/, '')}/`;
};

const organization = () => ({
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'PolyPDF',
  legalName: 'Euclidean Software LLC',
  url: `${ORIGIN}/`,
  logo: { '@type': 'ImageObject', url: `${ORIGIN}/logo512.png` },
  email: 'support@polypdf.com',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'support@polypdf.com'
  }
});

const website = () => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${ORIGIN}/`,
  name: 'PolyPDF',
  publisher: { '@id': ORG_ID }
});

// Feature phrasing mirrors the product's own claims — reviewed for accuracy, never expanded here.
const FEATURE_LIST = [
  'PDF markup and annotation: callouts, revision clouds, highlights, shapes, interactive stamps built on a blank canvas with optional toolset saving',
  'Highlight blending and filled highlight shapes, separate arc radius and sweep controls, movable area cutouts, and improved estimate scrolling',
  'Presentation Mode for focused PDF viewing and page navigation',
  'Measurement calibration with distance, area, perimeter, angle, radius, diameter, count, and dimension tools',
  'Takeoff worksheets with CSV and PDF export',
  'Symbol Search (formerly Visual Search): capture one drawing symbol and auto-count matching instances',
  'Portable Revision Packages for issue import, sheet reconciliation, reviewed carryover, change and impact review, references, and publication',
  'Compare documents with revision clouds on detected differences',
  'Form filling and a drag-and-drop form builder',
  'Digital signatures (CMS/PKCS#7) and visual signatures',
  'Local AEC OCR for searchable text, structured schedules, title blocks, drawing labels, dimensions, and spreadsheet-ready tables',
  'Bates numbering, headers and footers, and watermarks',
  'Redaction for supported searchable text, with documented limits for vector, outlined, image, and nested content',
  'Automatic sheet hyperlinking for NCS sheet numbers',
  'Save markups as SVG, PNG, JPEG, or DXF',
  'Tool Chest libraries with built-in Architectural, Landscape, Doors, Windows, Fire Protection, and MUTCD sets plus BTX, SVG, and DXF import',
  'Declarative plugin platform with permission checks and host-owned generators'
];

const softwareApplication = (description) => ({
  '@type': 'SoftwareApplication',
  '@id': APP_ID,
  name: 'PolyPDF',
  description,
  url: `${ORIGIN}/`,
  softwareVersion: siteRelease.version,
  applicationCategory: 'BusinessApplication',
  operatingSystem: `${DOWNLOADS.mac.requirements.replace(/ · /g, ', ')}; ${DOWNLOADS.windows.requirements.replace(/ · /g, ', ')}`,
  downloadUrl: [`${ORIGIN}${DOWNLOADS.mac.url}`, `${ORIGIN}${DOWNLOADS.windows.url}`],
  featureList: FEATURE_LIST,
  publisher: { '@id': ORG_ID },
  // /buy and /api/commercial-offer stay the live sources of truth for checkout.
  offers: [{
    '@type': 'Offer',
    name: 'PolyPDF Free',
    price: '0',
    priceCurrency: 'USD',
    url: `${ORIGIN}/`,
    availability: 'https://schema.org/InStock',
    description:
      'Free download for Mac and Windows with markup, review, calibration, up to 3 hand-created measurements per document, and Revision Package viewing. Symbol Search, plugins, and Revision Package changes or publishing require PolyPDF Pro.'
  }, {
    '@type': 'Offer',
    name: commercialOffer.name,
    price: commercialOffer.price.replace('$', ''),
    priceCurrency: 'USD',
    url: `${ORIGIN}/buy/`,
    availability: 'https://schema.org/InStock',
    description:
      'One payment for PolyPDF 1.x on up to 3 Mac or Windows computers in any mix, with no subscription. Removes the limit of 3 hand-created measurements per document and adds Pro workflows including Symbol Search. Future major versions may be optional paid upgrades.'
  }]
});

const breadcrumbLabel = (route) => (route === '/' ? 'Home' : routeMetadata[route].title.split(' | ')[0]);

const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([route, name], index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: name || breadcrumbLabel(route),
    item: absolute(route)
  }))
});

const webPage = (route) => ({
  '@type': 'WebPage',
  '@id': `${absolute(route)}#webpage`,
  url: absolute(route),
  name: routeMetadata[route].title,
  description: routeMetadata[route].description,
  isPartOf: { '@id': WEBSITE_ID },
  publisher: { '@id': ORG_ID },
  inLanguage: 'en-US'
});

const blogPosting = (entry) => {
  const route = blogPostPath(entry.slug);
  const metadata = routeMetadata[route];
  const imageURL = metadata?.image ? absolute(metadata.image) : SOCIAL_IMAGE;
  const keywords = Array.isArray(entry.keywords) ? entry.keywords : [];
  return {
    '@type': 'BlogPosting',
    headline: entry.title,
    description: entry.metaDescription,
    datePublished: entry.date,
    dateModified: entry.dateModified || entry.date,
    author: organization(),
    publisher: organization(),
    image: {
      '@type': 'ImageObject',
      url: imageURL,
      width: metadata?.imageWidth || 1200,
      height: metadata?.imageHeight || 630,
      caption: entry.heroImage?.caption || metadata?.imageAlt || entry.title
    },
    articleSection: entry.tag,
    keywords: keywords.join(', '),
    about: keywords.slice(0, 5).map((name) => ({ '@type': 'Thing', name })),
    isAccessibleForFree: true,
    inLanguage: 'en-US',
    url: absolute(route),
    mainEntityOfPage: absolute(route)
  };
};

const blogListing = () => ({
  '@type': 'Blog',
  url: absolute('/blog'),
  name: routeMetadata['/blog'].title,
  description: routeMetadata['/blog'].description,
  publisher: organization(),
  blogPost: blogPosts.map((entry) => ({
    '@type': 'BlogPosting',
    headline: entry.title,
    datePublished: entry.date,
    dateModified: entry.dateModified || entry.date,
    image: routeMetadata[blogPostPath(entry.slug)]?.image
      ? absolute(routeMetadata[blogPostPath(entry.slug)].image)
      : SOCIAL_IMAGE,
    url: absolute(blogPostPath(entry.slug))
  }))
});

const wrap = (blocks) => blocks.map((block) => ({ '@context': 'https://schema.org', ...block }));

const buildStructuredData = (route) => {
  const metadata = routeMetadata[route];
  if (!metadata || metadata.robots.includes('noindex')) return [];

  const pdfTools = req('toolkit/catalog.json');
  const tool = pdfTools.find(t => route === '/tools/' + t.id);
  if (tool) return wrap([breadcrumbs([['/'], ['/tools', 'PDF tools'], [route, tool.name]]), {...webPage(route), mainEntity:{'@id':absolute(route)+'#tool'}}, {
    '@type':'WebApplication', '@id':absolute(route)+'#tool', name:tool.name, url:absolute(route), description:tool.answer,
    applicationCategory:'UtilitiesApplication', operatingSystem:'Modern web browser', browserRequirements:'JavaScript required; File API, Canvas, Web Workers',
    inLanguage:'en', image:absolute('/tools/social/'+tool.id+'.png'), potentialAction:{'@type':'UseAction',target:absolute(route)}, isAccessibleForFree:true, offers:{'@type':'Offer',price:'0',priceCurrency:'USD'}, publisher:{'@id':ORG_ID}, featureList:[tool.summary,tool.limitation]
  }]);
  if (route === '/tools') return wrap([breadcrumbs([['/'], [route,'PDF tools']]),{...webPage(route),'@type':'CollectionPage'}, {'@type':'ItemList',name:'36 free browser PDF tools',numberOfItems:pdfTools.length,itemListElement:pdfTools.map((t,i)=>({'@type':'ListItem',position:i+1,name:t.name,url:absolute('/tools/'+t.id)}))}]);
  if (route === '/') {
    return wrap([
      organization(),
      website(),
      softwareApplication(metadata.description)
    ]);
  }

  if (route === '/buy' || route === '/windows') {
    return wrap([breadcrumbs([['/'], [route]]), organization(), softwareApplication(metadata.description)]);
  }

  if (route === '/product-facts') {
    return wrap([
      breadcrumbs([['/'], [route]]), organization(), softwareApplication(routeMetadata['/'].description),
      { ...webPage(route), mainEntity: { '@id': APP_ID }, about: { '@id': APP_ID }, dateModified: metadata.dateModified }
    ]);
  }

  if (route === '/toolsets') {
    return wrap([
      breadcrumbs([['/'], [route, 'Toolset library']]),
      { ...webPage(route), '@type': 'CollectionPage', dateModified: metadata.dateModified },
      {
        '@type': 'ItemList', name: 'PolyPDF toolset library', numberOfItems: toolsetLibrary.packs.length,
        itemListElement: toolsetLibrary.packs.map((pack, index) => ({
          '@type': 'ListItem', position: index + 1, name: pack.title, url: absolute(`/toolsets/${pack.slug}`)
        }))
      },
      {
        '@type': 'Dataset', '@id': `${ORIGIN}/toolsets/#dataset`, name: 'PolyPDF construction and engineering symbol library', url: absolute(route),
        description: `${toolsetLibrary.symbolCount.toLocaleString('en-US')} construction and engineering drawing symbols in ${toolsetLibrary.packCount} packs. Each entry has a meaning, a description of the drawing, other names, similar symbols and direct SVG, DXF, PDF and PNG files.`,
        version: toolsetLibrary.version, dateModified: toolsetLibrary.releaseDate, isAccessibleForFree: true, license: symbolLicense.url,
        creator: { '@id': ORG_ID }, publisher: { '@id': ORG_ID },
        distribution: [
          { '@type': 'DataDownload', name: 'Library catalog', encodingFormat: 'application/json', contentUrl: `${ORIGIN}/toolsets/catalog.json` },
          { '@type': 'DataDownload', name: 'Every pack', encodingFormat: 'application/zip', contentUrl: ORIGIN + toolsetLibrary.complete.file, contentSize: `${toolsetLibrary.complete.bytes} B` }
        ]
      }
    ]);
  }
  const toolsetPack = toolsetLibrary.packs.find((pack) => route === `/toolsets/${pack.slug}`);
  if (toolsetPack) {
    return wrap([
      breadcrumbs([['/'], ['/toolsets', 'Toolset library'], [route, toolsetPack.title]]),
      { ...webPage(route), dateModified: metadata.dateModified }
    ]);
  }

  if (route === '/blog') {
    return wrap([breadcrumbs([['/'], ['/blog']]), blogListing()]);
  }

  const post = blogPosts.find((entry) => blogPostPath(entry.slug) === route);
  if (post) {
    return wrap([breadcrumbs([['/'], ['/blog'], [route, post.title]]), blogPosting(post)]);
  }

  const isWorkflowPage = [...Object.values(landingPages), ...Object.values(growthPages)].some((page) => page.path === route)
    || route === '/bluebeam-alternative-for-mac';
  if (isWorkflowPage) {
    return wrap([
      breadcrumbs([['/'], [route]]),
      { ...webPage(route), about: { '@id': APP_ID } }
    ]);
  }

  return wrap([breadcrumbs([['/'], [route]]), webPage(route)]);
};

module.exports = { buildStructuredData, ORIGIN };
