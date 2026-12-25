// Symbol names are about 200 KB, so they stay out of the bundle. A prerendered pack page embeds its own
// list, which the browser reads back to hydrate the same markup. Anything else loads the file.
export const SYMBOLS_ELEMENT_ID = 'toolset-symbols';

export const initialSymbols = (slug) => {
  if (typeof document === 'undefined') return global.__POLYPDF_TOOLSET_SYMBOLS__?.[slug] || null;
  const element = document.getElementById(SYMBOLS_ELEMENT_ID);
  if (element?.dataset.slug !== slug) return null;
  try { return JSON.parse(element.textContent); } catch { return null; }
};

let request;
export const loadSymbols = () => {
  request ??= fetch('/toolsets/symbols.json').then((response) => {
    if (!response.ok) throw new Error(`Symbol list: HTTP ${response.status}`);
    return response.json();
  }).catch((error) => { request = undefined; throw error; });
  return request;
};

export const symbolPath = (pack, symbol) => `/toolsets/${pack}/${symbol}/`;
export const searchPacks = (packs, symbols, query) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const has = (text) => words.every((word) => text.toLowerCase().includes(word));
  if (!words.length) return packs.map((pack) => ({ pack, matches: [] }));
  return packs.map((pack) => ({
    pack,
    matches: (symbols?.[pack.slug] || []).flatMap(([, items]) => items).filter(([name]) => has(name)),
    named: has(`${pack.title} ${pack.summary}`)
  })).filter(({ matches, named }) => named || matches.length);
};
