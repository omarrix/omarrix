# Omar El Hallak — Portfolio

Responsive, interactive portfolio for graphic design and AI-assisted creative work. This is the source of the December 7, 2026 desktop/mobile refinement; the production site is not changed by this source backup.

- Live site: https://omar-portfolio-live.vercel.app/
- Responsive preview: https://omar-portfolio-live-69ym24yai-omarelhallak71-2994s-projects.vercel.app/
- Stack: HTML, CSS and vanilla JavaScript; no third-party package dependencies.
- Node.js 20 or newer is required for building and local development.

## Getting started

```bash
git clone --branch portfolio-source https://github.com/omarrix/omarrix.git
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

## Deployment

This backup is intentionally isolated on the `portfolio-source` branch of the profile repository. It does not change the profile's `main` branch. For a dedicated repository, create a private repository named `portfolio`, copy this folder into its root, commit the media files, and connect that repository to the existing Vercel project. Until then, deploy only after reviewing the preview. For this branch's layout, set the Vercel root directory to `portfolio`; for a dedicated repository use the root directory. The configuration builds to `dist/`.

Portfolio artwork and branding remain the property of their respective owners. No open-source license is granted for the artwork by this backup.
