# Omar El Hallak — Portfolio

Responsive, interactive portfolio for graphic design and AI-assisted creative work. This branch contains the Claude-inspired 3D redesign imported from Omar's supplied archive and refined for responsive layouts, reduced motion, graceful WebGL fallbacks and navigation. The existing production branch is preserved until the redesign is approved.

- Live site: https://omar-portfolio-live.vercel.app/
- Responsive preview: https://omar-portfolio-live-69ym24yai-omarelhallak71-2994s-projects.vercel.app/
- Stack: HTML, CSS and vanilla JavaScript (ES modules). Three.js r170 draws the 3D scenes and Lenis provides smooth scrolling. Both are pinned dev dependencies bundled at build time by esbuild, so the site loads nothing from a CDN.
- Node.js 20 or newer is required for building and local development.

## Getting started

```bash
git clone --branch portfolio-3d https://github.com/omarrix/omarrix.git
cd omarrix/portfolio
npm ci
npm run check
npm run dev
```

Visit http://127.0.0.1:4173. The build verifies the 50 committed media files in `src/assets/` against the checked-in manifest, validates their file types, bundles the JavaScript and generates a static website in `dist/`. No network access is needed once `npm ci` has run and the media files are present.

## Project structure

```
portfolio/
  src/
    index.html        Page sections and navigation
    styles.css        Responsive visual system and breakpoints
    js/               Site source, bundled into dist/app.js by esbuild
      main.js         Entry point; starts each part of the page in order
      data.js         Projects, case-study galleries, experience, education, skills and tools
      work.js         Project grid and filters
      detail.js       Case-study dialog and #hash history
      navigation.js   In-page links, mobile menu, header and active section
      motion.js       Scroll reveals, word marquee, custom cursor and magnetic buttons
      toolkit.js      Toolkit chips (linked to the 3D keypad)
      experience.js   Experience and education lists
      contact.js      WhatsApp brief form and Beirut clock
      loader.js       Intro counter and page reveal
      scroll.js       Lenis smooth scrolling
      scenes-loader.js  WebGL 2 check; loads the 3D chunk and mounts each scene
      scenes.js       Entry of the 3D chunk (dist/chunks/scenes-<hash>.js)
      scenes/         Three.js scenes: stage (renderer and loop), hero logo, skill bubbles,
                      toolkit keypad, globe and its land-dot data
    assets/           Original artwork, PDFs and video (committed; listed in assets.manifest.json)
    fonts/            Self-hosted Geist, Instrument Serif italic and Readex Pro (Arabic)
    og-image.png      1200×630 social share card (built from the site's own mark and fonts)
    favicon.svg       Local copy of the brand favicon
    apple-touch-icon.png
    robots.txt, sitemap.xml
  scripts/
    sync-assets.mjs   Verify original media; re-download any missing file
    bundle.mjs        esbuild settings shared by build and check
    build.mjs         Generate deployable static files
    check.mjs         Pre-build checks (see below)
    serve.mjs         Local preview server
  assets.manifest.json
  package.json, package-lock.json   Pinned esbuild, three and lenis
  vercel.json
  .gitattributes      Keeps media and fonts byte-for-byte (no line-ending conversion)
  .gitignore
```

## Media preservation

All 50 original media files (8.2 MB) are committed in `src/assets/`. They were verified byte-for-byte against the live production copies when they were added. Builds read them from the repository and make no network requests. If a file is ever missing or damaged, `npm run assets` (also run by the build) re-downloads it from the pinned prior Vercel deployment, with the production domain as fallback.

When adding or replacing artwork: put the file in `src/assets/` with a lowercase, hyphenated name (`.webp`, `.png`, `.pdf` or `.mp4`), add it to `assets.manifest.json`, and give replacements a new filename so cached copies are not reused. Plain Git is used rather than Git LFS because Vercel does not fetch LFS files unless LFS is enabled in the project settings.

Three older covers (CLOUD Sun Care, Adventure Time: Infinite and Imagine Magazine) still load from separate `omar-asset-*.vercel.app` deployments; everything else is served from this repository. Those three are low-resolution and are due to be replaced with the original artwork. No account credentials or environment secrets are needed.

## JavaScript and 3D

`npm run build` bundles `src/js/main.js` into `dist/app.js` (about 12 KB brotli: the interface, content and Lenis). The Three.js scenes are split into `dist/chunks/scenes-<hash>.js` (about 136 KB brotli), which is fetched only when the browser supports WebGL 2 and the visitor has not asked for reduced motion. Everyone else keeps the CSS fallbacks in `index.html` and never downloads Three.js. The build fills a `modulepreload` for that chunk into the `<!-- scenes-preload -->` marker in `index.html`, so it starts downloading while the page parses (skipped when the browser has no WebGL 2 or reduced motion is on). The hero waits for it behind the intro counter, which still never takes longer than 1.4 s. The other scenes start as they approach the viewport.

`npm run check` parses every script, bundles the site in memory, and confirms that every local file referenced by `index.html` and `data.js` exists. It fails if Three.js ends up in `app.js`, or if the 3D chunk and the main bundle start sharing code, which would add a request before the page can start. Code under `src/js/scenes/` should therefore not import modules from `src/js/`. Chunk files are content-hashed and served with a one-year immutable cache.

To edit content (project text, gallery images, experience, tools), change `src/js/data.js`.

## SEO and sharing

The canonical URL, Open Graph tags, JSON-LD, `robots.txt` and `sitemap.xml` all point to the production domain `https://omar-portfolio-live.vercel.app/`. Update them together if a custom domain is added. Vercel preview deployments send `X-Robots-Tag: noindex`, so previews are not indexed; the share image only resolves once production serves `og-image.png`.

## Deployment

Automatic deployments use the native Vercel GitHub integration (no personal access token or repository secrets needed). Configure the existing `omar-portfolio-live` project as follows:

- Connected Git repository: `omarrix/omarrix`
- Production branch (Settings → Environments → Production → Branch Tracking): `portfolio-source`
- Root Directory: `portfolio`
- Framework: Other
- Build Command: `npm run check && npm run build`
- Install Command: `npm ci` (set in `vercel.json`, which takes precedence over the dashboard)
- Output Directory: `dist`
- Node.js: 24.x

Pushes to `portfolio-source` trigger production deployments once the Git connection and branch tracking are enabled in Vercel. Branches named `portfolio-*` can be used for preview deployments. The profile's `main` branch remains separate. The build runs the checks above, verifies all 50 committed media assets, bundles the JavaScript and writes static files; a failed build must not replace the currently live site. Review the deployment status after pushing. A dedicated private portfolio repository can replace this temporary branch arrangement later.

Portfolio artwork and branding remain the property of their respective owners. No open-source license is granted for the artwork by this backup.

## 3D redesign preview

The `portfolio-3d` branch uses the uploaded artifact’s original Three.js scenes, project case studies and font assets. The original minified bundle was converted into the readable modules in `src/js/` with the same behaviour, content and artwork. The content arrays were compared field by field against the old bundle, and the logo paths, shaders and globe data were copied from it verbatim. WebGL scenes lazy-load and have visual fallbacks when the device does not support WebGL or reduced motion is requested. Media is now committed; the manifest and restoration script remain as a safety net. Desktop and mobile fallback rendering and case-study navigation were smoke-tested locally; GPU rendering still requires real-device QA.
