'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

// Include copied public documentation and source maps, not only JavaScript.
// Report a relative filename without reproducing the private path in CI logs.
function checkBrowserPaths(directory, checkout) {
  const roots = [checkout + path.sep, pathToFileURL(checkout + path.sep).href,
    checkout.replaceAll('\\', '/') + '/', JSON.stringify(checkout + path.sep).slice(1, -1)];
  let checked = 0;
  for (const name of fs.readdirSync(directory, { recursive: true })) {
    if (!/\.(?:[cm]?js|map|html?|css|md|json|txt|svg|xml|csv|webmanifest)$/i.test(name)) continue;
    const contents = fs.readFileSync(path.join(directory, name), 'utf8');
    if (roots.some(root => contents.includes(root)) ||
        /\/(?:Users|home)\/[^/\s"'<>]+\/|[a-z]:[\\/]+Users[\\/]+/i.test(contents)) {
      throw new Error('Local build path in ' + name);
    }
    checked++;
  }
  if (!checked) throw new Error('No browser assets to check');
  return checked;
}

if (require.main === module) {
  console.log('Checked text assets for local paths:', checkBrowserPaths(path.resolve('build'), process.cwd()));
}
module.exports = checkBrowserPaths;
