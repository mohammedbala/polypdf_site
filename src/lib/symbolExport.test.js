import fs from 'fs';
import path from 'path';
import JSZip from 'jszip';
import library from './toolsets.json';
import { parseSymbol, toDxf, toEmf, toEps, toPdf, toTiff } from './symbolExport';

const publicFile = (file) => fs.readFileSync(path.join(process.cwd(), 'public', file));
const text = (bytes) => Buffer.from(bytes).toString('latin1');
const wrap = (body, size = '20 10') => `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80" viewBox="0 0 ${size}"><title>A &amp; B</title><g fill="none" stroke="#000000" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;
const entities = async (svg) => {
  const lines = text(await toDxf(parseSymbol(svg), async () => jest.requireActual('clipper-lib'))).split('\n').map((line) => line.trim());
  const start = lines.indexOf('ENTITIES'), found = [];
  for (let index = start + 1; lines[index + 1] !== 'ENDSEC'; index += 2) if (lines[index] === '0') found.push(lines[index + 1]);
  return found;
};

test('every library symbol converts to every vector format', async () => {
  let count = 0;
  for (const pack of library.packs) {
    const zip = await JSZip.loadAsync(publicFile(pack.zip.file));
    for (const entry of zip.file(/^SVG\/.*\.svg$/)) {
      const symbol = parseSymbol(await entry.async('string'));
      const files = [toPdf(symbol), toEps(symbol), toEmf(symbol), await toDxf(symbol, async () => jest.requireActual('clipper-lib'))];
      const bad = files.findIndex((bytes) => bytes.length < 200 || /NaN|Infinity|undefined|@[WH]@/.test(text(bytes)));
      if (bad >= 0) throw new Error(`${pack.slug} ${entry.name}: format ${bad} is damaged`);
      count += 1;
    }
  }
  expect(count).toBe(library.symbolCount);
}, 120000);

test('CAD output keeps simple geometry editable', async () => {
  expect(await entities(wrap('<line x1="1" y1="1" x2="9" y2="1"/><circle cx="5" cy="5" r="3"/><path d="M1 5A4 4 0 0 1 5 9"/><polygon points="1,1 5,1 3,4"/>'))).toEqual(['LINE', 'CIRCLE', 'ARC', 'LWPOLYLINE']);
  expect(await entities(wrap('<circle cx="5" cy="5" r="3" fill="#000000" stroke="none"/>'))).toEqual(['HATCH']);
});

test('CAD output cuts out white areas instead of drawing them', async () => {
  // A white circle over a line leaves the two ends, plus the circle's own outline.
  expect((await entities(wrap('<line x1="0" y1="5" x2="20" y2="5"/><circle cx="10" cy="5" r="3" fill="#ffffff"/>'))).sort()).toEqual(['CIRCLE', 'LINE', 'LINE']);
  // A thin white line down a thick black one leaves two rails.
  expect(await entities(wrap('<line x1="2" y1="5" x2="18" y2="5" stroke-width="4"/><line x1="0" y1="5" x2="20" y2="5" stroke="#ffffff" stroke-width="1"/>'))).toEqual(['HATCH']);
});

test('drawing sizes and titles carry over', () => {
  const symbol = parseSymbol(wrap('<line x1="1" y1="1" x2="9" y2="1"/>'));
  expect(symbol.title).toBe('A & B');
  expect(text(toPdf(symbol))).toContain('/MediaBox[0 0 20 10]');
  expect(text(toEps(symbol))).toContain('%%BoundingBox: 0 0 20 10');
});

test('TIFF files declare their size, resolution and compression', () => {
  const gray = new Uint8Array(6).fill(255), view = new DataView(toTiff(gray, 3, 2, 300, null).buffer);
  const tag = (index) => view.getUint32(10 + index * 12 + 8, true);
  expect([tag(0), tag(1), view.getUint16(10 + 3 * 12 + 8, true)]).toEqual([3, 2, 1]);
  expect(view.getUint32(tag(9), true)).toBe(300);
});

test('unsupported drawings are refused instead of drawn wrongly', () => {
  expect(() => parseSymbol(wrap('<text x="1" y="1">A</text>'))).toThrow('Unsupported element');
  expect(() => parseSymbol(wrap('<g transform="scale(2 1)"><circle cx="2" cy="2" r="1"/></g>'))).toThrow('Unevenly scaled');
});
