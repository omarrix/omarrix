// Checks before a commit or deploy:
//  1. every script parses;
//  2. if dist/ exists, every local file a page refers to is there, pages have one h1
//     and a title, and the site's own pages load nothing from other hosts.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const problems = [];
const notes = [];

async function walk(dir, test, out = []) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) await walk(p, test, out);
    else if (test(p)) out.push(p);
  }
  return out;
}

// 1. Syntax
const scripts = [
  ...(await walk(path.join(root, 'scripts'), (p) => p.endsWith('.mjs'))),
  ...(await walk(path.join(root, 'src', 'js'), (p) => p.endsWith('.js'))),
  ...(await walk(path.join(root, 'src', 'data'), (p) => p.endsWith('.mjs'))),
];
for (const file of scripts) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    problems.push(`Syntax: ${path.relative(root, file)}\n${String(err.stderr || err.message).trim()}`);
  }
}

// 2. Built output
const dist = path.join(root, 'dist');
const exists = async (p) => !!(await fs.stat(p).catch(() => null));
if (await exists(dist)) {
  const pages = await walk(dist, (p) => p.endsWith('.html'));
  for (const page of pages) {
    const rel = path.relative(dist, page).replaceAll('\\', '/');
    const html = await fs.readFile(page, 'utf8');
    const legacy = rel.startsWith('lab/') && rel !== 'lab/index.html';
    if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${rel}: no <title>`);
    if (!legacy) {
      const h1 = (html.match(/<h1[\s>]/g) || []).length;
      if (h1 !== 1) problems.push(`${rel}: ${h1} h1 elements`);
    }
    const refs = [...html.matchAll(/\s(src|href|poster|srcset)="([^"]+)"/g)].flatMap((m) =>
      m[1] === 'srcset' ? m[2].split(',').map((s) => s.trim().split(' ')[0]) : [m[2]],
    );
    for (const ref of refs) {
      if (/^(mailto:|tel:|#|data:|javascript:)/.test(ref) || ref.startsWith('{')) continue;
      if (/^https?:\/\//.test(ref)) continue;
      const clean = decodeURIComponent(ref.split(/[?#]/)[0]);
      if (!clean) continue;
      const target = clean.startsWith('/') ? path.join(dist, clean) : path.join(path.dirname(page), clean);
      const file = clean.endsWith('/') ? path.join(target, 'index.html') : target;
      if (!(await exists(file)) && !(await exists(path.join(file, 'index.html')))) problems.push(`${rel}: missing ${ref}`);
    }
    // Resources loaded from other hosts (links to other sites are fine).
    const external = [...html.matchAll(/<(script|link|img|source|video|iframe)\b[^>]*?\s(?:src|href)="(https?:\/\/[^"]+)"[^>]*>/g)]
      .filter((m) => !(m[1] === 'link' && /rel="(canonical|preconnect)"/.test(m[0])))
      .map((m) => m[2]);
    for (const url of new Set(external)) (legacy ? notes : problems).push(`${rel}: loads ${url}`);
  }
  // JSON in data-view-src attributes holds picture sources; check them too.
  for (const page of pages) {
    const html = await fs.readFile(page, 'utf8');
    for (const m of html.matchAll(/data-view-src="([^"]+)"/g)) {
      const json = JSON.parse(m[1].replaceAll('&quot;', '"').replaceAll('&amp;', '&'));
      for (const v of [...json.webp, ...json.avif]) if (!(await exists(path.join(dist, v.url)))) problems.push(`${path.relative(dist, page)}: missing ${v.url}`);
    }
  }
  notes.unshift(`Checked ${pages.length} pages in dist/.`);
} else {
  notes.push('dist/ not built yet; run npm run build to check the output too.');
}

for (const n of notes) console.log('note:', n);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):\n` + problems.map((p) => ' - ' + p).join('\n'));
  process.exit(1);
}
console.log(`OK: ${scripts.length} scripts parse${notes.length ? '' : ''}.`);
