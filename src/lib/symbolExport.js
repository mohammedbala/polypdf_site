// Converts one library symbol (a small, known subset of SVG) to other vector formats.
// Pure functions with no browser APIs, so the same code can be checked in Node for every symbol.
// Lengths stay in points at the size the symbol is placed on a sheet.
import { DXF_HEAD, DXF_TAIL, DXF_OWNER } from './symbolExportDxf';

const TAU = Math.PI * 2;
const round = (value, digits = 4) => {
  const factor = 10 ** digits;
  return (Math.round(value * factor) / factor) || 0;
};

// --- Reading -------------------------------------------------------------------------------------
const IDENTITY = [1, 0, 0, 1, 0, 0];
const multiply = (m, n) => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]
];
const numbers = (text = '') => (text.match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || []).map(Number);
const transformMatrix = (text = '') => [...text.matchAll(/(\w+)\(([^)]*)\)/g)].reduce((matrix, [, name, args]) => {
  const [a, b = 0, c = 0] = numbers(args);
  if (name === 'translate') return multiply(matrix, [1, 0, 0, 1, a, b]);
  if (name === 'scale') return multiply(matrix, [a, 0, 0, args.trim().split(/[\s,]+/).length > 1 ? b : a, 0, 0]);
  if (name === 'rotate') {
    const angle = a * Math.PI / 180, cos = Math.cos(angle), sin = Math.sin(angle);
    return multiply(multiply(multiply(matrix, [1, 0, 0, 1, b, c]), [cos, sin, -sin, cos, 0, 0]), [1, 0, 0, 1, -b, -c]);
  }
  throw new Error(`Unsupported transform: ${name}`);
}, IDENTITY);

