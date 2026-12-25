import React from 'react';
import fs from 'fs';
import path from 'path';
import { createHash } from 'crypto';
import { renderToStaticMarkup } from 'react-dom/server.node';
import { MemoryRouter } from 'react-router';
import { drawingCorrection } from './DrawingCorrectionNote';
import MetricPracticePlan from './MetricPracticePlan';
import PublicMacTakeoffCheck from './PublicMacTakeoffCheck';
import PublicMacTradeCheck from './PublicMacTradeCheck';
import SampleDrawingNote from './SampleDrawingNote';
import DownloadEvaluation from './DownloadEvaluation';
import { guidePosts } from '../content/guides';
import { landingPages } from '../lib/landingPages';
import { blogPosts } from '../lib/blogPosts';

jest.mock('../lib/analytics', () => ({ trackEvent: jest.fn() }));

const root = process.cwd();
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const sha = (file) => createHash('sha256').update(fs.readFileSync(path.join(root, 'public', file))).digest('hex');
const html = (element) => renderToStaticMarkup(<MemoryRouter>{element}</MemoryRouter>);

test('every saved app result says that the published drawing was corrected later', () => {
  for (const element of [
    <MetricPracticePlan source="test" />, <PublicMacTakeoffCheck />, <PublicMacTradeCheck kind="flooring" />,
    <PublicMacTradeCheck kind="electrical" />, <SampleDrawingNote />, <DownloadEvaluation source="test" />
  ]) expect(html(element)).toContain(drawingCorrection.measured);
});

test('guides that offer a corrected practice file say what their screenshots show', () => {
  const corrected = ['compare-rev-a.pdf', 'issued-set.pdf', 'markup-coordination-demo.pdf', 'measurement-diagnostics.pdf',
    'mutcd-r1-1-reference-sheet.pdf', 'symbol-count-demo.pdf', 'takeoff-demo.pdf'];
  for (const post of blogPosts) {
    const changed = (post.practiceFiles || []).some((file) => corrected.includes(file));
    expect(Boolean(post.drawingsCorrected)).toBe(changed);
  }
});

test('the correction text is translated in every catalog', () => {
  const compare = guidePosts.find(({ slug }) => slug === 'compare-pdf-drawing-revisions');
  const strings = [...Object.values(drawingCorrection), compare.practiceNote,
    ...Object.values(landingPages).flatMap((page) => page.workflow.map(([, description]) => description))];
  for (const locale of ['ar', 'de', 'es', 'fr', 'hi', 'ja', 'pt-br', 'zh-cn']) {
    const catalog = read(`src/content/translations/${locale}.json`).strings;
    for (const text of strings) expect([locale, text, Boolean(catalog[text])]).toEqual([locale, text, true]);
  }
});

test('test records keep the measured file apart from the corrected one', () => {
  const mac = read('public/samples/evaluation/public-mac-1.6.27-99/verification.json');
  expect(mac.sourceSha256).toBe('0a05c64b7074e55576952ccc493fcc3f07761fe038c53f3ec0ac73562bcebe51');
  for (const record of [mac, mac.tradeChecks.flooring, mac.tradeChecks.electrical]) {
    expect(record.correctedDrawing.measuredInApp).toBe(false);
    expect(record.correctedDrawing.sha256).toBe(sha(record.correctedDrawing.file));
  }
  const metric = read('public/samples/evaluation/public-mac-1.6.29-101/metric-verification.json');
  expect(metric.drawingCorrection.measuredInApp).toBe(false);
  for (const plan of metric.plans) {
    expect(plan.correctedFileSha256).toBe(sha(new URL(plan.url).pathname));
    expect(plan.correctedFileSha256).not.toBe(plan.sha256);
  }
});
