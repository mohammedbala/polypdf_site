import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import {
  articleRoutes,
  canonicalFooterRoutes,
  discoveryRoutes,
  downloadRoutes,
  escapeWorkflowCommand,
  expectedOffer,
  guideImageRoutes,
  htmlRoutes,
  notFoundSmokeRoute,
  releaseFeedRoutes,
  routeMetadata,
  runPostDeploySmoke,
  siteRelease,
  shareImageRoutes
} from '../scripts/post-deploy-smoke.mjs';
import {
  reconcileNginxConfig,
  REQUIRED_CSP_SOURCES
} from '../scripts/reconcile-nginx-config.mjs';

const testCsp = Object.entries(REQUIRED_CSP_SOURCES)
  .map(([directive, sources]) => `${directive} 'self' ${sources.join(' ')}`)
  .join('; ');

async function withFakeSite({
  brokenRoute = null,
  htmlFallbackRoute = null,
  releaseVersion = siteRelease.version,
  releaseBuild = siteRelease.build
} = {}, run) {
  const server = createServer((request, response) => {
    const requestURL = new URL(request.url, 'http://127.0.0.1');
    const path = requestURL.pathname;
    const routePath = path === '/' ? '/' : path.replace(/\/+$/, '');
    if (routePath === brokenRoute) {
      response.writeHead(500, { 'Content-Type': 'text/plain' });
      response.end('broken');
      return;
    }
    if (path.startsWith('/images/workflows/') || path.startsWith('/samples/conversion/')) {
      if (path === htmlFallbackRoute) {
        response.writeHead(200, { 'Content-Type': 'text/html' });
        response.end('<!doctype html><div id="root"></div>');
        return;
      }
      const extension = path.split('.').at(-1);
      const mime = { json: 'application/json', gif: 'image/gif', webp: 'image/webp', webm: 'video/webm', mp4: 'video/mp4', pdf: 'application/pdf' }[extension];
      response.writeHead(200, { 'Content-Type': mime });
      response.end(fs.readFileSync(new URL(`../public${path}`, import.meta.url)));
      return;
    }
    if (path === notFoundSmokeRoute) {
      response.writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': testCsp
      });
      response.end(
        '<!doctype html><title>Page Not Found | PolyPDF</title>'
        + '<meta name="robots" content="noindex, nofollow" />'
        + '<div id="root"><main><h1>This page is not part of the current PolyPDF site.</h1></main></div>'
      );
      return;
    }
    // Reproduces nginx's `try_files $uri $uri/ /index.html`: a 200 carrying the app shell.
    if (path === htmlFallbackRoute) {
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': testCsp
      });
      response.end('<!doctype html><title>PolyPDF</title><div id="root"><h1>PolyPDF</h1></div>');
      return;
    }
    if (htmlRoutes.includes(routePath)) {
      const metadata = routeMetadata[routePath];
      const title = metadata.title.replaceAll('&', '&amp;');
      const description = metadata.description.replaceAll('&', '&amp;');
      const canonicalURL = `http://${request.headers.host}${routePath === '/' ? '/' : `${routePath}/`}`;
      const imageURL = new URL(
        metadata.image || `/og-image.png?v=${siteRelease.screenshotCacheToken}`,
        'https://www.polypdf.com/'
      ).href;
      const imageAlt = (metadata.imageAlt
        || 'PolyPDF — measure and mark up PDF drawings on Mac and Windows, no subscription')
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;');
      response.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': testCsp
      });
      response.end(
        `<!doctype html><title>${title}</title>`
        + `<meta name="description" content="${description}" />`
        + `<meta name="robots" content="${metadata.robots}" />`
        + `<meta property="og:type" content="${metadata.type || 'website'}" />`
        + `<meta property="og:url" content="${canonicalURL}" />`
        + `<meta property="og:title" content="${title}" />`
        + `<meta property="og:description" content="${description}" />`
        + `<meta property="og:image" content="${imageURL}" />`
        + `<meta property="og:image:alt" content="${imageAlt}" />`
        + `<meta name="twitter:url" content="${canonicalURL}" />`
        + `<meta name="twitter:title" content="${title}" />`
        + `<meta name="twitter:description" content="${description}" />`
        + `<meta name="twitter:image" content="${imageURL}" />`
        + `<meta name="twitter:image:alt" content="${imageAlt}" />`
        + '<link rel="alternate" type="application/rss+xml" title="PolyPDF Guides and Product Notes" href="https://www.polypdf.com/feed.xml" />'
        + `<link rel="canonical" href="${canonicalURL}" />`
        + '<button>Cookie settings / Do not sell or share</button>'
        + '<script type="application/ld+json">{"@context":"https://schema.org","@type":"WebPage"}</script>'
        + `<div id="root"><h1>${title}</h1><p>Prerendered body content for ${routePath}</p>`
        + (routePath === '/'
          ? `<section data-workflow-capture-manifest="/images/workflows/manifest.json"><p>Actual PolyPDF interface</p>`
            + ['takeoff', 'compare', 'review'].map((id) => `<img src="/images/workflows/${id}.webp"><a href="/images/workflows/${id}.gif">GIF</a><a href="/images/workflows/${id}.mp4">Video</a>`).join('')
            + '<a href="/samples/conversion/northline-studio-rev-a.pdf">Sample A</a><a href="/samples/conversion/northline-studio-rev-b.pdf">Sample B</a></section>'
            + `<p>PolyPDF ${siteRelease.version} (build ${siteRelease.build})</p><p>Revision Packages</p>`
          : '')
        + '<footer data-site-footer="true">'
        + canonicalFooterRoutes.map((route) => `<a href="${route}">${route}</a>`).join('')
        + '</footer></div>'
      );
      return;
    }
    const shareImageRoute = shareImageRoutes.find(
      (route) => new URL(route, 'https://www.polypdf.com/').pathname === path
    );
    if (shareImageRoute) {
      const bytes = fs.readFileSync(new URL(`../public${path}`, import.meta.url));
      response.writeHead(200, {
        'Content-Type': 'image/png',
        'Content-Length': String(bytes.length),
        'Cache-Control': 'public, max-age=0, must-revalidate'
      });
      response.end(bytes);
      return;
    }
    if (path === '/robots.txt') {
      response.writeHead(200, { 'Content-Type': 'text/plain' });
      response.end('User-agent: OAI-SearchBot\nAllow: /\nSitemap: https://www.polypdf.com/sitemap.xml\n');
      return;
    }
    if (path === '/sitemap.xml') {
      response.writeHead(200, { 'Content-Type': 'application/xml' });
      response.end(
        '<urlset xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
        + articleRoutes.map((route) => `<url><loc>https://www.polypdf.com${route}/</loc></url>`).join('')
        + guideImageRoutes.map((route) => `<image:image><image:loc>https://www.polypdf.com${route}</image:loc></image:image>`).join('')
        + '</urlset>'
      );
      return;
    }
    if (path === '/llms.txt') {
      response.writeHead(200, { 'Content-Type': 'text/plain' });
      response.end(articleRoutes.map((route) => `(https://www.polypdf.com${route}/)`).join('\n'));
      return;
    }
    if (path === '/feed.xml') {
      response.writeHead(200, { 'Content-Type': 'application/rss+xml' });
      response.end(`<rss><channel>${articleRoutes.map((route) => `<item><link>https://www.polypdf.com${route}/</link></item>`).join('')}</channel></rss>`);
      return;
    }
    if (path === '/api/healthz') {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end('{"ok":true}');
      return;
    }
    if (path === '/api/commercial-offer') {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({
        id: expectedOffer.id,
        kind: "standard", available: true,
        termsVersion: expectedOffer.termsVersion,
        checkoutLineItemName: expectedOffer.checkoutLineItemName,
        price: expectedOffer.price,
        license: {
          majorVersions: '1.x',
          updates: 'all_1.x',
          activationLimit: expectedOffer.activationLimit,
          platforms: ['macOS', 'Windows']
        },
        founder: {
          available: false,
          maximumFulfilledLicenses: 100,
          endsAt: null
        }
      }));
      return;
    }
    if (path === '/asset-manifest.json') {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end('{"files":{"main.js":"/static/js/main.test.js"}}');
      return;
    }
    if (path === '/static/js/main.test.js') {
      response.writeHead(200, { 'Content-Type': 'text/javascript' });
      response.end([
        "PolyPDF Pro Founder's License",
        'Every PolyPDF 1.x update is included',
        'Future major versions may be optional paid upgrades',
        '/api/checkout/conversion?session_id=',
        'polypdf.ga4.purchase.v2.',
        'AW-449436603/SnB-CKSb6okdELu3p9YB',
        'buy_page_view',
        'checkout_click',
        'checkout_session_created',
        'checkout_cancelled',
        'checkout_error',
        'purchase'
      ].join(';'));
      return;
    }
    if (path === releaseFeedRoutes[0]) {
      response.writeHead(200, { 'Content-Type': 'application/xml' });
      response.end(
        '<rss xmlns:sparkle="http://www.andymatuschak.org/xml-namespaces/sparkle"><channel><item>'
        + `<sparkle:version>${releaseBuild}</sparkle:version>`
        + `<sparkle:shortVersionString>${releaseVersion}</sparkle:shortVersionString>`
        + '</item></channel></rss>'
      );
      return;
    }
    if (path === releaseFeedRoutes[1]) {
      response.writeHead(200, { 'Content-Type': 'text/yaml' });
      response.end([
        `version: ${releaseVersion}`,
        `path: PolyPDFSetup-v${releaseVersion}-${releaseBuild}.exe`
      ].join('\n'));
      return;
    }
    if (downloadRoutes.includes(path)) {
      if (request.headers.range === 'bytes=0-0') {
        response.writeHead(206, {
          'Content-Type': 'application/octet-stream',
          'Content-Length': '1',
          'Content-Range': 'bytes 0-0/100'
        });
        response.end('x');
      } else {
        response.writeHead(200, {
          'Content-Type': 'application/octet-stream',
          'Content-Length': '100'
        });
        response.end('x'.repeat(100));
      }
      return;
    }
    if (path === '/plugins/polypdf-plugin-pack.mjs') {
      response.writeHead(200, { 'Content-Type': 'text/javascript' });
      response.end('#!/usr/bin/env node\n// polypdf-plugin-pack — build, sign and inspect packages.\n');
      return;
    }
    if (path === '/api/checkout/session' && request.method === 'POST') {
      response.writeHead(200, { 'Content-Type': 'application/json' });
      response.end('{"url":"https://checkout.stripe.com/c/pay/cs_test_123","smoke":true}');
      return;
    }
    if (path === '/api/checkout/conversion') {
      response.writeHead(400, { 'Content-Type': 'application/json' });
      response.end('{"error":"invalid_checkout_session"}');
      return;
    }
    response.writeHead(404);
    response.end();
  });
  server.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