// Arc commands pack their flags without separators, so they need their own reader.
const readPath = (data) => {
  const commands = [];
  for (const [, letter, body] of data.matchAll(/([a-z])([^a-z]*(?:e[-+]?\d[^a-z]*)*)/gi)) {
    if (letter.toLowerCase() !== 'a') { commands.push([letter, numbers(body)]); continue; }
    const args = [];
    const pattern = /[\s,]*([-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?)[\s,]*([-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?)[\s,]*([-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?)[\s,]*([01])[\s,]*([01])[\s,]*([-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?)[\s,]*([-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?)/y;
    for (let match = pattern.exec(body); match; match = pattern.exec(body)) args.push(...match.slice(1).map(Number));
    commands.push([letter, args]);
  }
  return commands;
};

// Segments are ['L', p], ['C', c1, c2, p] or ['A', p, bulge], where bulge is tan(sweep / 4).
const circularArc = (from, to, center, sweep) => {
  const parts = Math.ceil(Math.abs(sweep) / Math.PI - 1e-9), step = sweep / parts, out = [];
  const start = Math.atan2(from[1] - center[1], from[0] - center[0]), radius = Math.hypot(from[0] - center[0], from[1] - center[1]);
  for (let index = 1; index <= parts; index++) {
    const angle = start + step * index;
    out.push(['A', index === parts ? to : [center[0] + radius * Math.cos(angle), center[1] + radius * Math.sin(angle)], Math.tan(step / 4)]);
  }
  return out;
};
const ellipticalArc = (center, rx, ry, tilt, start, sweep) => {
  const parts = Math.ceil(Math.abs(sweep) / (Math.PI / 2) - 1e-9), step = sweep / parts, k = 4 / 3 * Math.tan(step / 4), out = [];
  const cos = Math.cos(tilt), sin = Math.sin(tilt);
  const place = (x, y) => [center[0] + rx * x * cos - ry * y * sin, center[1] + rx * x * sin + ry * y * cos];
  for (let index = 0; index < parts; index++) {
    const a = start + step * index, b = a + step;
    out.push(['C', place(Math.cos(a) - k * Math.sin(a), Math.sin(a) + k * Math.cos(a)),
      place(Math.cos(b) + k * Math.sin(b), Math.sin(b) - k * Math.cos(b)), place(Math.cos(b), Math.sin(b))]);
  }
  return out;
};
const svgArc = (from, rx, ry, degrees, large, clockwise, to) => {
  if (Math.hypot(to[0] - from[0], to[1] - from[1]) < 1e-9) return [];
  if (!rx || !ry) return [['L', to]];
  rx = Math.abs(rx); ry = Math.abs(ry);
  const tilt = degrees * Math.PI / 180, cos = Math.cos(tilt), sin = Math.sin(tilt);
  const dx = (from[0] - to[0]) / 2, dy = (from[1] - to[1]) / 2;
  const x = cos * dx + sin * dy, y = -sin * dx + cos * dy;
  const grow = Math.sqrt((x / rx) ** 2 + (y / ry) ** 2);
  if (grow > 1) { rx *= grow; ry *= grow; }
  const scale = (large === clockwise ? -1 : 1) * Math.sqrt(Math.max(0, (rx * rx * ry * ry) / (rx * rx * y * y + ry * ry * x * x) - 1));
  const cx = scale * rx * y / ry, cy = -scale * ry * x / rx;
  const center = [cos * cx - sin * cy + (from[0] + to[0]) / 2, sin * cx + cos * cy + (from[1] + to[1]) / 2];
  const start = Math.atan2((y - cy) / ry, (x - cx) / rx);
  let sweep = Math.atan2((-y - cy) / ry, (-x - cx) / rx) - start;
  if (clockwise && sweep < 0) sweep += TAU;
  if (!clockwise && sweep > 0) sweep -= TAU;
  if (Math.abs(rx - ry) < 1e-6 * rx) return circularArc(from, to, center, sweep);
  const arcs = ellipticalArc(center, rx, ry, tilt, start, sweep);
  arcs[arcs.length - 1][3] = to;
  return arcs;
};
const pathSubpaths = (data) => {
  const subpaths = [];
  let current = null, at = [0, 0], origin = [0, 0], control = null, previous = '';
  const begin = () => { if (!current) { current = { start: at, segments: [], closed: false }; origin = at; subpaths.push(current); } };
  const quadratic = (c, p) => current.segments.push(['C',
    [at[0] + 2 / 3 * (c[0] - at[0]), at[1] + 2 / 3 * (c[1] - at[1])], [p[0] + 2 / 3 * (c[0] - p[0]), p[1] + 2 / 3 * (c[1] - p[1])], p]);
  const arity = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, A: 7, Z: 0 };
  for (const [letter, args] of readPath(data)) {
    const type = letter.toUpperCase(), relative = letter !== type, size = arity[type];
    if (size === undefined || (size ? args.length % size || !args.length : args.length)) throw new Error(`Unreadable path command: ${letter}${args}`);
    if (type === 'Z') { if (current) { current.closed = true; at = origin; current = null; } previous = 'Z'; continue; }
    for (let index = 0; index < args.length; index += size) {
      const a = args.slice(index, index + size), base = at;
      const point = (n) => (relative ? [base[0] + a[n], base[1] + a[n + 1]] : [a[n], a[n + 1]]);
      const mirrored = (types) => (control && types.includes(previous) ? [2 * base[0] - control[0], 2 * base[1] - control[1]] : base);
      const kind = type === 'M' && index ? 'L' : type;
      if (kind === 'M') { at = point(0); current = null; begin(); previous = 'M'; continue; }
      begin();
      let end, next = null;
      if (kind === 'L') current.segments.push(['L', end = point(0)]);
      else if (kind === 'H') current.segments.push(['L', end = [relative ? base[0] + a[0] : a[0], base[1]]]);
      else if (kind === 'V') current.segments.push(['L', end = [base[0], relative ? base[1] + a[0] : a[0]]]);
      else if (kind === 'C') { next = point(2); current.segments.push(['C', point(0), next, end = point(4)]); }
      else if (kind === 'S') { next = point(0); current.segments.push(['C', mirrored('CS'), next, end = point(2)]); }
      else if (kind === 'Q') { next = point(0); quadratic(next, end = point(2)); }
      else if (kind === 'T') { next = mirrored('QT'); quadratic(next, end = point(0)); }
      else current.segments.push(...svgArc(base, a[0], a[1], a[2], a[3], a[4], end = point(5)));
      at = end; control = next; previous = kind;
    }
  }
  return subpaths;
};
const polygon = (points, closed) => ({ start: points[0], segments: points.slice(1).map((point) => ['L', point]), closed });
const elementSubpaths = (tag, get) => {
  const value = (name) => Number(get(name) || 0);
  if (tag === 'path') return pathSubpaths(get('d'));
  if (tag === 'line') return [polygon([[value('x1'), value('y1')], [value('x2'), value('y2')]], false)];
  if (tag === 'polyline' || tag === 'polygon') {
    const flat = numbers(get('points')), points = [];
    for (let index = 0; index < flat.length; index += 2) points.push([flat[index], flat[index + 1]]);
    return [polygon(points, tag === 'polygon')];
  }
  if (tag === 'circle' || tag === 'ellipse') {
    const cx = value('cx'), cy = value('cy'), rx = value(tag === 'circle' ? 'r' : 'rx'), ry = value(tag === 'circle' ? 'r' : 'ry');
    const start = [cx + rx, cy];
    const segments = rx === ry ? circularArc(start, start, [cx, cy], TAU) : ellipticalArc([cx, cy], rx, ry, 0, 0, TAU);
    return [{ start, segments, closed: true }];
  }
  if (tag === 'rect') {
    const x = value('x'), y = value('y'), w = value('width'), h = value('height');
    const given = [get('rx'), get('ry')], rx = Math.min(Number(given[0] ?? given[1] ?? 0), w / 2), ry = Math.min(Number(given[1] ?? given[0] ?? 0), h / 2);
    if (!rx || !ry) return [polygon([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true)];
    return pathSubpaths(`M${x + rx} ${y}H${x + w - rx}A${rx} ${ry} 0 0 1 ${x + w} ${y + ry}V${y + h - ry}A${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h}H${x + rx}A${rx} ${ry} 0 0 1 ${x} ${y + h - ry}V${y + ry}A${rx} ${ry} 0 0 1 ${x + rx} ${y}Z`);
  }
  throw new Error(`Unsupported element: ${tag}`);
};
const transformSubpath = ({ start, segments, closed }, matrix) => {
  const apply = ([x, y]) => [matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5]];
  const flip = matrix[0] * matrix[3] - matrix[1] * matrix[2] < 0 ? -1 : 1;
  return { start: apply(start), closed, segments: segments.map(([type, ...rest]) => (
    type === 'A' ? ['A', apply(rest[0]), rest[1] * flip] : [type, ...rest.map(apply)])) };
};
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (text) => text.replace(/&(\w+);/g, (match, name) => entities[name] ?? match);

export function parseSymbol(svg) {
  const [, , width, height] = numbers(svg.match(/viewBox="([^"]*)"/)?.[1]);
  if (!(width > 0 && height > 0)) throw new Error('The symbol has no size.');
  const title = decode(svg.match(/<title>([^<]*)<\/title>/)?.[1] || 'Symbol');
  const shapes = [], stack = [{ attributes: {}, matrix: IDENTITY }];
  for (const [, close, tag, source, empty] of svg.matchAll(/<(\/?)([a-z]+)((?:\s+[\w:-]+="[^"]*")*)\s*(\/?)>/gi)) {
    if (tag === 'svg' || tag === 'title') continue;
    if (close) { if (tag === 'g') stack.pop(); continue; }
    const own = Object.fromEntries([...source.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value]));
    const parent = stack[stack.length - 1], matrix = multiply(parent.matrix, transformMatrix(own.transform));
    const { transform, ...attributes } = own, inherited = { ...parent.attributes, ...attributes };
    if (tag === 'g') { if (!empty) stack.push({ attributes: inherited, matrix }); continue; }
    let uneven = false;
    const scale = Math.sqrt(Math.abs(matrix[0] * matrix[3] - matrix[1] * matrix[2]));
    if (Math.abs(Math.hypot(matrix[0], matrix[1]) - scale) > 1e-6 || Math.abs(matrix[0] * matrix[2] + matrix[1] * matrix[3]) > 1e-6) uneven = true;
    const paint = (name) => ({ '#000000': 'ink', '#ffffff': 'paper' }[inherited[name]] ?? null);
    const stroke = paint('stroke');
    // A stretched outline would need a stretched pen, which these formats cannot describe. Fills are fine once arcs are curves.
    if (uneven && stroke) throw new Error('Unevenly scaled strokes are not supported.');
    const dash = numbers(inherited['stroke-dasharray']).map((length) => length * scale);
    shapes.push({
      subpaths: elementSubpaths(tag, (name) => own[name]).filter(({ segments }) => segments.length).map((subpath) => transformSubpath(uneven ? { ...subpath, segments: cubicSegments(subpath) } : subpath, matrix)),
      fill: paint('fill'), evenOdd: inherited['fill-rule'] === 'evenodd', stroke,
      lineWidth: Number(inherited['stroke-width'] ?? 1) * scale,
      cap: inherited['stroke-linecap'] || 'butt', join: inherited['stroke-linejoin'] || 'miter',
      dash: dash.length % 2 ? [...dash, ...dash] : dash
    });
  }
  return { title, width, height, shapes: shapes.filter(({ subpaths, fill, stroke }) => subpaths.length && (fill || stroke)) };
}

// --- Geometry ------------------------------------------------------------------------------------
const arcGeometry = (from, to, bulge) => {
  const dx = to[0] - from[0], dy = to[1] - from[1], offset = (1 / bulge - bulge) / 4;
  const center = [(from[0] + to[0]) / 2 - dy * offset, (from[1] + to[1]) / 2 + dx * offset];
  return { center, radius: Math.hypot(from[0] - center[0], from[1] - center[1]), start: Math.atan2(from[1] - center[1], from[0] - center[0]), sweep: 4 * Math.atan(bulge) };
};
const eachSegment = (subpath, visit) => { let from = subpath.start; for (const segment of subpath.segments) { visit(from, segment); from = segment[0] === 'C' ? segment[3] : segment[1]; } };
const cubicSegments = (subpath) => {
  const out = [];
  eachSegment(subpath, (from, segment) => {
    if (segment[0] !== 'A') { out.push(segment); return; }
    const { center, radius, start, sweep } = arcGeometry(from, segment[1], segment[2]);
    const arcs = ellipticalArc(center, radius, radius, 0, start, sweep);
    arcs[arcs.length - 1][3] = segment[1];
    out.push(...arcs);
  });
  return out;
};
const flatten = (subpath, tolerance = 0.01) => {
  const points = [subpath.start];
  eachSegment(subpath, (from, segment) => {
    if (segment[0] === 'L') { points.push(segment[1]); return; }
    if (segment[0] === 'A') {
      const { center, radius, start, sweep } = arcGeometry(from, segment[1], segment[2]);
      const steps = Math.max(2, Math.ceil(Math.abs(sweep) / (2 * Math.acos(Math.max(0, 1 - tolerance / radius)))));
      for (let index = 1; index < steps; index++) points.push([center[0] + radius * Math.cos(start + sweep * index / steps), center[1] + radius * Math.sin(start + sweep * index / steps)]);
      points.push(segment[1]);
      return;
    }
    const [, a, b, to] = segment;
    const bend = Math.max(Math.hypot(from[0] - 2 * a[0] + b[0], from[1] - 2 * a[1] + b[1]), Math.hypot(a[0] - 2 * b[0] + to[0], a[1] - 2 * b[1] + to[1]));
    const steps = Math.max(1, Math.ceil(Math.sqrt(0.75 * bend / tolerance)));
    for (let index = 1; index <= steps; index++) {
      const t = index / steps, u = 1 - t;
      points.push([0, 1].map((axis) => u ** 3 * from[axis] + 3 * u * u * t * a[axis] + 3 * u * t * t * b[axis] + t ** 3 * to[axis]));
    }
  });
  if (subpath.closed && Math.hypot(points[0][0] - points[points.length - 1][0], points[0][1] - points[points.length - 1][1]) > 1e-9) points.push(points[0]);
  return points;
};
// Dashes become real, separate lines where a format has no dependable dash support.
const dashes = (points, pattern) => {
  if (!pattern.length || pattern.every((length) => length <= 0)) return [points];
  const out = [];
  let index = 0, left = pattern[0], on = true, piece = [points[0]];
  for (let n = 1; n < points.length; n++) {
    let from = points[n - 1];
    const to = points[n];
    let length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    while (length > left) {
      const at = [from[0] + (to[0] - from[0]) * left / length, from[1] + (to[1] - from[1]) * left / length];
      if (on) out.push([...piece, at]);
      length -= left; from = at; piece = [at]; on = !on; index = (index + 1) % pattern.length; left = pattern[index];
    }
    left -= length;
    if (on) piece.push(to);
  }
  if (on && piece.length > 1) out.push(piece);
  return out;
};
const inside = ([x, y], rings) => {
  let odd = false;
  for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) odd = !odd;
  }
  return odd;
};
const onEdge = ([x, y], rings) => rings.some((ring) => ring.some(([bx, by], i) => {
  const [ax, ay] = ring[(i || ring.length) - 1], dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy;
  const t = length ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / length)) : 0;
  return Math.hypot(x - ax - t * dx, y - ay - t * dy) < 0.05;
}));
// The parts of a line that a white shape drawn later leaves visible. A line along its edge still half shows, so it stays.
const outsideParts = (points, rings, hidden = (point) => inside(point, rings) && !onEdge(point, rings)) => {
  const out = [];
  let piece = null;
  for (let n = 1; n < points.length; n++) {
    const a = points[n - 1], b = points[n], cuts = [0, 1], dx = b[0] - a[0], dy = b[1] - a[1];
    for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const ex = ring[i][0] - ring[j][0], ey = ring[i][1] - ring[j][1], cross = dx * ey - dy * ex;
      if (Math.abs(cross) < 1e-12) continue;
      const t = ((ring[j][0] - a[0]) * ey - (ring[j][1] - a[1]) * ex) / cross, u = ((ring[j][0] - a[0]) * dy - (ring[j][1] - a[1]) * dx) / cross;
      if (t > 1e-9 && t < 1 - 1e-9 && u >= 0 && u <= 1) cuts.push(t);
    }
    cuts.sort((p, q) => p - q);
    for (let k = 1; k < cuts.length; k++) {
      if (cuts[k] - cuts[k - 1] < 1e-9) continue;
      const at = (t) => [a[0] + dx * t, a[1] + dy * t], middle = at((cuts[k - 1] + cuts[k]) / 2);
      if (hidden(middle)) { piece = null; continue; }
      if (!piece) { piece = [at(cuts[k - 1])]; out.push(piece); }
      piece.push(at(cuts[k]));
    }
  }
  return out;
};

