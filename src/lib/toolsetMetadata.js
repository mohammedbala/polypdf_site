import library from './toolsets.json';

const count = library.symbolCount.toLocaleString('en-US');
const fit = (limit, ...choices) => {
  const match = choices.find((choice) => choice.length <= limit);
  if (!match) throw new Error(`No toolset metadata fits ${limit} characters: ${choices.at(-1)}`);
  return match;
};
// Keep acronyms such as CMU when the summary moves into the middle of a sentence.
const midSentence = (text) => (/^[A-Z][a-z]/.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
const entry = (title, description) => ({ title, description, robots: 'index, follow', dateModified: library.releaseDate });

export const toolsetMetadata = {
  '/toolsets': entry(
    'Free Construction & Engineering Symbol Library | PolyPDF',
    `Download ${count} free construction and engineering symbols in ${library.packCount} packs. Import them into PolyPDF as editable toolsets or use the SVG files.`
  ),
  ...Object.fromEntries(library.packs.map((pack) => [`/toolsets/${pack.slug}`, entry(
    fit(60, `${pack.title} Symbols: Free SVG Set | PolyPDF`, `${pack.title} Symbols | PolyPDF`, `${pack.title} | PolyPDF`),
    fit(155,
      `${pack.count} free symbols: ${midSentence(pack.summary)}. PolyPDF toolset and SVG files.`,
      `Download ${pack.count} free ${pack.title} symbols as a PolyPDF toolset and SVG files. Preview every symbol before you download.`,
      `Download ${pack.count} free ${pack.title} symbols as a PolyPDF toolset and SVG files.`)
  )]))
};
