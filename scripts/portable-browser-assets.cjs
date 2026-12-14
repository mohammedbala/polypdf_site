'use strict';

const path = require('node:path');
const { pathToFileURL } = require('node:url');

// Webpack expands bare import.meta.url into a build-machine file URL. These
// dependency modules use it for Node compatibility or a fallback script
// directory. Browser workers and WASM assets have their own URL resolution.
const dependencyPaths = [
  'pdfjs-dist/legacy/build/pdf.mjs',
  '@jsquash/webp/codec/enc/webp_enc.js',
  '@jsquash/webp/codec/enc/webp_enc_simd.js',
];

class PortableBrowserAssets {
  apply(compiler) {
    const name = 'PortableBrowserAssets';
    const { Compilation, sources } = compiler.webpack;
    const replacements = dependencyPaths.map(relative => [
      pathToFileURL(path.join(compiler.context, 'node_modules', relative)).href,
      'file:///node_modules/' + relative,
    ]);
    const checkout = pathToFileURL(compiler.context + path.sep).href;
    compiler.hooks.thisCompilation.tap(name, compilation => {
      // Replace known metadata before minification, source maps and content
      // hashes. Leave new URL(asset, import.meta.url) to webpack's URL loader.
      compilation.hooks.processAssets.tap(
        { name, stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE },
        () => {
          for (const { name: file, source } of compilation.getAssets()) {
            if (!file.endsWith('.js')) continue;
            const text = source.source().toString();
            if (!text.includes(checkout)) continue;
            const portable = new sources.ReplaceSource(source);
            for (const [local, stable] of replacements) {
              let start = text.indexOf(local);
              while (start !== -1) {
                const end = start + local.length;
                if (text[end] === '"' && text[start - 1] === '"') {
                  portable.replace(start, end - 1, stable);
                }
                start = text.indexOf(local, end);
              }
            }
            if (portable.source().toString().includes(checkout)) {
              throw new Error('Unexpected build directory in browser asset ' + file);
            }
            compilation.updateAsset(file, portable);
          }
        },
      );
    });
  }
}

module.exports = PortableBrowserAssets;
