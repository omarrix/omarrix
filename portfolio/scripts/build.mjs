// Builds the static site into dist/: bundles, responsive media, every page, and the lab.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { buildMedia } from './lib/media.mjs';
import { home } from './pages/home.mjs';
import { caseStudy } from './pages/case.mjs';
import { workIndex, labHub, notFound } from './pages/pages.mjs';
import { prepareLegacy } from './legacy.mjs';
import { projects } from '../src/data/projects.mjs';
import { site } from '../src/data/site.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const src = path.join(root, 'src');
const out = path.join(root, 'dist');
const started = Date.now();
const prod = !process.argv.includes('--dev');

await fs.rm(out, { recursive: true, force: true });
await fs.mkdir(out, { recursive: true });

// 1. Media
const { manifest: media, encoded } = await buildMedia({
  srcDir: path.join(src, 'assets'),
  outDir: out,
  cacheDir: path.join(root, '.cache', 'media'),
  textures: projects.map((p) => p.cover),
});
console.log(`Media: ${Object.keys(media).length} images (${encoded} newly encoded).`);

// 2. Static files and original media (the lab experiences and PDFs use the originals)
await fs.cp(path.join(src, 'assets'), path.join(out, 'assets'), { recursive: true, filter: (f) => !f.endsWith('.gitkeep') });
await fs.cp(path.join(src, 'fonts'), path.join(out, 'fonts'), { recursive: true });
for (const f of ['favicon.svg', 'apple-touch-icon.png', 'og-image.png', '_headers']) await fs.copyFile(path.join(src, f), path.join(out, f));

// 3. Bundles
const result = await esbuild.build({
  entryPoints: { site: path.join(src, 'js', 'main.js'), styles: path.join(src, 'css', 'site.css') },
  bundle: true,
  splitting: true,
  format: 'esm',
  outdir: path.join(out, 'build'),
  entryNames: '[name]-[hash]',
  chunkNames: 'chunks/[name]-[hash]',
  assetNames: 'files/[name]-[hash]',
  minify: prod,
  sourcemap: prod ? false : 'linked',
  target: ['es2020', 'chrome100', 'safari15', 'firefox100'],
  external: ['/fonts/*'],
  legalComments: 'none',
  metafile: true,
  logLevel: 'warning',
});
const outputs = Object.keys(result.metafile.outputs);
const find = (name, ext) => '/' + path.relative(out, outputs.find((o) => path.basename(o).startsWith(name + '-') && o.endsWith(ext))).replaceAll('\\', '/');
const assets = { js: find('site', '.js'), css: find('styles', '.css') };

// 4. Lab experiences carried over from the earlier site
const { labGrid, toolGlyphs } = await prepareLegacy({ root, src, out, esbuild, prod, projects });

// 5. Pages
const labShots = Object.fromEntries(Object.entries(media).filter(([k]) => k.startsWith('lab-')).map(([k, v]) => [k.replace(/\.\w+$/, ''), v]));
const write = async (rel, html) => {
  const file = path.join(out, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, html);
};
await write('index.html', home({ media, assets, toolGlyphs, labGrid, labShots }));
for (const p of projects) await write(`work/${p.slug}/index.html`, caseStudy({ p, media, assets }));
await write('work/index.html', workIndex({ media, assets }));
await write('lab/index.html', labHub({ assets, labShots }));
await write('404.html', notFound({ assets }));

// 6. Discovery and routing
const urls = ['/', '/work/', ...projects.map((p) => `/work/${p.slug}/`), '/lab/', '/lab/record-wall/', '/lab/motion/', '/lab/editions/'];
await fs.writeFile(
  path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.origin}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
);
await fs.writeFile(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.origin}/sitemap.xml\n`);
await fs.writeFile(
  path.join(out, '_redirects'),
  ['/record-wall.html /lab/record-wall/ 301', '/particle-lab.html /lab/motion/ 301', '/lab/interface/ /#lab 302'].join('\n') + '\n',
);

// 7. Report
let total = 0;
for (const o of outputs) total += result.metafile.outputs[o].bytes;
console.log(`Bundles: ${outputs.length} files, ${(total / 1024).toFixed(0)} KB before compression. Entry ${assets.js}`);
console.log(`Built ${urls.length} pages in ${((Date.now() - started) / 1000).toFixed(1)}s.`);