test('passes only when every route, artifact, health check, and checkout pass', async () => {
  await withFakeSite({}, async (baseURL) => {
    const results = await runPostDeploySmoke({ baseURL });
    // +7 = the real 404, /api/healthz, /api/commercial-offer, the main bundle, the plugin packer,
    // conversion verification, and checkout. +15 verifies the workflow manifest, twelve media
    // outputs, and two sample PDFs. Release feeds are counted separately.
    assert.equal(
      results.length,
      htmlRoutes.length + shareImageRoutes.length + discoveryRoutes.length
        + releaseFeedRoutes.length + downloadRoutes.length + 7 + 15
    );
  });
});

test('rejects a workflow GIF served as the SPA HTML fallback', async () => {
  await withFakeSite({ htmlFallbackRoute: '/images/workflows/takeoff.gif' }, async (baseURL) => {
    await assert.rejects(runPostDeploySmoke({ baseURL }), /takeoff\.gif returned the wrong content type/);
  });
});

test('fails when either desktop update feed drifts from the website release identity', async () => {
  await withFakeSite({ releaseVersion: '9.9.9', releaseBuild: 999 }, async (baseURL) => {
    await assert.rejects(
      runPostDeploySmoke({ baseURL, requireCheckout: false }),
      /update feed is 9\.9\.9 build 999, but the website advertises/
    );
  });
});

