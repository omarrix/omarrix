import { esc, arrow, icons, picture } from '../lib/html.mjs';
import { layout } from './layout.mjs';
import { projects, categories } from '../../src/data/projects.mjs';
import { lab } from '../../src/data/site.mjs';

export function workIndex({ media, assets }) {
  const body = `<main id="main" class="index-page" data-work-index>
  <header class="page-head">
    <h1 class="t-display" data-split>Work</h1>
    <p class="page-head__lede t-statement" data-enter>Eight projects across brand identity, packaging, product concepts, digital and editorial design.</p>
  </header>
  <div class="index-tools" data-enter>
    <div class="index-filters" role="group" aria-label="Filter by discipline">
      <button type="button" aria-pressed="true" data-filter="All">All</button>
      ${categories.map((c) => `<button type="button" aria-pressed="false" data-filter="${c}">${c}</button>`).join('\n      ')}
    </div>
    <div class="index-view" role="group" aria-label="Layout">
      <button type="button" class="icon-button" aria-pressed="true" data-view="grid" aria-label="Show as a grid">${icons.grid}</button>
      <button type="button" class="icon-button" aria-pressed="false" data-view="list" aria-label="Show as a list">${icons.list}</button>
    </div>
  </div>
  <p class="index-count t-small" role="status" data-index-count>${projects.length} projects</p>
  <ul class="index-list" data-index-list data-layout="grid">
    ${projects
      .map(
        (p) => `<li class="wi" data-cat="${p.category}" data-flip-id="${p.id}">
      <a class="wi__link" href="/work/${p.slug}/" data-cursor="View">
        <span class="wi__media frame${p.coverContain ? ' frame--contain' : ''}" style="--tone:${p.tone.bg}">${picture(media[p.cover], { alt: '', sizes: '(max-width: 760px) 92vw, 30vw' })}</span>
        <span class="wi__name">${esc(p.name)}</span>
        <span class="wi__type t-small">${esc(p.type)}</span>
      </a>
    </li>`,
      )
      .join('\n    ')}
  </ul>
  <p class="index-empty t-statement" data-index-empty hidden>No projects in this discipline yet.</p>
</main>`;
  return layout({ page: 'work', title: 'Work', path: '/work/', body, assets, description: 'Every project by Omar El Hallak: brand identity, packaging, product concepts, digital and editorial design.' });
}

export function labHub({ assets, labShots }) {
  const body = `<main id="main" class="lab-page">
  <header class="page-head">
    <h1 class="t-display" data-split>Lab</h1>
    <p class="page-head__lede t-statement" data-enter>Experiments in interaction, sound and play. They are optional; the professional work lives on the home page.</p>
  </header>
  <ul class="lab-page__list">
    ${[{ id: 'interface', title: 'Interface Lab', href: '/#lab', text: 'Eight working component studies, on the home page.', shot: 'lab-interface' }, ...lab.filter((x) => x.id !== 'interface'), { id: 'play', title: 'Play the portfolio', href: '/lab/editions/?style=pixel&play=1', text: 'Walk a pixel world and visit each project as a station.', shot: 'lab-play' }]
      .map(
        (x) => `<li data-enter><a class="lab-row" href="${x.href}">
      <span class="lab-row__shot frame">${labShots[x.shot] ? picture(labShots[x.shot], { alt: '', sizes: '(max-width: 760px) 92vw, 40vw' }) : ''}</span>
      <span class="lab-row__title t-headline">${esc(x.title)}</span>
      <span class="lab-row__text">${esc(x.text)}</span>
      <span class="lab-row__go link">Open ${arrow}</span>
    </a></li>`,
      )
      .join('\n    ')}
  </ul>
</main>`;
  return layout({ page: 'lab', title: 'Lab', path: '/lab/', body, assets, description: 'Interactive experiments by Omar El Hallak: a vinyl record wall, a WebGL motion study, interface studies and a playable pixel portfolio.' });
}

export function notFound({ assets }) {
  const body = `<main id="main" class="lost">
  <h1 class="t-display" data-split>Not in the case.</h1>
  <p class="t-statement" data-enter>This page does not exist, or it moved when the portfolio was rebuilt.</p>
  <p data-enter><a class="button" href="/">Back to the portfolio ${arrow}</a></p>
</main>`;
  return layout({ page: 'lost', title: 'Page not found', path: '/404', body, assets });
}
