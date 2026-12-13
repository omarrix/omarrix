// Carries the earlier site's interactive experiences into /lab/ unchanged in behaviour:
// rewrites their paths, swaps remote fonts and CDN scripts for local ones, and extracts
// the pieces the new home page reuses (the interface studies and the toolkit marks).
import fs from 'node:fs/promises';
import path from 'node:path';

export function grab(html, marker) {
  const start = html.indexOf(marker);
  if (start < 0) return null;
  const open = html.lastIndexOf('<', start);
  const tag = html.slice(open + 1).match(/^[a-zA-Z0-9-]+/)[0];
  const re = new RegExp(`<(/?)${tag}(?=[\\s>])[^>]*>`, 'g');
  re.lastIndex = open;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[0].endsWith('/>')) continue;
    depth += m[1] ? -1 : 1;
    if (depth === 0) return html.slice(open, re.lastIndex);
  }
  return null;
}

const localFontFaces = (families) =>
  families
    .map((f) => `@font-face{font-family:'${f}';src:url('/fonts/mona-sans.woff2') format('woff2');font-weight:200 900;font-stretch:75% 125%;font-display:swap}`)
    .join('');

// A small, consistent way back to the portfolio on every lab page.
const labReturn = (name) => `<a class="lab-return" href="/lab/" aria-label="Back to the lab index">Lab <span aria-hidden="true">/</span> ${name}</a>
<style>.lab-return{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483000;display:inline-flex;align-items:center;gap:.45em;min-height:44px;padding:0 18px;background:#0d0c0b;color:#f2eee8;font:600 14px/1 'Mona Sans',system-ui,sans-serif;letter-spacing:-.005em;text-decoration:none;border-radius:0}.lab-return:hover{background:#ff5a24;color:#140703}.lab-return:focus-visible{outline:2px solid #ff5a24;outline-offset:3px}@font-face{font-family:'Mona Sans';src:url('/fonts/mona-sans.woff2') format('woff2');font-weight:200 900;font-stretch:75% 125%;font-display:swap}</style>`;

