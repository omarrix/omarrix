// Pre-build checks. No network and nothing written to disk:
//   1. every Node script parses
//   2. the site bundles, Three.js stays out of app.js, and app.js loads no other chunk up front
//   3. local files referenced by index.html and data.js exist (or will be restored from the media manifest)
import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { root, bundle, describe } from './bundle.mjs';

const src = path.join(root, 'src');
const problems = [];
const manifest = JSON.parse(await fs.readFile(path.join(root, 'assets.manifest.json'), 'utf8'));
const restorable = new Set(manifest.files.map((file) => 'assets/' + file));
const available = async (ref) => restorable.has(ref) || (await fs.access(path.join(src, ref)).then(() => true, () => false));

// 1. Node scripts
const scripts = (await fs.readdir(path.join(root, 'scripts'))).filter((name) => name.endsWith('.mjs'));
for (const name of scripts) execFileSync(process.execPath, ['--check', path.join(root, 'scripts', name)], { stdio: 'inherit' });

// 2. Bundle
const outdir = path.join(root, 'dist');
const { metafile } = await bundle({ outdir, write: false });
const { app, scenes } = describe(metafile, outdir);
if (!app) problems.push('app.js is missing from the bundle output.');
if (!scenes) problems.push('The scenes chunk is missing from the bundle output.');
if (app) {
  if (Object.keys(app.info.inputs).some((input) => input.includes('node_modules/three/'))) {
    problems.push('Three.js ended up in app.js. It must only be reached through the dynamic import of scenes.js.');
  }
  const upfront = app.info.imports.filter((entry) => entry.kind === 'import-statement');
  if (upfront.length) {
    const three = upfront.some((entry) => Object.keys(metafile.outputs[entry.path]?.inputs || {}).some((input) => input.includes('node_modules/three/')));
    problems.push(
      'app.js statically imports ' + upfront.map((entry) => entry.path).join(', ') + ', code shared with the 3D chunk' +
        (three ? ' that includes Three.js. Main-bundle code must not import three.' : '. A file in src/js/scenes/ probably imports a module from src/js/.')
    );
  }
}
if (scenes && scenes.info.imports.some((entry) => entry.kind === 'import-statement')) {
  problems.push('The scenes chunk imports a shared chunk. Keep src/js/scenes/ self-contained.');
}

// 3. Local references
const html = await fs.readFile(path.join(src, 'index.html'), 'utf8');
if (!html.includes('<!-- scenes-preload -->')) problems.push('index.html is missing the <!-- scenes-preload --> marker used by build.mjs.');
for (const [, ref] of html.matchAll(/(?:src|href)="([^"#?]+)[^"]*"/g)) {
  if (/^(?:[a-z]+:|\/\/)/i.test(ref) || ref === 'app.js') continue;
  if (!(await available(ref))) problems.push('index.html references a missing file: ' + ref);
}
const { projects } = await import(pathToFileURL(path.join(src, 'js', 'data.js')).href);
const media = projects.flatMap((project) => [project.cover, project.pdf, ...(project.groups || []).flatMap((group) => group.images.map((image) => image.src))]);
for (const ref of new Set(media.filter((ref) => ref && !/^https?:/.test(ref)))) {
  if (!(await available(ref))) problems.push('data.js references a missing file: ' + ref);
}

if (problems.length) {
  console.error(problems.map((problem) => '✗ ' + problem).join('\n'));
  process.exit(1);
}
console.log(`Checks passed: ${scripts.length} scripts, bundle (${Object.keys(metafile.outputs).length} files), index.html and data.js references.`);
