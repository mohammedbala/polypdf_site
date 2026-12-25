#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const c = require('./content.cjs');
const regionalGuides = require('../localization/regional-guides.cjs');
const guideDiscovery = require('../localization/guide-discovery.cjs');
regionalGuides.validateCatalogs();
const { assetPath, localizeWalkthroughMedia, localizeRegionalCopy, resolveAsset, verifyMediaFiles } = require('../localization/media.cjs');
const walkthroughMedia = require('../../src/localization/walkthrough-media.json');
const {localizedPage,pageTranslator,localizePageElements,localizePageLinks,localizeArticleImages} = require('../localization/pages.cjs');
// Pilot runs enforce complete media coverage before they can produce publishable pages.
// Existing released locales remain on their existing assets until their pack is verified.
const localizedMediaLocales = new Set([
  ...Object.entries(walkthroughMedia.locales).filter(([, pack]) => pack.status === 'complete').map(([id]) => id),
  ...(process.env.POLYPDF_LOCALIZED_MEDIA_LOCALES || '').split(',').filter(Boolean)
]);
const build = path.resolve(c.root,process.env.BUILD_PATH || 'build');
const collect = process.argv.includes('--extract');
const verifiedMediaLocales = new Set([...localizedMediaLocales,
  ...Object.entries(walkthroughMedia.locales).filter(([,pack])=>Object.values(pack.pages || {}).some(page=>page.status==='complete')).map(([id])=>id)]);