// The site always plays its full motion, whatever the system's reduced-motion setting,
// so the lab pages' own reduced-motion queries are rewritten to never match.
const fullMotion = (text) =>
  text
    .replace(/@media\s*\(prefers-reduced-motion:\s*reduce\)/g, '@media not all')
    .replace(/(['"])\(prefers-reduced-motion:\s*reduce\)\1/g, '$1not all$1');

export async function prepareLegacy({ src, out, esbuild, prod, projects }) {
  const legacy = path.join(src, 'legacy');
  const dest = path.join(out, 'legacy');
  await fs.mkdir(dest, { recursive: true });
  const read = (f) => fs.readFile(path.join(legacy, f), 'utf8');
  const slugById = Object.fromEntries(projects.map((p) => [p.id, p.slug]));

  // Stylesheets and classic scripts, with root-relative paths
  for (const f of await fs.readdir(legacy)) {
    if (f.endsWith('.html') || f === 'particle-lab.js') continue;
    let text = fullMotion(await read(f));
    if (f === 'app.js') {
      text = text.replace("const A='assets/'", "const A='/assets/'").replaceAll("'/record-wall.html?project='", "'/lab/record-wall/?project='");
    }
    if (f === 'record-wall.js') {
      text = text.replace("href='/?project='+encodeURIComponent(r.p.id)+'#work'", "href='/work/'+({" + Object.entries(slugById).map(([k, v]) => `'${k}':'${v}'`).join(',') + "})[r.p.id]+'/'");
      text = text.replaceAll('/particle-lab.html', '/lab/motion/');
    }
    if (f === 'particle-lab.css') {
      text = text.replace(/@font-face\{font-family:Geist;[^}]*\}/, localFontFaces(['Geist'])).replace(/@font-face\{font-family:Geist Mono;[^}]*\}/, localFontFaces(['Geist Mono']));
    }
    await fs.writeFile(path.join(dest, f), text);
  }

  // Motion Lab: bundle Three.js locally instead of loading it from a CDN, and load the model from this site
  await esbuild.build({
    entryPoints: [path.join(legacy, 'particle-lab.js')],
    bundle: true,
    splitting: true,
    format: 'esm',
    outdir: path.join(dest, 'motion'),
    minify: prod,
    alias: { 'three/addons': 'three/examples/jsm' },
    target: ['es2020'],
    legalComments: 'none',
    logLevel: 'warning',
    plugins: [
      {
        name: 'local-model',
        setup(build) {
          build.onLoad({ filter: /particle-lab\.js$/ }, async (args) => ({
            contents: fullMotion(await fs.readFile(args.path, 'utf8')).replace(/MODEL="https:[^"]+\.glb"/, 'MODEL="/lab/motion/model.glb"'),
            loader: 'js',
          }));
        },
      },
    ],
  });

  const page = async (file, outRel, transform) => {
    let html = fullMotion(await read(file));
    html = transform(html);
    const target = path.join(out, outRel);
    await fs.mkdir(path.dirname(target), { recursive: true });
    await fs.writeFile(target, html);
  };

  // Classic editions (Studio, Pixel, Sticker), the pixel game and the vending machine
  await page('editions.html', 'lab/editions/index.html', (html) =>
    html
      .replace(/(href|src)="([a-z-]+\.(?:css|js))(\?v=\d+)?"/g, (_, a, f, v = '') => `${a}="/legacy/${f}${v}"`)
      .replaceAll('href="/record-wall.html"', 'href="/lab/record-wall/"')
      .replaceAll('href="/particle-lab.html"', 'href="/lab/motion/"')
      .replace('https://omar-asset-logo.vercel.app/logo.svg', '/favicon.svg')
      .replace(/<title>[^<]*<\/title>/, '<title>Editions — Lab — Omar El Hallak</title><link rel="canonical" href="https://omar-portfolio.omarelhallak71.workers.dev/lab/editions/"><meta name="robots" content="noindex">')
      .replace(
        '</body>',
        `${labReturn('Editions')}<script>addEventListener('load',function(){if(/[?&]play=1/.test(location.search)){var b=document.getElementById('game-launch');if(b)setTimeout(function(){b.click()},350)}})</script></body>`,
      ),
  );

  await page('record-wall.html', 'lab/record-wall/index.html', (html) =>
    html
      .replace(/<link rel="preconnect"[^>]*>/g, '')
      .replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, `<style>${localFontFaces(['Manrope', 'JetBrains Mono'])}</style>`)
      .replace('/record-wall.css?v=1', '/legacy/record-wall.css?v=2')
      .replace(/\/record-wall\.js\?v=\d+/, '/legacy/record-wall.js?v=3')
      .replaceAll('/particle-lab.html', '/lab/motion/')
      .replace('</body>', `${labReturn('Record Wall')}</body>`),
  );

  await page('particle-lab.html', 'lab/motion/index.html', (html) =>
    html
      .replace(/<link rel="preconnect"[^>]*>/g, '')
      .replace(/<script type="importmap">[\s\S]*?<\/script>/, '')
      .replace('/particle-lab.css?v=1', '/legacy/particle-lab.css?v=2')
      .replace(/<script([^>]*)src="\/particle-lab\.js\?v=\d+"/, '<script$1src="/legacy/motion/particle-lab.js"')
      .replaceAll('/record-wall.html', '/lab/record-wall/')
      .replace('</body>', `${labReturn('Motion Lab')}</body>`),
  );
  await fs.copyFile(path.join(src, 'lab', 'motion', 'model.glb'), path.join(out, 'lab', 'motion', 'model.glb'));

  // Pieces reused on the home page
  const editions = await read('editions.html');
  const labGrid = grab(editions, 'class="lab-grid"');
  if (!labGrid) throw new Error('Could not find the interface studies in the earlier page.');
  const toolGlyphs = {};
  for (const m of editions.matchAll(/class="toolkit-item"/g)) {
    const item = grab(editions.slice(m.index - 5), 'class="toolkit-item"');
    const glyph = grab(item, 'class="tool-glyph');
    const name = item.match(/<strong>([^<]+)<\/strong>/)?.[1];
    const cls = glyph?.match(/^<span class="tool-glyph ([^"]*)"/)?.[1] || '';
    if (glyph && name) toolGlyphs[name.replaceAll('&amp;', '&')] = { cls, html: glyph.replace(/^<span[^>]*>/, '').replace(/<\/span>$/, '') };
  }
  return { labGrid, toolGlyphs };
}
