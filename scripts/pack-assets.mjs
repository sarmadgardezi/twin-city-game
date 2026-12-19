// Packs everything in assets/ into lib/assets.pack.js so the game also runs by double-clicking
// index.html (browsers block fetch() on file://). Run `npm run pack` after changing any asset.
import fs from 'node:fs';
import path from 'node:path';
const root = path.join(import.meta.dirname, '..');
const out = [];
for (const dir of ['textures', 'audio', 'fonts'])
  for (const f of fs.readdirSync(path.join(root, 'assets', dir)).sort())
    if (/\.(jpg|png|hdr|ttf|wav|m4a|mp3|ogg)$/.test(f))
      out.push(`${JSON.stringify(dir + '/' + f)}:"${fs.readFileSync(path.join(root, 'assets', dir, f)).toString('base64')}"`);
fs.writeFileSync(path.join(root, 'lib/assets.pack.js'), 'window.RD_PACK={\n' + out.join(',\n') + '\n};\n');
console.log(`packed ${out.length} assets, ${(fs.statSync(path.join(root, 'lib/assets.pack.js')).size / 1e6).toFixed(1)} MB`);
