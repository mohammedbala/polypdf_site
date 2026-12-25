import { guidePosts } from './index';
import { blogPosts } from '../../lib/blogPosts';

const valuesAreUnique = (values) => new Set(values.map((value) => value.toLowerCase())).size === values.length;

test('publishes one deliberate set of exactly fifteen distinct guides', () => {
  expect(guidePosts).toHaveLength(15);
  expect(valuesAreUnique(guidePosts.map(({ slug }) => slug))).toBe(true);
  expect(valuesAreUnique(guidePosts.map(({ title }) => title))).toBe(true);
  // The first keyword is the guide's primary search/answer intent rather than a hidden second list.
  expect(valuesAreUnique(guidePosts.map(({ keywords }) => keywords[0]))).toBe(true);
});

test('every guide is a substantial, directly answerable, screenshot-backed reference', () => {
  const allSlugs = new Set([
    ...guidePosts.map(({ slug }) => slug),
    'introducing-polypdf-plugins'
  ]);

  guidePosts.forEach((entry) => {
    expect(entry.quickAnswer.length).toBeGreaterThan(120);
    expect(entry.sections.length).toBeGreaterThanOrEqual(5);
    expect(entry.faqs.length).toBeGreaterThanOrEqual(3);
    expect(entry.metaTitle.length).toBeLessThanOrEqual(60);
    expect(entry.metaDescription.length).toBeLessThanOrEqual(155);
    expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(entry.dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(entry.heroImage.src).toBeTruthy();
    expect(entry.heroImage.alt.length).toBeGreaterThan(30);
    expect(entry.heroImage.caption.length).toBeGreaterThan(60);
    expect(entry.heroImage.width).toBeGreaterThanOrEqual(800);
    expect(entry.heroImage.height).toBeGreaterThanOrEqual(500);
    expect(entry.keywords.length).toBeGreaterThanOrEqual(3);
    expect(JSON.stringify(entry)).not.toContain('$49.99');

    entry.faqs.forEach(({ question, answer }) => {
      expect(question.length).toBeGreaterThan(15);
      expect(answer.length).toBeGreaterThan(40);
    });
    (entry.relatedSlugs || []).forEach((slug) => expect(allSlugs.has(slug)).toBe(true));
  });
});

test('high-risk product limits stay explicit in the public guides', () => {
  const bySlug = Object.fromEntries(guidePosts.map((entry) => [entry.slug, entry]));
  const redaction = JSON.stringify(bySlug['redact-and-sanitize-pdf']);
  const issuedSet = JSON.stringify(bySlug['prepare-issued-pdf-set']);
  const takeoff = JSON.stringify(bySlug['pdf-takeoff-worked-example']);
  const area = JSON.stringify(bySlug['measure-pdf-area-cutouts-depth']);
  const form = JSON.stringify(bySlug['create-fillable-pdf-form']);

  expect(redaction).toContain('does not generalize to every PDF structure');
  expect(redaction).toContain('the black area is never the check');
  expect(redaction).toContain('direct FileAttachment annotation and its embedded payload survived');
  expect(redaction).toContain('zero of the nine original metadata entries');
  expect(redaction).toContain('58-byte page attachment');
  expect(issuedSet).toContain('ISSUED-IFC-0105');
  expect(issuedSet).toContain('start at 106');
  expect(issuedSet).toContain('10 automated checks');
  expect(takeoff).toContain('12 committed Supply diffuser counts');
  expect(takeoff).toContain('depends on your drawing, its calibration, and the boundary you choose to trace');
  expect(takeoff).toContain('not a professional estimate or bid');
  expect(area).toContain('does not prove that every connecting edge stays inside');
  expect(form).toContain('restricted safe subset');
});

test('the blueprint exercise keeps its paired plans, revision check and quantity handoff together', () => {
  const guide = guidePosts.find(({ slug }) => slug === 'how-to-read-blueprints');
  const blocks = guide.sections.flatMap(section => section.body);
  const links = blocks.filter(block => block.kind === 'link').map(block => block.href);
  expect(links).toEqual(expect.arrayContaining([
    '/samples/construction/02-Architectural-Revision-A.pdf',
    '/samples/construction/10-Interiors-Finishes-and-Millwork.pdf',
    '/samples/construction/03-Architectural-Revision-B.pdf',
    '/blog/quantity-takeoff/'
  ]));
  expect(blocks.find(block => block.kind === 'formula').formula).toBe('288 + 288 = 576 sq ft');
  const revision = blocks.find(block => block.caption === 'Answer key for the north rooms');
  expect(revision.rows.map(row => row[3])).toEqual(['+144 sq ft', '−144 sq ft']);
});

test('current guides use full desktop captures and keep the separate test cases straight', () => {
  const current = blogPosts.filter(({ slug }) => !slug.startsWith('polypdf-1-'));
  expect(current).toHaveLength(17);
  current.forEach((guide) => {
    expect(guide).toMatchObject({
      productVersion: 'PolyPDF 1.6.43',
      platforms: 'macOS',
      lastVerified: '2026-12-21',
      dateModified: expect.stringMatching(/^2026-12-2[15]$/),
      heroImage: { width: 1920, height: 1050 }
    });
    expect(guide.releaseReviewed).toBeUndefined();
  });
  const body = (slug) => JSON.stringify(current.find(entry => entry.slug === slug));
  expect(body('count-pdf-symbols')).toContain('13 matches — 12 selected');
  expect(body('count-pdf-symbols')).toContain('COUNT(12)');
  expect(body('create-interactive-pdf-stamps')).toContain('180 × 84 pt');
  expect(body('create-fillable-pdf-form')).toContain('Run PDF Scripts');
  expect(body('ocr-scanned-pdf-drawings')).toContain('five results for SURFACE');
  expect(body('measure-pdf-area-cutouts-depth')).toContain('43,202.498 cu ft');
  expect(body('digital-signature-vs-visual-signature-vs-seal')).toContain('Recipient trust is Untrusted');
  expect(body('how-to-use-polypdf-collaboration-beta')).toContain('Choose .polypdfinvite');
  expect(body('how-to-use-polypdf-collaboration-beta')).not.toContain('bootstrapToken');
});
