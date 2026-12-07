# Omar El Hallak — Portfolio

Responsive, interactive portfolio for graphic design and AI-assisted creative work. This branch contains the Claude-inspired 3D redesign imported from Omar's supplied archive and refined for responsive layouts, reduced motion, graceful WebGL fallbacks and navigation. The existing production branch is preserved until the redesign is approved.

- Live site: https://omar-portfolio-live.vercel.app/
- Responsive preview: https://omar-portfolio-live-69ym24yai-omarelhallak71-2994s-projects.vercel.app/
- Stack: HTML, CSS and vanilla JavaScript; no third-party package dependencies.
- Node.js 20 or newer is required for building and local development.

## Getting started

```bash
git clone --branch portfolio-3d https://github.com/omarrix/omarrix.git
cd omarrix/portfolio
npm run check
npm run dev
```

Visit http://127.0.0.1:4173. The build automatically restores the 50 original portfolio media files into `src/assets/` using the checked-in manifest, validates their file types, and generates a static website in `dist/`.

## Project structure

```
portfolio/
  src/
    index.html        Page sections and navigation
    styles.css        Responsive visual system and breakpoints
    app.js            Project data, galleries, carousel and contact interactions
    assets/           Original artwork, PDFs and video (restored by npm run assets)
    fonts/            Self-hosted Geist, Instrument Serif italic and Readex Pro (Arabic)
    og-image.png      1200×630 social share card (built from the site's own mark and fonts)
    favicon.svg       Local copy of the brand favicon
    apple-touch-icon.png
    robots.txt, sitemap.xml
  scripts/
    sync-assets.mjs   Restore and verify original media
    build.mjs         Generate deployable static files
    serve.mjs         Local preview server
  assets.manifest.json
  package.json
  vercel.json
  .gitignore
```

## Media preservation

The source files and complete asset manifest are versioned here. Binary artwork is not yet committed; it is restored from the pinned prior Vercel deployment, with the existing production domain as fallback. A few older project cover images retain their original external URLs. For a fully independent archive, run `npm run assets` and commit the restored binary files; also archive the externally hosted legacy covers and brand logo separately. No account credentials or environment secrets are needed.

## SEO and sharing

The canonical URL, Open Graph tags, JSON-LD, `robots.txt` and `sitemap.xml` all point to the production domain `https://omar-portfolio-live.vercel.app/`. Update them together if a custom domain is added. Vercel preview deployments send `X-Robots-Tag: noindex`, so previews are not indexed; the share image only resolves once production serves `og-image.png`.

## Deployment

Automatic deployments use the native Vercel GitHub integration (no personal access token or repository secrets needed). Configure the existing `omar-portfolio-live` project as follows:

- Connected Git repository: `omarrix/omarrix`
- Production branch (Settings → Environments → Production → Branch Tracking): `portfolio-source`
- Root Directory: `portfolio`
- Framework: Other
- Build Command: `npm run check && npm run build`
- Install Command: `echo No dependencies`
- Output Directory: `dist`
- Node.js: 24.x

Pushes to `portfolio-source` trigger production deployments once the Git connection and branch tracking are enabled in Vercel. Branches named `portfolio-*` can be used for preview deployments. The profile's `main` branch remains separate. The build validates JavaScript syntax, restores and checks all 50 local media assets, and builds static files; a failed build must not replace the currently live site. Review the deployment status after pushing. A dedicated private portfolio repository can replace this temporary branch arrangement later.

Portfolio artwork and branding remain the property of their respective owners. No open-source license is granted for the artwork by this backup.

## 3D redesign preview

The `portfolio-3d` branch uses the uploaded artifact’s original bundled Three.js implementation, original project case studies and font assets. The JavaScript bundle is intentionally retained intact apart from targeted stability and accessibility improvements. WebGL scenes lazy-load and have visual fallbacks when the device does not support WebGL or reduced motion is requested. The existing media manifest and build restoration pipeline are unchanged. Desktop and mobile fallback rendering and case-study navigation were smoke-tested locally; GPU rendering still requires real-device QA.