test('derives the HTML smoke surface from the route metadata registry', () => {
  assert.deepEqual(htmlRoutes, Object.keys(routeMetadata));
});

test('keeps all tracking out of the prerendered HTML until an explicit choice', () => {
  const template = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(template, /gtag\(|googletagmanager|google-analytics|doubleclick|loadGoogleTag/);
  assert.match(template, /Optional tracking is loaded by CookieConsent/);
});

test('reconciles the atomic root, stable image cache, and analytics CSP idempotently', () => {
  const legacy = `server {
    listen 443 ssl;
    server_name www.polypdf.com;
    root /var/www/polypdf-site/build;
    location / {
        try_files $uri $uri/ /index.html;
    }
    location ~* \\.(js|css|png|jpg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    add_header Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self' https://api.stripe.com; img-src 'self' data:;" always;
}`;
  const reconciled = reconcileNginxConfig(legacy);
  assert.match(reconciled, /root \/var\/www\/polypdf-site\/current;/);
  assert.match(reconciled, /location = \/og-image\.png/);
  assert.match(reconciled, /location \^~ \/guides\//);
  assert.match(reconciled, /error_page 404 \/404\.html;/);
  assert.match(reconciled, /location = \/404\.html\s*\{\s*internal;/);
  assert.match(reconciled, /try_files \$uri \$uri\/ =404;/);
  assert.doesNotMatch(reconciled, /try_files \$uri \$uri\/ \/index\.html;/);
  assert.match(reconciled, /script-src[^;]*https:\/\/www\.googletagmanager\.com/);
  assert.match(reconciled, /script-src[^;]*https:\/\/www\.googleadservices\.com/);
  assert.match(reconciled, /script-src[^;]*https:\/\/pagead2\.googlesyndication\.com/);
  assert.match(reconciled, /script-src[^;]*https:\/\/googleads\.g\.doubleclick\.net/);
  assert.match(reconciled, /connect-src[^;]*https:\/\/www\.google-analytics\.com/);
  assert.match(reconciled, /connect-src[^;]*https:\/\/\*\.analytics\.google\.com/);
  assert.match(reconciled, /connect-src[^;]*https:\/\/\*\.g\.doubleclick\.net/);
  assert.match(reconciled, /connect-src[^;]*https:\/\/www\.googleadservices\.com/);
  assert.match(reconciled, /connect-src[^;]*https:\/\/google\.com(?:\s|;)/);
  assert.match(reconciled, /img-src[^;]*https:\/\/google\.com(?:\s|;)/);
  assert.match(reconciled, /frame-src[^;]*https:\/\/www\.googletagmanager\.com/);
  assert.equal(reconcileNginxConfig(reconciled), reconciled);
});

// The packer's failure mode is a 200, not a 404: the SPA's try_files fallback serves index.html for
// any unmatched path, so `curl -O` writes a file of HTML and the author's next command fails with
// nothing to explain why. Status codes alone would not catch it.
test('the plugin packer served as the SPA HTML fallback fails the deploy smoke', async () => {
  await withFakeSite({ htmlFallbackRoute: '/plugins/polypdf-plugin-pack.mjs' }, async (baseURL) => {
    await assert.rejects(
      runPostDeploySmoke({ baseURL }),
      /returned the SPA HTML fallback instead of the packer script/
    );
  });
});

test('a deliberately broken trust route fails the deploy smoke', async () => {
  await withFakeSite({ brokenRoute: '/terms' }, async (baseURL) => {
    await assert.rejects(
      runPostDeploySmoke({ baseURL }),
      /\/terms returned HTTP 500/
    );
  });
});

test('escapes exact smoke failures for GitHub workflow annotations', () => {
  assert.equal(
    escapeWorkflowCommand('bad 100%\nsecond line\r'),
    'bad 100%25%0Asecond line%0D'
  );
});

test('loads local release metadata from a checkout with spaces and URL delimiters', async t => {
  const root = fs.mkdtempSync(path.join(tmpdir(), 'smoke test #100% '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'scripts'));
  fs.mkdirSync(path.join(root, 'src/lib'), { recursive: true });
  for (const script of ['post-deploy-smoke.mjs', 'reconcile-nginx-config.mjs', 'workflow-demo-evidence.mjs']) {
    fs.copyFileSync(new URL('../scripts/' + script, import.meta.url), path.join(root, 'scripts', script));
  }
  fs.writeFileSync(path.join(root, 'src/lib/route-metadata.json'), '{"/only/":{}}');
  fs.writeFileSync(path.join(root, 'src/lib/siteRelease.json'), '{"build":"fixture"}');
  const smoke = await import(pathToFileURL(path.join(root, 'scripts/post-deploy-smoke.mjs')).href);
  assert.deepEqual(smoke.htmlRoutes, ['/only/']);
  assert.equal(smoke.siteRelease.build, 'fixture');
});
