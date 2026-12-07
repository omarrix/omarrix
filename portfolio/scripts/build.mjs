import fs from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import { root, bundle, describe } from './bundle.mjs';

await import('./sync-assets.mjs');
const src = path.join(root, 'src');
const out = path.join(root, 'dist');
await fs.rm(out, { recursive: true, force: true });
// Copy everything except the JavaScript sources, which esbuild bundles below.
await fs.cp(src, out, { recursive: true, filter: (from) => path.relative(src, from).split(path.sep)[0] !== 'js' });

const { metafile } = await bundle({ outdir: out });
const { outputs, scenes } = describe(metafile, out);
if (!scenes) throw Error('The scenes chunk is missing from the bundle.');
// The 3D chunk is deliberately not preloaded from the HTML: on slow connections it competes with app.js for
// bandwidth and delays the whole page. main.js requests it first thing instead.

for (const output of outputs) {
  const data = await fs.readFile(path.join(root, output.file));
  const brotli = zlib.brotliCompressSync(data).length;
  console.log(output.rel.padEnd(30), (data.length / 1024).toFixed(1).padStart(7) + ' KB', ('(' + (brotli / 1024).toFixed(1) + ' KB brotli)').padStart(20));
}
console.log('Portfolio built in dist/.');
