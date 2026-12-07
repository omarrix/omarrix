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

// Start downloading the 3D chunk while the HTML is still parsing, unless the browser has no WebGL 2 or the
// visitor prefers reduced motion (neither ever loads it). The chunk name carries a content hash, so it is filled in here.
const htmlFile = path.join(out, 'index.html');
const html = await fs.readFile(htmlFile, 'utf8');
const marker = '<!-- scenes-preload -->';
if (!html.includes(marker)) throw Error('index.html is missing ' + marker);
const preload = `<script>!window.WebGL2RenderingContext||matchMedia('(prefers-reduced-motion: reduce)').matches||document.head.appendChild(Object.assign(document.createElement('link'),{rel:'modulepreload',href:${JSON.stringify(scenes.rel)}}))</script>`;
await fs.writeFile(htmlFile, html.replace(marker, preload));

for (const output of outputs) {
  const data = await fs.readFile(path.join(root, output.file));
  const brotli = zlib.brotliCompressSync(data).length;
  console.log(output.rel.padEnd(30), (data.length / 1024).toFixed(1).padStart(7) + ' KB', ('(' + (brotli / 1024).toFixed(1) + ' KB brotli)').padStart(20));
}
console.log('Portfolio built in dist/.');
