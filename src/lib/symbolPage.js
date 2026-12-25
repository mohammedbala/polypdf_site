// There are thousands of symbol pages, so none of their text is in the JavaScript bundle. Each
// prerendered page embeds its own data, which the browser reads once to hydrate the same markup.
// Links between symbol pages are therefore ordinary page loads.
export const SYMBOL_ELEMENT_ID = 'toolset-symbol';
export const SYMBOL_ROUTE = /^\/toolsets\/[a-z0-9-]+\/[a-z0-9-]+$/;

let embedded;
export const symbolPageData = (pathname) => {
  const route = pathname.replace(/\/+$/, '');
  if (!SYMBOL_ROUTE.test(route)) return null;
  if (typeof document === 'undefined' || global.__POLYPDF_SYMBOL_PAGE__) {
    const data = global.__POLYPDF_SYMBOL_PAGE__;
    return data?.route === route ? data : null;
  }
  // Kept after the first read, so Back still works once React has moved on to another page.
  if (embedded === undefined) {
    try { embedded = JSON.parse(document.getElementById(SYMBOL_ELEMENT_ID).textContent); } catch { embedded = null; }
  }
  return embedded?.route === route ? embedded : null;
};