// --- PDF and EPS ---------------------------------------------------------------------------------
const latin1 = (text) => Uint8Array.from(text, (character) => character.charCodeAt(0));
const drawing = ({ shapes, height }, names) => {
  const at = ([x, y]) => `${round(x)} ${round(height - y)}`;
  const trace = (subpath) => [`${at(subpath.start)} ${names.move}`, ...cubicSegments(subpath).map((segment) => (
    segment[0] === 'L' ? `${at(segment[1])} ${names.line}` : `${segment.slice(1).map(at).join(' ')} ${names.curve}`)), ...(subpath.closed ? [names.close] : [])].join('\n');
  return shapes.map((shape) => {
    const lines = [], path = shape.subpaths.map(trace).join('\n');
    if (shape.fill) lines.push(names.fillColor(shape.fill), path, shape.evenOdd ? names.fillEvenOdd : names.fill);
    if (shape.stroke) lines.push(names.strokeColor(shape.stroke), `${round(shape.lineWidth)} ${names.width}`,
      `${{ butt: 0, round: 1, square: 2 }[shape.cap]} ${names.cap}`, `${{ miter: 0, round: 1, bevel: 2 }[shape.join]} ${names.join}`,
      `[${shape.dash.map((length) => round(length)).join(' ')}] 0 ${names.dash}`, path, names.stroke);
    return lines.join('\n');
  }).join('\n');
};
const tone = (paint) => (paint === 'paper' ? 1 : 0);

