// esbuild settings shared by build.mjs (writes dist/) and check.mjs (in-memory only).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

export const root = fileURLToPath(new URL('..', import.meta.url));
export const SCENES_ENTRY = 'src/js/scenes.js';

// src/js/main.js → app.js; the dynamically imported Three.js scenes → chunks/scenes-<hash>.js
export function bundle({ outdir = path.join(root, 'dist'), write = true } = {}) {
  return esbuild.build({
    absWorkingDir: root,
    entryPoints: { app: 'src/js/main.js' },
    bundle: true,
    splitting: true,
    format: 'esm',
    outdir,
    entryNames: '[name]',
    chunkNames: 'chunks/[name]-[hash]',
    minify: true,
    // Browsers with <dialog>, inert and WebGL 2.
    target: ['chrome90', 'edge90', 'firefox90', 'safari15'],
    legalComments: 'eof',
    metafile: true,
    write,
    logLevel: 'warning',
  });
}

// Reads the metafile: the app entry, the scenes chunk, and anything app.js imports statically.
export function describe(metafile, outdir) {
  const outputs = Object.entries(metafile.outputs).map(([file, info]) => ({ file, rel: path.relative(outdir, path.join(root, file)).split(path.sep).join('/'), info }));
  const app = outputs.find((o) => o.rel === 'app.js');
  const scenes = outputs.find((o) => o.info.entryPoint === SCENES_ENTRY);
  return { outputs, app, scenes };
}
