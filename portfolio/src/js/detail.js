import { projects } from './data.js';
import { byId, el, icon, reducedMotion } from './dom.js';
import { lenis } from './scroll.js';
import { projectCover } from './work.js';

// Case-study dialog. Opening a project pushes #<id> so the back button closes it
// and a shared link opens it directly.
let dialog;
let openId = null;
let closeTimer = 0;

function linkButton(label, href, style, iconName) {
  const link = el('a', 'btn ' + style);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener';
  const text = el('span', 't');
  text.append(el('b', '', label));
  link.append(text, icon(iconName));
  return link;
}

function galleryGroup(group) {
  const section = el('section', 'g-group');
  section.append(el('h3', '', group.title));
  const grid = el('div', 'g-grid' + (group.single ? ' single' : ''));
  group.images.forEach((item) => {
    const figure = el('figure');
    if (item.video) {
      const video = el('video');
      video.src = item.src;
      video.controls = true;
      video.playsInline = true;
      video.preload = 'metadata';
      figure.append(video);
    } else {
      const img = new Image();
      img.alt = item.label;
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = () => img.replaceWith(el('div', 'ph', item.label));
      img.src = item.src;
      figure.append(img);
    }
    figure.append(el('figcaption', '', item.label));
    grid.append(figure);
  });
  section.append(grid);
  return section;
}

export function openProject(id) {
  const index = projects.findIndex((project) => project.id === id);
  if (index < 0) return;
  const project = projects[index];
  openId = id;
  clearTimeout(closeTimer);

  byId('d-type').textContent = project.type;
  byId('d-title').textContent = project.name;
  byId('d-desc').textContent = project.description;
  const hero = byId('d-hero');
  hero.replaceChildren(...projectCover(project, 'x').childNodes);
  hero.classList.toggle('contain', !!project.contain);

  const links = byId('d-links');
  const gallery = byId('gallery');
  links.replaceChildren();
  gallery.replaceChildren();
  if (project.pdf) links.append(linkButton('View full presentation', project.pdf, 'solid', 'doc'));
  if (project.url) links.append(linkButton(project.urlLabel || 'Visit website', project.url, project.pdf ? 'line' : 'solid', 'arrow'));
  const groups = project.groups || [{ title: 'Project artwork', images: [{ src: project.cover, label: project.name }], single: true }];
  groups.forEach((group) => gallery.append(galleryGroup(group)));

  const next = projects[(index + 1) % projects.length];
  byId('d-next-name').textContent = next.name;
  byId('d-next').onclick = () => {
    dialog.scrollTo({ top: 0 });
    dialog.classList.remove('open');
    setTimeout(() => openProject(next.id), reducedMotion ? 0 : 650);
  };

  if (!dialog.open) {
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  dialog.scrollTop = 0;
  requestAnimationFrame(() => requestAnimationFrame(() => dialog.classList.add('open')));
  if (lenis) lenis.stop();
  document.body.classList.add('dialog-open');
  if (location.hash !== '#' + id) {
    try {
      history.pushState(null, '', '#' + id);
    } catch {}
  }
  byId('d-close').focus({ preventScroll: true });
}

function closeProject() {
  if (!dialog.open) return;
  dialog.classList.remove('open');
  closeTimer = setTimeout(() => dialog.close(), reducedMotion ? 0 : 950);
}

// Opens or closes the dialog to match the current #hash.
export function syncWithHash() {
  const id = location.hash.slice(1);
  if (projects.some((project) => project.id === id)) {
    if (id !== openId) openProject(id);
  } else if (dialog.open) {
    closeProject();
  }
}

export function initDetail() {
  dialog = byId('detail');
  byId('d-close').onclick = closeProject;
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeProject();
  });
  dialog.addEventListener('close', () => {
    dialog.classList.remove('open');
    dialog.querySelectorAll('video').forEach((video) => video.pause());
    if (lenis) lenis.start();
    document.body.classList.remove('dialog-open');
    openId = null;
    if (projects.some((project) => '#' + project.id === location.hash)) {
      try {
        history.replaceState(null, '', location.pathname + location.search + '#work');
      } catch {}
    }
  });
  addEventListener('hashchange', syncWithHash);
  addEventListener('popstate', syncWithHash);
}
