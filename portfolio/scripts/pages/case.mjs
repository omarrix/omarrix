import { esc, arrow, icons, picture } from '../lib/html.mjs';
import { layout } from './layout.mjs';
import { projects } from '../../src/data/projects.mjs';

function group(g, p, media) {
  const id = `${p.id}-${g.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const head = `<h2 class="cs-group__title t-headline" id="${id}" data-split>${esc(g.title)}</h2>`;

  if (g.kind === 'pages') {
    return `<section class="cs-group cs-pages" aria-labelledby="${id}" data-pages>
  <div class="cs-pages__pin" data-pages-pin>
    <div class="cs-pages__head">${head}${p.pdf ? `<a class="link" href="/assets/${p.pdf}" target="_blank" rel="noopener">Open the full presentation (PDF) ${arrow}</a>` : ''}</div>
    <ol class="cs-pages__track" data-pages-track>
      ${g.images
        .map(
          (im, i) => `<li class="cs-page"><figure class="frame" style="--ar:${media[im.src].w}/${media[im.src].h}">${picture(media[im.src], { alt: im.alt, sizes: '(max-width: 760px) 86vw, 62vw', eager: false })}</figure><span class="t-small cs-page__n">Page ${i + 1} of ${g.images.length}</span></li>`,
        )
        .join('\n      ')}
    </ol>
  </div>
</section>`;
  }

  if (g.kind === 'mark') {
    const im = g.images[0];
    return `<section class="cs-group cs-mark" aria-labelledby="${id}">
  ${head}
  <figure class="cs-mark__frame frame frame--contain" data-reveal-media>${picture(media[im.src], { alt: im.alt, sizes: '(max-width: 760px) 92vw, 60vw' })}</figure>
</section>`;
  }

  if (g.kind === 'pair') {
    return `<section class="cs-group cs-pair" aria-labelledby="${id}">
  ${head}
  <div class="cs-pair__grid">
    ${g.images.map((im) => `<figure class="frame frame--contain cs-pair__item" data-reveal-media>${picture(media[im.src], { alt: im.alt, sizes: '(max-width: 760px) 92vw, 45vw' })}<figcaption class="t-small">${esc(im.alt)}</figcaption></figure>`).join('\n    ')}
  </div>
</section>`;
  }

  if (g.kind === 'video') {
    return `<section class="cs-group cs-video" aria-labelledby="${id}">
  ${head}
  <figure class="cs-video__frame frame" data-reveal-media>
    <video controls muted loop playsinline preload="metadata" poster="${media[g.poster].fallback}" data-autoplay aria-label="${esc(g.label)}"><source src="/assets/${g.src}" type="video/mp4"></video>
  </figure>
</section>`;
  }

  if (g.kind === 'configurator') {
    return `<section class="cs-group cs-config" aria-labelledby="${id}" data-config>
  <div class="cs-config__head">${head}<p class="cs-config__intro">Each box is personalized: choose a design, then turn it to see every side.</p></div>
  <div class="cs-config__tabs" role="tablist" aria-label="Box designs" data-config-tabs hidden>
    ${g.themes.map((t, i) => `<button type="button" role="tab" id="tab-${t.id}" aria-controls="panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-theme-tab="${t.id}">${esc(t.label)}</button>`).join('\n    ')}
  </div>
  ${g.themes
    .map(
      (t, i) => `<div class="cs-config__panel" role="tabpanel" id="panel-${t.id}" aria-labelledby="tab-${t.id}" data-theme-panel="${t.id}">
    <h3 class="cs-config__name t-statement">${esc(t.label)}-inspired design</h3>
    <div class="cs-config__stage">
      <figure class="cs-config__main frame" data-config-main>${picture(media[t.images[0].src], { alt: t.images[0].alt, sizes: '(max-width: 760px) 92vw, 44vw', eager: false })}</figure>
      <ul class="cs-config__views" aria-label="Views">
        ${t.images
          .map(
            (im, j) => `<li><button type="button" class="cs-config__view frame" aria-pressed="${j === 0}" data-view-src="${esc(JSON.stringify(media[im.src]))}" data-view-alt="${esc(im.alt)}"><span class="visually-hidden">${esc(im.view)} view</span>${picture(media[im.src], { alt: '', sizes: '120px' })}<span class="cs-config__view-label t-small" aria-hidden="true">${esc(im.view[0].toUpperCase() + im.view.slice(1))}</span></button></li>`,
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>`,
    )
    .join('\n  ')}
</section>`;
  }
  return '';
}

// Readable label colour for a swatch
function ink(hex) {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.22 ? '#12100e' : '#f2eee8';
}

export function caseStudy({ p, media, assets }) {
  const index = projects.indexOf(p);
  const next = projects[(index + 1) % projects.length];
  const cover = media[p.cover];
  const nextCover = media[next.cover];
  const pal = (cover.palette || []).slice(0, 5);
  const links = [...p.links];
  if (p.pdf) links.unshift({ label: 'Full presentation (PDF)', href: `/assets/${p.pdf}` });

  const body = `<main id="main" class="cs${p.lowRes ? ' cs--small-media' : ''}" style="--cs-bg:${p.tone.bg};--cs-ink:${p.tone.ink}" data-case-page>
  <section class="cs-hero" aria-labelledby="cs-title">
    <div class="cs-hero__text">
      <a class="cs-hero__back link t-small" href="/#work">${'<span aria-hidden="true">←</span>'} Selected work</a>
      <h1 class="cs-hero__title t-display" id="cs-title" style="--len:${p.name.length}" data-split>${esc(p.name)}</h1>
      <p class="cs-hero__type t-statement" data-enter>${esc(p.type)}</p>
    </div>
    <figure class="cs-hero__media frame${p.coverContain ? ' frame--contain' : ''}" style="--ar:${cover.w}/${cover.h}" data-hero-media>
      ${picture(cover, { alt: p.coverAlt, sizes: p.lowRes ? '440px' : '(max-width: 760px) 100vw, 92vw', eager: true })}
    </figure>
    ${p.coverCaption ? `<p class="cs-hero__caption t-small">${esc(p.coverCaption)}</p>` : ''}
  </section>

  <section class="cs-overview" aria-labelledby="overview-title">
    <h2 class="cs-overview__title t-headline" id="overview-title" data-split>Overview</h2>
    <div class="cs-overview__text">
      <p class="t-statement" data-enter>${esc(p.summary)}</p>
      ${p.detail ? `<p data-enter>${esc(p.detail)}</p>` : ''}
    </div>
    <dl class="cs-facts" data-enter>
      <div><dt>Discipline</dt><dd>${p.disciplines.map(esc).join(', ')}</dd></div>
      <div><dt>Elements</dt><dd>${p.scope.map(esc).join(', ')}</dd></div>
      ${links.length ? `<div><dt>Links</dt><dd class="cs-facts__links">${links.map((l) => `<a class="link" href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)} ${arrow}</a>`).join('')}</dd></div>` : ''}
    </dl>
  </section>

  ${
    pal.length
      ? `<section class="cs-palette" aria-labelledby="palette-title">
    <h2 class="cs-palette__title t-statement" id="palette-title">Colours sampled from the artwork</h2>
    <ul class="cs-palette__list">
      ${pal.map((c) => `<li class="swatch" style="--c:${c.hex};--ci:${ink(c.hex)};flex-grow:${Math.max(0.6, c.share * 10).toFixed(2)}" data-swatch><span class="swatch__hex t-small">${c.hex.toUpperCase()}</span></li>`).join('\n      ')}
    </ul>
  </section>`
      : ''
  }

  ${p.groups.map((g) => group(g, p, media)).join('\n  ')}

  <nav class="cs-next" aria-label="Next project" style="--next-bg:${next.tone.bg};--next-ink:${next.tone.ink}">
    <a class="cs-next__link" href="/work/${next.slug}/" data-next-link data-cursor="Next">
      <span class="t-small">Next project</span>
      <span class="cs-next__name t-headline">${esc(next.name)}</span>
      <span class="cs-next__type">${esc(next.type)}</span>
      <span class="cs-next__media frame${next.coverContain ? ' frame--contain' : ''}">${picture(nextCover, { alt: '', sizes: '(max-width: 760px) 60vw, 28vw' })}</span>
    </a>
  </nav>
</main>`;

  return layout({
    page: 'case',
    title: p.name,
    description: `${p.name}: ${p.summary} ${p.detail}`.trim(),
    path: `/work/${p.slug}/`,
    body,
    assets,
    image: cover.webp.find((v) => v.w >= 960)?.url,
    preload: [`as="image" href="${cover.fallback}" type="image/webp"`],
  });
}
