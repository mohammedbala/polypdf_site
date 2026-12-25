// SVG, DXF and PDF are stored files. The visitor's browser makes the rest from the page's SVG.
// Everything heavy loads on first use.

export const PIXEL_SIZES = [512, 1024, 2048, 4096];
export const formats = [
  { id: 'svg', label: 'SVG', group: 'Vector', use: 'Web pages, Illustrator, Inkscape, Figma and most drawing software' },
  { id: 'dxf', label: 'DXF', group: 'Vector', use: 'AutoCAD, Revit, BricsCAD, LibreCAD and other CAD software' },
  { id: 'pdf', label: 'PDF', group: 'Vector', use: 'Printing, placing in documents, and editing as vector artwork' },
  { id: 'eps', label: 'EPS', group: 'Vector', use: 'Illustrator, CorelDRAW, LaTeX and print shops' },
  { id: 'emf', label: 'EMF', group: 'Vector', use: 'Word, Excel, PowerPoint and Visio on Windows' },
  { id: 'png', label: 'PNG', group: 'Image', use: 'Transparent background, for documents and slides', pixels: true },
  { id: 'jpg', label: 'JPG', group: 'Image', use: 'White background, for email and older software', pixels: true },
  { id: 'webp', label: 'WebP', group: 'Image', use: 'Transparent background, in a small file for websites', pixels: true },
  { id: 'tiff', label: 'TIFF', group: 'Image', use: 'White background, for print and scanning workflows', pixels: true },
  { id: 'polypdftools', label: 'PolyPDF toolset', group: 'PolyPDF', use: 'Editable markups you place on a PDF. Importing them requires PolyPDF Pro' }
];
const types = {
  svg: 'image/svg+xml', dxf: 'image/vnd.dxf', pdf: 'application/pdf', eps: 'application/postscript', emf: 'image/emf',
  png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', tiff: 'image/tiff', polypdftools: 'application/zip', zip: 'application/zip'
};
const load = async (url, read) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response[read]();
};
const zipLibrary = () => import('jszip').then((module) => module.default);
const hex = (buffer) => [...new Uint8Array(buffer)].map((byte) => byte.toString(16).padStart(2, '0')).join('');

const draw = async (svg, longest, background) => {
  const [, width, height] = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number), scale = longest / Math.max(width, height);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  // Give the image its final size first, so browsers draw the outlines at full sharpness.
  const url = URL.createObjectURL(new Blob([svg.replace(/width="[^"]*" height="[^"]*"/, `width="${canvas.width}" height="${canvas.height}"`)], { type: types.svg }));
  try {
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error('The browser could not draw this symbol.')); image.src = url; });
    const context = canvas.getContext('2d');
    if (background) { context.fillStyle = background; context.fillRect(0, 0, canvas.width, canvas.height); }
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally { URL.revokeObjectURL(url); }
};
const encode = async (canvas, format) => (await import('../toolkit/canvas-encode.mjs')).encodeCanvas(canvas, format, 0.95);
const tiff = async (canvas) => {
  const { toTiff } = await import('./symbolExport');
  const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
  const gray = new Uint8Array(canvas.width * canvas.height);
  for (let index = 0; index < gray.length; index++) gray[index] = data[index * 4];
  let deflated = null;
  if (typeof CompressionStream === 'function') {
    deflated = new Uint8Array(await new Response(new Blob([gray]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  }
  return toTiff(gray, canvas.width, canvas.height, 300, deflated);
};

// Keeps one symbol from its pack's toolset file, which the app imports the same way as a whole pack.
export const singleSymbolToolset = async (packBytes, { pack, slug, name }, digest = (bytes) => crypto.subtle.digest('SHA-256', bytes)) => {
  const JSZip = await zipLibrary(), source = await JSZip.loadAsync(packBytes);
  const [manifest, { toolchests }] = await Promise.all(['manifest.json', 'toolchests.json'].map(async (file) => JSON.parse(await source.file(file).async('string'))));
  // Names are unique within a pack. New identifiers keep this toolset apart from the full pack in the same library.
  const id = `polypdf-library-symbol-${pack.slug}-${slug}`;
  const kept = toolchests.flatMap((chest) => chest.items.filter((item) => item.name === name).map((item) => ({ ...chest, id, name, items: [{ ...item, id: `${id}-item` }] })));
  if (kept.length !== 1) throw new Error(`${name} is not in the ${pack.title} toolset.`);
  const contents = new TextEncoder().encode(JSON.stringify({ toolchests: kept }));
  const target = new JSZip();
  target.file('manifest.json', JSON.stringify({
    ...manifest, packageId: `com.polypdf.library.${pack.slug}.${slug}`,
    checksums: { 'toolchests.json': hex(await digest(contents)) }, toolset: { name, description: `One symbol from the ${pack.title} pack.`, toolchestCount: 1 }
  }));
  target.file('toolchests.json', contents);
  return target.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
};

const make = async (id, page, pixels) => {
  const svg = await load(page.svg, 'text');
  if (id === 'svg') return svg;
  if (id === 'polypdftools') return singleSymbolToolset(await load(page.toolset, 'arrayBuffer'), page);
  if (id === 'png' || id === 'webp') return encode(await draw(svg, pixels), id);
  if (id === 'jpg') return encode(await draw(svg, pixels, '#fff'), id);
  if (id === 'tiff') return tiff(await draw(svg, pixels, '#fff'));
  const { parseSymbol, toDxf, toEmf, toEps, toPdf } = await import('./symbolExport');
  return { dxf: toDxf, emf: toEmf, eps: toEps, pdf: toPdf }[id](parseSymbol(svg));
};
export const makeDownload = async (id, page, pixels) => {
  const stem = `${page.slug}-symbol`;
  if (id !== 'zip') return { name: `${stem}.${id}`, blob: new Blob([await make(id, page, pixels)], { type: types[id] }) };
  const archive = new (await zipLibrary())();
  for (const format of formats) archive.file(`${stem}.${format.id}`, await make(format.id, page, pixels));
  archive.file('LICENSE.txt', await load('/toolsets/LICENSE.txt', 'arrayBuffer'));
  return { name: `${stem}-all-formats.zip`, blob: await archive.generateAsync({ type: 'blob', compression: 'DEFLATE' }) };
};
export const saveDownload = ({ name, blob }) => {
  const link = document.createElement('a'), url = URL.createObjectURL(blob);
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};
