import { projects, projectFilters } from './data.js';
import { byId, el } from './dom.js';
import { lenis } from './scroll.js';

let cards = [];
let activeFilter = 'All';

// Cover artwork on its brand colour. The project name shows until the image loads,
// and stays if the image fails, so a missing file never leaves an empty tile.
export function projectCover(project, className) {
  const wrap = el('div', className + (project.contain ? ' contain' : ''));
  const pic = el('div', 'pic');
  pic.style.background = project.bg;
  pic.append(el('span', 'fb', project.name));
  const img = new Image();
  img.alt = project.name;
  img.decoding = 'async';
  img.loading = 'lazy';
  img.onerror = () => img.remove();
  img.onload = () => pic.querySelector('.fb')?.remove();
  img.src = project.cover;
  pic.append(img);
  wrap.append(pic);
  return wrap;
}

export function initWork(openProject) {
  const grid = byId('projects');
  cards = projects.map((project) => {
    const card = el('button', 'card');
    card.type = 'button';
    card.setAttribute('aria-label', 'Open ' + project.name + ' case study');
    card.dataset.cursor = 'view';
    const info = el('div', 'info');
    info.append(el('h3', '', project.name), el('small', '', project.type));
    card.append(projectCover(project, 'vis'), info);
    card.onclick = () => openProject(project.id);
    grid.append(card);
    return card;
  });

  const filters = byId('filters');
  projectFilters.forEach((name) => {
    const count = name === 'All' ? projects.length : projects.filter((project) => project.category === name).length;
    const button = el('button', '', name);
    button.type = 'button';
    button.setAttribute('aria-pressed', String(name === activeFilter));
    button.append(el('sup', '', String(count)));
    button.onclick = () => {
      activeFilter = name;
      [...filters.children].forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      applyFilter(true);
    };
    filters.append(button);
  });

  applyFilter(false);
}

function applyFilter(animate) {
  let shown = 0;
  cards.forEach((card, index) => {
    const match = activeFilter === 'All' || projects[index].category === activeFilter;
    card.classList.toggle('hide', !match);
    if (!match) return;
    shown++;
    if (animate) {
      card.classList.remove('in');
      requestAnimationFrame(() => requestAnimationFrame(() => card.classList.add('in')));
    }
  });
  byId('total').textContent = '(' + String(shown).padStart(2, '0') + ')';
  if (animate && lenis) lenis.resize();
}