export function toPdf(symbol) {
  const content = `4 M\n${drawing(symbol, { move: 'm', line: 'l', curve: 'c', close: 'h', fill: 'f', fillEvenOdd: 'f*', stroke: 'S', width: 'w', cap: 'J', join: 'j', dash: 'd',
    fillColor: (paint) => `${tone(paint)} g`, strokeColor: (paint) => `${tone(paint)} G` })}\n`;
  const utf16 = [...symbol.title].flatMap((character) => character.split('')).map((unit) => unit.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  const objects = [
    '<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</DisplayDocTitle true>>>>', '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${round(symbol.width)} ${round(symbol.height)}]/Resources<<>>/Contents 4 0 R>>`,
    `<</Length ${content.length}>>\nstream\n${content}endstream`, `<</Title<feff${utf16}>/Producer(PolyPDF toolset library)>>`
  ];
  let body = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
  const offsets = objects.map((object, index) => { const offset = body.length; body += `${index + 1} 0 obj\n${object}\nendobj\n`; return offset; });
  const xref = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${objects.length + 1}/Root 1 0 R/Info 5 0 R>>\nstartxref\n${xref}\n%%EOF\n`;
  return latin1(body);
}

export function toEps(symbol) {
  const title = symbol.title.replace(/[^\x20-\x7e]/g, '-').replace(/[()\\]/g, '\\$&');
  return latin1(`%!PS-Adobe-3.0 EPSF-3.0
%%BoundingBox: 0 0 ${Math.ceil(symbol.width)} ${Math.ceil(symbol.height)}
%%HiResBoundingBox: 0 0 ${round(symbol.width)} ${round(symbol.height)}
%%Title: (${title})
%%Creator: (PolyPDF toolset library)
%%LanguageLevel: 2
%%Pages: 1
%%EndComments
%%Page: 1 1
gsave
4 setmiterlimit
${drawing(symbol, { move: 'moveto', line: 'lineto', curve: 'curveto', close: 'closepath', fill: 'fill', fillEvenOdd: 'eofill', stroke: 'stroke', width: 'setlinewidth', cap: 'setlinecap', join: 'setlinejoin', dash: 'setdash',
    fillColor: (paint) => `${tone(paint)} setgray`, strokeColor: (paint) => `${tone(paint)} setgray` })}
grestore
showpage
%%EOF
`);
}

// --- EMF (Word, PowerPoint, Excel, Visio) --------------------------------------------------------
export function toEmf(symbol) {
  const records = [], UNIT = 100, DPI = 960;
  const record = (type, ...values) => { const data = new DataView(new ArrayBuffer(8 + values.length * 4)); [type, data.byteLength, ...values].forEach((value, index) => data.setInt32(index * 4, value, true)); records.push(new Uint8Array(data.buffer)); };
  const at = ([x, y]) => [Math.round(x * UNIT), Math.round(y * UNIT)], everything = [0, 0, -1, -1];
  const pixels = [symbol.width, symbol.height].map((length) => Math.round(length * DPI / 72)), extent = [symbol.width, symbol.height].map((length) => Math.round(length * UNIT));
  const NULL_BRUSH = 0x80000005 | 0, NULL_PEN = 0x80000008 | 0, color = (paint) => (paint === 'paper' ? 0xffffff : 0);
  record(17, 8); record(10, 0, 0); record(9, ...extent); record(12, 0, 0); record(11, ...pixels); record(18, 1);
  const lines = (points) => { record(27, ...at(points[0])); points.slice(1).forEach((point) => record(54, ...at(point))); };
  for (const shape of symbol.shapes) {
    const trace = () => shape.subpaths.forEach((subpath) => {
      record(27, ...at(subpath.start));
      cubicSegments(subpath).forEach((segment) => (segment[0] === 'L' ? record(54, ...at(segment[1])) : record(5, ...everything, 3, ...segment.slice(1).flatMap(at))));
      if (subpath.closed) record(61);
    });
    if (shape.fill) {
      record(39, 1, 0, color(shape.fill), 0); record(37, 1); record(37, NULL_PEN); record(19, shape.evenOdd ? 1 : 2);
      record(59); trace(); record(60); record(62, ...everything); record(37, NULL_BRUSH); record(40, 1);
    }
    if (shape.stroke) {
      const style = 0x10000 | { round: 0, square: 0x100, butt: 0x200 }[shape.cap] | { round: 0, bevel: 0x1000, miter: 0x2000 }[shape.join];
      record(95, 1, 0, 0, 0, 0, style, Math.max(1, Math.round(shape.lineWidth * UNIT)), 0, color(shape.stroke), 0, 0); record(37, 1); record(37, NULL_BRUSH);
      record(59);
      if (shape.dash.length) shape.subpaths.forEach((subpath) => dashes(flatten(subpath), shape.dash).forEach(lines)); else trace();
      record(60); record(64, ...everything); record(37, NULL_PEN); record(40, 1);
    }
  }
  record(14, 0, 16, 20);
  const HEADER = 108, size = HEADER + records.reduce((total, bytes) => total + bytes.length, 0), out = new Uint8Array(size), header = new DataView(out.buffer);
  const frame = [symbol.width, symbol.height].map((length) => Math.round(length * 2540 / 72));
  [1, HEADER, 0, 0, pixels[0] - 1, pixels[1] - 1, 0, 0, ...frame, 0x464d4520, 0x10000, size, records.length + 1].forEach((value, index) => header.setInt32(index * 4, value, true));
  header.setUint16(56, 2, true); // One pen or brush at a time, plus the reserved zero.
  [9600, 9600, 254, 254, 0, 0, 0, 254000, 254000].forEach((value, index) => header.setInt32(72 + index * 4, value, true));
  let offset = HEADER;
  for (const bytes of records) { out.set(bytes, offset); offset += bytes.length; }
  return out;
}

// --- DXF -----------------------------------------------------------------------------------------
const LINEWEIGHTS = [0, 5, 9, 13, 15, 18, 20, 25, 30, 35, 40, 50, 53, 60, 70, 80, 90, 100, 106, 120, 140, 158, 200, 211];
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
// Editable pieces: lines, arcs, circles and joined polylines, with curves drawn as short lines.
const vertices = (subpath) => {
  const out = [[subpath.start, 0]];
  eachSegment(subpath, (from, segment) => {
    if (segment[0] === 'L') { if (!near(from, segment[1])) out.push([segment[1], 0]); return; }
    if (segment[0] === 'A') { out[out.length - 1][1] = segment[2]; out.push([segment[1], 0]); return; }
    flatten({ start: from, segments: [segment], closed: false }).slice(1).forEach((point) => out.push([point, 0]));
  });
  if (subpath.closed && out.length > 1 && near(out[0][0], out[out.length - 1][0])) out.pop();
  return out;
};
const discs = (points, radius) => points.map(([x, y]) => Array.from({ length: 24 }, (_, index) => [x + radius * Math.cos(TAU * index / 24), y + radius * Math.sin(TAU * index / 24)]));
const outline = (points, width, cap) => [
  ...points.slice(1).map((to, index) => {
    const from = points[index], length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, x = -(to[1] - from[1]) / length * width / 2, y = (to[0] - from[0]) / length * width / 2;
    return [[from[0] + x, from[1] + y], [to[0] + x, to[1] + y], [to[0] - x, to[1] - y], [from[0] - x, from[1] - y]];
  }),
  ...discs(cap === 'round' ? points : points.slice(1, -1), width / 2)
];

export async function toDxf(symbol, loadClipping = () => import('clipper-lib')) {
  // White areas hide what is beneath them. CAD backgrounds are often dark, so cut the hidden part away instead of drawing white.
  let drawn = [], clipper;
  const GRID = 1e5;
  const solid = (paths) => ({ type: 'fill', paths, points: paths.map((path) => path.map(([point]) => point)) });
  const combine = (operation, subject, evenOdd, clip = [], clipEvenOdd = false) => {
    const { Clipper, ClipType, PolyType, PolyFillType } = clipper, engine = new Clipper(), result = [];
    engine.StrictlySimple = true;
    engine.AddPaths(subject, PolyType.ptSubject, true);
    if (clip.length) engine.AddPaths(clip, PolyType.ptClip, true);
    engine.Execute(ClipType[operation], result, ...[evenOdd, clipEvenOdd].map((odd) => (odd ? PolyFillType.pftEvenOdd : PolyFillType.pftNonZero)));
    return result;
  };
  const grid = (rings) => rings.map((points) => points.map(([x, y]) => ({ X: Math.round(x * GRID), Y: Math.round(y * GRID) })));
  // Overlapping pieces of one outline add up only when they all turn the same way.
  const oriented = (rings) => grid(rings).map((path) => (clipper.Clipper.Orientation(path) ? path : path.reverse()));
  const size = (paths) => Math.abs(paths.reduce((total, path) => total + clipper.Clipper.Area(path), 0)) / GRID ** 2;
  const cut = async (item, fills, bands) => {
    clipper ??= await loadClipping().then((module) => module.default ?? module);
    // The lettering and solid shapes here nest without overlapping, so even-odd reads them the way they are painted.
    const before = item.type === 'fill' ? combine('ctUnion', grid(item.points), true) : combine('ctUnion', oriented(item.points.flatMap((points) => outline(points, item.width, item.cap))), false);
    let after = before;
    if (fills.length) after = combine('ctDifference', after, false, grid(fills), true);
    if (bands.length) after = combine('ctDifference', after, false, oriented(bands));
    if (size(before) - size(after) < 1e-3) return null;
    return after.filter((path) => Math.abs(clipper.Clipper.Area(path)) > 1e-3 * GRID ** 2).map((path) => path.map(({ X, Y }) => [[X / GRID, Y / GRID], 0]));
  };
  const line = (points, { width, cap }) => ({ type: 'stroke', width, cap, points: [points], path: points.map((point) => [point, 0]), closed: false });
  for (const shape of symbol.shapes) {
    const paths = shape.subpaths.map((subpath) => flatten(subpath));
    const fills = shape.fill === 'paper' ? paths : [];
    const bands = shape.stroke === 'paper' ? paths.flatMap((points) => dashes(points, shape.dash)).flatMap((points) => outline(points, shape.lineWidth, shape.cap)) : [];
    if (fills.length || bands.length) {
      const next = [];
      for (const item of drawn) {
        const rest = await cut(item, fills, bands);
        if (!rest) { next.push(item); continue; }
        if (item.type === 'fill' || (bands.length && shape.lineWidth < item.width)) { if (rest.length) next.push(solid(rest)); continue; }
        // Lines stay lines: trim them where they pass under the white area.
        const hidden = (point) => (inside(point, fills) && !onEdge(point, fills)) || bands.some((band) => inside(point, [band]));
        const parts = item.points.flatMap((points) => outsideParts(points, [...fills, ...bands], hidden));
        const whole = parts.length === 1 && parts[0].length >= item.points[0].length && near(parts[0][0], item.points[0][0]) && near(parts[0][parts[0].length - 1], item.points[0][item.points[0].length - 1]);
        next.push(...(whole ? [item] : parts.map((points) => line(points, item))));
      }
      drawn = next;
    }
    if (shape.fill === 'ink') drawn.push({ ...solid(shape.subpaths.map(vertices)), points: paths });
    if (shape.stroke === 'ink') {
      const pen = { width: shape.lineWidth, cap: shape.cap };
      shape.subpaths.forEach((subpath, index) => {
        if (shape.dash.length) drawn.push(...dashes(paths[index], shape.dash).map((points) => line(points, pen)));
        else drawn.push({ ...line(paths[index], pen), path: vertices(subpath), closed: subpath.closed });
      });
    }
  }
  const out = [], inch = (value) => round(value / 72, 6), X = ([x]) => inch(x), Y = ([, y]) => inch(symbol.height - y);
  let handle = 0x1000;
  const entity = (type, marker, weight, ...codes) => out.push(0, type, 5, (handle++).toString(16).toUpperCase(), 330, DXF_OWNER, 100, 'AcDbEntity', 8, '0', ...(weight ? [370, weight] : []), 100, marker, ...codes);
  const path = (list) => list.flatMap(([point, bulge]) => [10, X(point), 20, Y(point), 42, round(-bulge, 8)]);
  const degrees = (angle) => round(((-angle * 180 / Math.PI) % 360 + 360) % 360, 6);
  for (const item of drawn) {
    if (item.type === 'fill') {
      const paths = item.paths.filter((list) => list.length > 2 || list.some(([, bulge]) => bulge));
      if (!paths.length) continue;
      entity('HATCH', 'AcDbHatch', 0, 10, 0, 20, 0, 30, 0, 210, 0, 220, 0, 230, 1, 2, 'SOLID', 70, 1, 71, 0, 91, paths.length,
        ...paths.flatMap((list, index) => [92, index ? 2 : 3, 72, 1, 73, 1, 93, list.length, ...path(list), 97, 0]), 75, 0, 76, 1, 98, 1, 10, 0, 20, 0);
      continue;
    }
    const hundredths = item.width * 2540 / 72, weight = LINEWEIGHTS.reduce((best, value) => (Math.abs(value - hundredths) < Math.abs(best - hundredths) ? value : best));
    const list = item.path, bulges = list.map(([, bulge]) => bulge);
    if (list.length < 2) continue;
    if (item.closed && list.length === 2 && bulges.every((bulge) => Math.abs(Math.abs(bulge) - 1) < 1e-6) && bulges[0] * bulges[1] > 0) {
      const { center, radius } = arcGeometry(list[0][0], list[1][0], bulges[0]);
      entity('CIRCLE', 'AcDbCircle', weight, 10, X(center), 20, Y(center), 30, 0, 40, inch(radius));
    } else if (!item.closed && list.length === 2 && !bulges[0]) {
      entity('LINE', 'AcDbLine', weight, 10, X(list[0][0]), 20, Y(list[0][0]), 30, 0, 11, X(list[1][0]), 21, Y(list[1][0]), 31, 0);
    } else if (!item.closed && list.length === 2) {
      const { center, radius, start, sweep } = arcGeometry(list[0][0], list[1][0], bulges[0]);
      const ends = [degrees(start), degrees(start + sweep)];
      entity('ARC', 'AcDbCircle', weight, 10, X(center), 20, Y(center), 30, 0, 40, inch(radius), 100, 'AcDbArc', 50, sweep > 0 ? ends[1] : ends[0], 51, sweep > 0 ? ends[0] : ends[1]);
    } else entity('LWPOLYLINE', 'AcDbPolyline', weight, 90, list.length, 70, item.closed ? 1 : 0, 43, 0, ...path(list));
  }
  const body = out.reduce((text, value, index) => text + (index % 2 ? `${value}\n` : `${String(value).padStart(3)}\n`), '');
  const sized = (text) => text.replaceAll('@W@', inch(symbol.width)).replaceAll('@H@', inch(symbol.height));
  return latin1(sized(DXF_HEAD) + body + DXF_TAIL);
}

// --- TIFF ----------------------------------------------------------------------------------------
// One 8-bit gray strip. `deflated` is the zlib-compressed pixels, or null for uncompressed.
export function toTiff(gray, width, height, dpi, deflated) {
  const data = deflated || gray, entriesAt = 8, tags = [
    [256, 4, width], [257, 4, height], [258, 3, 8], [259, 3, deflated ? 8 : 1], [262, 3, 1], [273, 4, 0], [277, 3, 1], [278, 4, height], [279, 4, data.length], [282, 5, 0], [283, 5, 0], [296, 3, 2]
  ];
  const ratio = entriesAt + 2 + tags.length * 12 + 4, start = ratio + 8, out = new Uint8Array(start + data.length), view = new DataView(out.buffer);
  view.setUint16(0, 0x4949, true); view.setUint16(2, 42, true); view.setUint32(4, entriesAt, true); view.setUint16(entriesAt, tags.length, true);
  tags.forEach(([tag, type, value], index) => {
    const at = entriesAt + 2 + index * 12;
    view.setUint16(at, tag, true); view.setUint16(at + 2, type, true); view.setUint32(at + 4, 1, true);
    const actual = tag === 273 ? start : type === 5 ? ratio : value;
    if (type === 3) view.setUint16(at + 8, actual, true); else view.setUint32(at + 8, actual, true);
  });
  view.setUint32(ratio, dpi, true); view.setUint32(ratio + 4, 1, true);
  out.set(data, start);
  return out;
}
