# Toolset library

`/toolsets/` and its pack pages offer symbol packs built in the app repository, in
`Website/toolset-library`. That repository owns the packages. Do not edit the copies in `public/toolsets`.

To publish a new library version, build and verify it there, then run from this repository:

```sh
node scripts/sync-toolsets.mjs /path/to/polypdfmac/Website/toolset-library/downloads
```

The script checks each file against the library's `catalog.json` and rewrites:

- `public/toolsets/`: packages, ZIPs, previews, thumbnails, `SHA256SUMS.txt` and `symbols.json`
- `src/lib/toolsets.json`: titles, counts and file sizes used by the pages
- the `/toolsets` entries in `src/lib/englishOnlyRoutes.json`

The normal build then regenerates route metadata, the sitemap and `llms.txt`. Page dates use the
library's release date.

Symbol names stay out of the JavaScript bundle. Prerendering embeds each pack's names in its own page,
and search loads `symbols.json` when someone uses it.

Pages say that no licensed professional has reviewed the drawings. Change that text only after a
review has happened. The questions for a reviewer are in `REVIEW-NOTES.md` beside the library.

## Merging this change into a newer release

`src/lib/route-metadata.json`, `public/sitemap.xml` and `public/llms.txt` are generated. If they
conflict, keep the newer release's version and run `node scripts/generate-discovery-files.js`.
The footer gained a link, so every translated guide page has new content. Record its date with
`PAGE_DATES_RECORD` in the release build, as DEPLOYMENT.md describes.
