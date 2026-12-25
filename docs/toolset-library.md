# Toolset library

`/toolsets/` and its pack pages offer symbol packs built in the app repository, in
`Website/toolset-library`. That repository owns the packages. Do not edit the copies in `public/toolsets`.

To publish a new library version, build and verify it there, then run from this repository:

```sh
node scripts/toolsets/sync.mjs /path/to/polypdfmac/Website/toolset-library/downloads
```

The script checks each file against the library's `catalog.json` and rewrites:

- `public/toolsets/`: packages, ZIPs, previews, thumbnails, `SHA256SUMS.txt`, `LICENSE.txt` and `symbols.json`
- `src/lib/toolsets.json`: titles, counts and file sizes used by the pages
- the `/toolsets` entries in `src/lib/englishOnlyRoutes.json`

The normal build then regenerates route metadata, the sitemap and `llms.txt`. Page dates use the
library's release date.

Symbol names stay out of the JavaScript bundle. Prerendering embeds each pack's names in its own page,
and search loads `symbols.json` when someone uses it.

## Symbol pages

Every symbol has a page at `/toolsets/<pack>/<symbol>/`. The text is in `src/content/symbols/`, one JSON
file per pack or pack section. After a library update, write text for new symbols and check it:

```sh
node scripts/toolsets/lint-copy.mjs
```

The build stops if a symbol has no text, or if two pages share a title or description. Write each entry
from the drawing. Do not generate it from a template: thousands of near-identical pages can hurt how
search engines treat the whole site.

`scripts/toolsets/symbol-pages.cjs` builds the page data. `generate-route-metadata.mjs` writes each page's
HTML head, SVG, DXF, PDF and preview PNG plus `sitemap-symbols.xml`, all in `build/` only. `prerender.js` fills in the
body. The pages are not in `route-metadata.json`, because that file is part of the JavaScript bundle.

The SVG, DXF and PDF are stored files, so search engines and AI agents can fetch them. The visitor's
browser makes the other formats from the SVG, with the same converter the build uses:

- `src/lib/symbolExport.js`: DXF and PDF (at build time), EPS, EMF and TIFF
- `src/lib/symbolDownloads.js`: PNG, JPG, WebP, the one-symbol PolyPDF toolset and the ZIP of everything

The converter reads only the SVG features the library uses and refuses anything else. Its tests convert
every symbol.

## Catalog for software

`/toolsets/catalog.json` lists the packs, the license and the address patterns. `/toolsets/<pack>/symbols.json`
lists each symbol with its meaning, other names and files. The build writes both from the page data. The
library and pack pages link to them, `llms.txt` names them, and other software may rely on them, so add
fields but do not rename or remove any.

## License

Symbols are free for commercial use but may not be resold or republished as a symbol collection. The terms
are in `LICENSE.txt` beside the library source and in every ZIP. The library page shows a summary at
`/toolsets/#license`. Change both together, and the `LICENSE` summary in `symbol-pages.cjs`.

## Review status

Pages say that no licensed professional has reviewed the drawings. Change that text only after a
review has happened. The questions for a reviewer are in `REVIEW-NOTES.md` beside the library.

## Release size

The symbol pages add about 17,000 files and 260 MB of disk space to a release. Check the server's free
space before staging one. A deploy does not change nginx, so add the DXF rule from `nginx.conf.example` to
the server by hand. Without it, DXF files still download but carry a generic file type.
`deploy-static.py` accepts a manifest of up to 16 MiB for this reason. `verify:navigation` takes much longer
with these pages, and memory use grows with every page. Run it in small parts, a few at a time:

```sh
seq 1 12 | xargs -P 3 -I{} env NAV_SHARD={}/12 node scripts/verify-site-navigation.cjs
```

## Merging this change into a newer release

`src/lib/route-metadata.json`, `public/sitemap.xml` and `public/llms.txt` are generated. If they
conflict, keep the newer release's version and run `node scripts/generate-discovery-files.js`.
The footer gained a link, so every translated guide page has new content. Record its date with
`PAGE_DATES_RECORD` in the release build, as DEPLOYMENT.md describes.