if (!collect && verifiedMediaLocales.size) {
  verifyMediaFiles(walkthroughMedia, require('../../src/localization/product-locales.json').locales, value => {
    const pathname = assetPath(value);
    if (!pathname) throw new Error(`Expected a local media file: ${value}`);
    const target = path.resolve(build, '.' + decodeURIComponent(pathname));
    if (!target.startsWith(build + path.sep)) throw new Error(`Media path escapes build: ${value}`);
    return fs.readFileSync(target);
  }, [...verifiedMediaLocales]);
}
const trackingScript = collect ? '/static/js/localized-tracking.extract.js' : JSON.parse(fs.readFileSync(path.join(build, 'localized-tracking-manifest.json'), 'utf8')).src;
const out = path.join(c.root,'.tmp/international');
fs.mkdirSync(out,{recursive:true});
const manifest = [];
const editorialTitles = require('../../src/content/translations/editorial-titles.json');
for (const locale of c.locales) if (!collect && c.routes.some((route)=>!editorialTitles[locale.id][route])) throw new Error('Editorial title coverage: '+locale.id);
const allLocales = collect ? [c.locales[0]] : c.locales;
const json = (value) => JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
for (const locale of allLocales) {
  const catalog = collect ? null : JSON.parse(fs.readFileSync(path.join(c.root,'src/content/translations',`${locale.id}.json`),'utf8'));
  const baseTranslate = c.translateFactory(catalog,collect);
  const t = baseTranslate;
  const entries = [];
  for (const route of c.routes) {
    const guide = collect ? null : regionalGuides.find(locale.id,route);
    const page = collect ? null : localizedPage(walkthroughMedia,locale,route);
    const useRegionalMedia = !collect && (localizedMediaLocales.has(locale.id) || Boolean(page));
    const t = pageTranslator(baseTranslate,page);
    const {dom,assets,schema,meta} = c.sourcePage(build,route);
    const d = dom.window.document;
    // Regional walkthroughs supply different drawings and their own checked downloads.
    // Only the note about corrected drawings still applies there.
    const guideFiles = (page || guide) && d.querySelector('[data-guide-files]');
    if (guideFiles) {
      const note = page && guideFiles.querySelector('[data-drawing-correction]');
      if (note) guideFiles.replaceWith(note); else guideFiles.remove();
    }
    localizePageElements(d,locale,page);
    if (useRegionalMedia) localizeRegionalCopy(d, locale, walkthroughMedia, page);
    c.translateDOM(d.body,t);
    d.querySelector('[data-language-slot]').outerHTML = c.languageNavigation(route,locale,t);
    c.localizeLinks(d,locale,t);
    if (useRegionalMedia) localizeWalkthroughMedia(d, locale, walkthroughMedia, page);
    else c.localizeMetricPlan(d,locale,t);
    localizePageLinks(d,locale,page,value=>fs.readFileSync(path.join(build,value)));
    if(guide || page)regionalGuides.localizeEvaluation(d,locale.id);
    if (route === '/blog') guideDiscovery.localizeBlogIndex(d, locale, build);
    const guideCapture = guide ? regionalGuides.render(d,guide,build) : null;
    const canonical = c.ORIGIN+c.localizedPath(locale.id,route);
    const translatedMeta = {...meta,title:t(meta.title),description:t(meta.description),imageAlt:t(meta.imageAlt || 'PolyPDF — PDF drawing measurement and markup on Mac and Windows')};
    translatedMeta.title = guide ? guide.title+' | PolyPDF' : editorialTitles[locale.id]?.[route] || translatedMeta.title;
    if(guide){translatedMeta.description=guide.description;translatedMeta.imageAlt=guide.caption;}
    // The title tag may add a "| suffix"; the visible H1 and the article headline are the text before it.
    const visibleTitle = translatedMeta.title.split('|')[0].trim();
    d.querySelector('h1').textContent = visibleTitle;
    const sourceImage = meta.image || `/og-image.png?v=${require('../../src/lib/siteRelease.json').screenshotCacheToken}`;
    const image = new URL(guideCapture ? guideCapture.path : useRegionalMedia ? resolveAsset(sourceImage, locale, walkthroughMedia) : sourceImage,c.ORIGIN).href;
    const regionalImage = useRegionalMedia ? walkthroughMedia.locales[locale.id].assets[assetPath(sourceImage)] : null;
    const imageWidth = guideCapture?.width || regionalImage?.width || meta.imageWidth || 1200;
    const imageHeight = guideCapture?.height || regionalImage?.height || meta.imageHeight || 630;
    const blocks = c.mapSchema(schema,t,locale);
    // The product is one shared entity (@id .../#software): it keeps the same url on every localized home.
    if (route === '/') blocks.forEach((block,i)=>{ if (block['@type'] === 'SoftwareApplication' && schema[i]?.url) block.url = schema[i].url; });
    if (useRegionalMedia) localizeArticleImages(blocks,locale,walkthroughMedia);
    for (const block of blocks) {
      if (block['@type'] === 'BlogPosting') {
        if(guide){block.description=guide.description;block.image=c.ORIGIN+guideCapture.path;block.dateModified='2026-12-21';}
        block.inLanguage = locale.language;
        block.headline = visibleTitle;
        block.translationOfWork = {'@type':'BlogPosting',url:c.ORIGIN+c.routePath(route),inLanguage:'en'};
      }
      if (['WebPage','Blog'].includes(block['@type'])) { block.inLanguage = locale.language; block.name = translatedMeta.title; }
    }
    if (route === '/blog') guideDiscovery.localizeBlogSchema(blocks, locale, build);
    for (const block of blocks) if (block['@type'] === 'BreadcrumbList') {
      const current = block.itemListElement.at(-1);
      if (current?.item === canonical) current.name = visibleTitle;
    }
    if (route === '/') blocks.push({'@context':'https://schema.org','@type':'WebPage',url:canonical,name:translatedMeta.title,description:translatedMeta.description,inLanguage:locale.language,isPartOf:{'@id':c.ORIGIN+'/#website'}});
    const consentUI = `<section data-local-consent class="localized-consent"><aside data-consent-banner hidden class="cookie-banner"><div class="container cookie-banner-inner"><p>${c.esc(t('Google cookies measure visits and ad results, only with your permission.'))} <a href="/cookies/" hreflang="en">${c.esc(t('Details'))}</a></p><div class="cookie-banner-actions"><button data-consent-action="reject">${c.esc(t('Reject optional cookies'))}</button><button data-consent-action="accept">${c.esc(t('Accept optional cookies'))}</button><button data-consent-action="settings">${c.esc(t('Cookie settings'))}</button></div></div></aside><button class="localized-cookie-settings" data-consent-action="settings">${c.esc(t('Cookie settings'))}</button><dialog class="privacy-dialog" aria-labelledby="local-cookie-title"><h2 id="local-cookie-title">${c.esc(t('Cookie settings'))}</h2><p>${c.esc(t('Choose how this browser shares information. You can change your choice here at any time.'))}</p><p data-privacy-signal hidden>${c.esc(t('Your browser privacy signal keeps optional tracking off.'))}</p><label class="privacy-option"><input type="checkbox" name="analytics"><span>${c.esc(t('Analytics'))} — ${c.esc(t('Google cookies measure visits and ad results, only with your permission.'))}</span></label><label class="privacy-option"><input type="checkbox" name="marketing"><span>${c.esc(t('Advertising measurement'))}</span></label><p><a href="/cookies/" hreflang="en">${c.esc(t('Cookie details and durations'))}</a> · <a href="/privacy/" hreflang="en">${c.esc(t('Privacy policy and your rights'))}</a></p><div class="privacy-actions"><button data-consent-action="reject">${c.esc(t('Reject optional cookies'))}</button><button data-consent-action="accept">${c.esc(t('Accept optional cookies'))}</button><button data-consent-action="save">${c.esc(t('Save choices'))}</button><button data-consent-action="close">${c.esc(t('Close without saving'))}</button></div><p>${c.esc(t('Changing a previously allowed category to off reloads this page to stop already loaded tracking. If browser storage is blocked, your choice lasts for this page only.'))}</p></dialog></section>`;
    const html = `<!doctype html><html lang="${locale.language}" dir="${locale.dir || 'ltr'}" class="localized-page"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${c.esc(translatedMeta.title)}</title><meta name="description" content="${c.esc(translatedMeta.description)}"><meta name="robots" content="index, follow, max-image-preview:large"><link rel="canonical" href="${canonical}">${c.alternatives(route).map((a)=>`<link rel="alternate" hreflang="${a.language}" href="${a.href}">`).join('')}<link rel="alternate" type="application/rss+xml" href="/${locale.id}/feed.xml" title="PolyPDF — ${locale.label}"><meta property="og:type" content="${meta.type || 'website'}"><meta property="og:url" content="${canonical}"><meta property="og:title" content="${c.esc(translatedMeta.title)}"><meta property="og:description" content="${c.esc(translatedMeta.description)}"><meta property="og:locale" content="${locale.og}"><meta property="og:image" content="${image}"><meta property="og:image:alt" content="${c.esc(translatedMeta.imageAlt)}"><meta property="og:image:width" content="${imageWidth}"><meta property="og:image:height" content="${imageHeight}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${c.esc(translatedMeta.title)}"><meta name="twitter:description" content="${c.esc(translatedMeta.description)}"><meta name="twitter:image" content="${image}"><meta name="twitter:image:alt" content="${c.esc(translatedMeta.imageAlt)}"><link rel="icon" href="/favicon.ico">${assets}${guide ? '<link rel="stylesheet" href="/regional-guides.css">' : ''}${blocks.map((b)=>`<script type="application/ld+json">${json(b)}</script>`).join('')}</head><body>${d.body.innerHTML}${consentUI}<script defer src="${trackingScript}"></script></body></html>`;
    const entry = {route:c.localizedPath(locale.id,route),source:route,language:locale.language,title:translatedMeta.title,description:translatedMeta.description,type:meta.type || 'website',image,published:blocks.find((b)=>b['@type']==='BlogPosting')?.datePublished};
    entries.push(entry); manifest.push(entry);
    t.verify();
    if (!collect) {
      const target = c.fileFor(build,c.localizedPath(locale.id,route));
      fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,html);
    }
    dom.window.close();
  }
  if (!collect) {
    const directory = path.join(build,locale.id);
    fs.writeFileSync(path.join(directory,'llms.txt'),c.marketingLlms(locale,entries,t));
    fs.writeFileSync(path.join(directory,'feed.xml'),`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>PolyPDF — ${locale.label}</title><link>${c.ORIGIN}/${locale.id}/blog/</link><description>${c.esc(t(c.metadata['/blog'].description))}</description><language>${locale.language}</language>${entries.filter((e)=>e.type==='article').map((e)=>`<item><title>${c.esc(e.title)}</title><link>${c.ORIGIN+e.route}</link><guid isPermaLink="true">${c.ORIGIN+e.route}</guid><pubDate>${new Date(`${e.published}T12:00:00.000Z`).toUTCString()}</pubDate><description>${c.esc(e.description)}</description></item>`).join('')}</channel></rss>`);
  }
  console.log(`${collect ? 'Collected' : 'Localized'} ${c.routes.length} pages: ${locale.id}`);
}
const strings = [...c.sourceStrings].sort();
const sourceHash = crypto.createHash('sha256').update(JSON.stringify(strings)).digest('hex');
fs.writeFileSync(path.join(out,'source-strings.json'),JSON.stringify({sourceHash,strings},null,2)+'\n');
if (!collect) {
  // English HTML needs reciprocal alternatives before any JavaScript executes.
  for (const route of c.routes) {
    const file = c.fileFor(build,route);
    let html = fs.readFileSync(file,'utf8').replace(/<link\b[^>]*\bhreflang=[^>]*>/g,'');
    html = html.replace('</head>',c.alternatives(route).map((a)=>`<link rel="alternate" hreflang="${a.language}" href="${a.href}">`).join('')+'</head>');
    fs.writeFileSync(file,html);
  }
  let sitemap = fs.readFileSync(path.join(build,'sitemap.xml'),'utf8');
  if (!sitemap.includes('xmlns:xhtml=')) sitemap=sitemap.replace('<urlset ','<urlset xmlns:xhtml="http://www.w3.org/1999/xhtml" ');
  sitemap=sitemap.replace(/<url>[\s\S]*?<\/url>/g,(entry)=> {
    const loc=entry.match(/<loc>(.*?)<\/loc>/)?.[1];
    if (!loc) return entry;
    if (manifest.some((e)=>c.ORIGIN+e.route===loc)) return '';
    entry=entry.replace(/<xhtml:link\b[^>]*\/>/g,'');
    const route = new URL(loc).pathname.replace(/\/+$/,'') || '/';
    if (!c.routes.includes(route)) return entry;
    return entry.replace('</url>',c.alternatives(route).map((a)=>`<xhtml:link rel="alternate" hreflang="${a.language}" href="${a.href}"/>`).join('')+'</url>');
  });
  // No date is written here: page-dates.cjs dates localized URLs from its ledger once every localized page exists.
  sitemap=sitemap.replace('</urlset>',manifest.map((e)=>`<url><loc>${c.ORIGIN+e.route}</loc>${c.alternatives(e.source).map((a)=>`<xhtml:link rel="alternate" hreflang="${a.language}" href="${a.href}"/>`).join('')}</url>`).join('\n')+'\n</urlset>');
  fs.writeFileSync(path.join(build,'sitemap.xml'),sitemap);
  const llmsFile=path.join(build,'llms.txt');
  fs.writeFileSync(llmsFile,fs.readFileSync(llmsFile,'utf8').split('\n## Languages\n')[0]+'\n## Languages\n\n'+c.locales.map((l)=>`- [${l.label}](${c.ORIGIN}/${l.id}/llms.txt): ${c.ORIGIN}/${l.id}/`).join('\n')+'\n');
  fs.writeFileSync(path.join(build,'international-manifest.json'),JSON.stringify({sourceHash,locales:c.locales,routes:manifest},null,2)+'\n');
  console.log(`International publishing: ${manifest.length} pages; ${strings.length} unique source strings.`);
} else console.log(`Extracted ${strings.length} strings (${strings.join('').length} characters).`);
