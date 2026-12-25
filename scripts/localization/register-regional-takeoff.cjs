'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { verifySamplePack } = require('./media.cjs');
const root = path.resolve(__dirname, '../..');
const base = '/localized-media/de/samples/takeoff';
const folder = path.join(root, 'public', base);
const read = name => JSON.parse(fs.readFileSync(path.join(folder, name), 'utf8'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const source = read('manifest.json'), verification = read('verification.json');
const visual = read('visual-review.json'), native = read('native-roundtrip.json');
const manifestHash = hash(path.join(folder, 'manifest.json'));
assert.equal(source.locale, 'de-DE');
assert.equal(source.region, 'DE');
assert.equal(source.appExport, false);
for (const report of [verification, visual]) {
  assert.equal(report.status, 'passed');
  assert.equal(report.manifestSha256, manifestHash);
}
assert.equal(native.status, 'passed');
assert.ok([native.manifestSha256, native.webManifestReview?.manifestSha256].includes(manifestHash),
  'Native evidence must cover this manifest and its four source PDF hashes');
assert.equal(native.cases.length, 4);
assert.equal(visual.guideReview.status, 'passed');
assert.equal(visual.guideSha256, hash(path.join(folder, 'README.html')));
assert.equal(source.profileSha256, hash(path.join(__dirname, 'takeoff-de-DE.json')));
assert.equal(source.generatorSha256, hash(path.join(root, 'scripts/generate-regional-takeoff.py')));
assert.equal(source.drawingGeometrySourceSha256, hash(path.join(root, 'scripts/generate-takeoff-samples.py')));
assert.equal(verification.verifierSha256, hash(path.join(root, 'scripts/verify-regional-takeoff.py')));
for (const [file, expected] of Object.entries(source.files)) {
  assert.equal(hash(path.join(folder, file)), expected, `Changed takeoff artifact: ${file}`);
  assert.equal(verification.files[file], expected);
  if (file.endsWith('.png')) assert.equal(visual.previews[file], expected);
}
for (const record of native.cases) assert.equal(record.sourceSha256, source.files[record.file]);
const mediaPath = path.join(root, 'src/localization/walkthrough-media.json');
const media = JSON.parse(fs.readFileSync(mediaPath));
const pack = media.locales.de;
assert.equal(pack.status, 'pilot', 'Partial sample work cannot activate a language');
for (const [original, file] of Object.entries(source.sourceMappings)) {
  const key = `/samples/takeoff/${original}`;
  const image = original.endsWith('.png');
  pack.assets[key] = {
    url: `${base}/${file}`, locale: 'de-DE', region: 'DE', appBuild: native.appBuild,
    status: 'verified', sourceSha256: hash(path.join(root, 'public', key)), sha256: source.files[file],
    verification: `${base}/verification.json`, visualReview: `${base}/visual-review.json`,
    kind: 'synthetic-practice-reference',
    ...(image ? {
      width: 1800, height: 1273,
      alt: file.startsWith('bodenbelag')
        ? 'Deutscher F-101-Bodenbelagsplan auf A2: Raum 1 mit 20,52 m² netto und Randaussparung; Raum 2 mit 16,20 m².'
        : 'Deutscher E-101-Übungsplan auf A2 mit acht Leuchten Typ A, vier Leuchten Typ B und einer getrennten Trasse von 12,60 m.'
    } : {})
  };
}
const exportsManifest = read('app-exports/manifest.json');
const exportsVisual = read('app-exports/visual-review.json');
assert.equal(exportsManifest.status, 'passed');
assert.equal(exportsManifest.locale, 'de-DE');
assert.equal(exportsManifest.region, 'DE');
assert.equal(exportsManifest.rewrittenLinks, 3);
assert.equal(exportsManifest.importerSha256, hash(path.join(__dirname, 'import-takeoff-exports.mjs')));
assert.equal(exportsVisual.status, 'passed');
assert.equal(exportsVisual.manifestSha256, hash(path.join(folder, 'app-exports/manifest.json')));
assert.equal(exportsVisual.readmeSha256, hash(path.join(folder, 'app-exports/README.md')));
for (const [file, expected] of Object.entries(exportsVisual.previews)) {
  assert.equal(hash(path.join(folder, 'app-exports', file)), expected);
}
for (const [original, asset] of Object.entries(exportsManifest.mappings)) {
  assert.equal(hash(path.join(root, 'public', original)), asset.sourceSha256);
  assert.equal(hash(path.join(root, 'public', asset.url)), asset.sha256);
  assert.equal(exportsManifest.files[path.basename(asset.url)], asset.sha256);
  pack.assets[original] = {
    ...asset, locale:'de-DE', region:'DE', appBuild:exportsManifest.appBuild, status:'verified',
    verification:`${base}/app-exports/manifest.json`,
    visualReview:`${base}/app-exports/visual-review.json`
  };
}
const copy = JSON.parse(fs.readFileSync(path.join(__dirname, 'regional-takeoff-de.json')));
pack.regionalText = { ...pack.regionalText, ...copy.text };
pack.regionalTables = { ...pack.regionalTables, ...copy.tables };
verifySamplePack(media, JSON.parse(fs.readFileSync(path.join(root, 'src/localization/product-locales.json'))).locales,
  asset => {
    const publicFile = path.join(root, 'public', asset);
    return fs.readFileSync(fs.existsSync(publicFile) ? publicFile : path.join(root, 'build', asset));
  }, 'de', '/samples/takeoff/');
fs.writeFileSync(mediaPath, JSON.stringify(media, null, 2) + '\n');
console.log(`Registered ${Object.keys(source.sourceMappings).length} German takeoff sources, ${Object.keys(exportsManifest.mappings).length} app-output replacements and ${Object.keys(copy.text).length} regional copy bindings. Pack remains inactive.`);
