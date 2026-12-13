// Work index: filters and the grid/list switch rearrange the same items with Flip,
// so every project visibly travels to its new place.
import { gsap, Flip, ScrollTrigger, motionOK } from '../core/director.js';

export function init() {
  const list = document.querySelector('[data-index-list]');
  if (!list) return;
  const items = [...list.querySelectorAll('.wi')];
  const filters = [...document.querySelectorAll('[data-filter]')];
  const views = [...document.querySelectorAll('[data-view]')];
  const count = document.querySelector('[data-index-count]');
  const empty = document.querySelector('[data-index-empty]');

  const rearrange = (change) => {
    const state = motionOK ? Flip.getState(items) : null;
    change();
    if (!state) return;
    Flip.from(state, {
      duration: 0.75,
      ease: 'power3.inOut',
      stagger: 0.03,
      absolute: true,
      nested: true,
      prune: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.9, duration: 0.4, ease: 'power2.in' }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  };

  const apply = (cat) => {
    let shown = 0;
    for (const it of items) {
      const on = cat === 'All' || it.dataset.cat === cat;
      it.hidden = !on;
      if (on) shown++;
    }
    for (const f of filters) f.setAttribute('aria-pressed', String(f.dataset.filter === cat));
    count.textContent = cat === 'All' ? `${shown} projects` : `${shown} ${shown === 1 ? 'project' : 'projects'} in ${cat}`;
    empty.hidden = shown > 0;
  };

  for (const f of filters) f.addEventListener('click', () => rearrange(() => apply(f.dataset.filter)));
  for (const v of views)
    v.addEventListener('click', () =>
      rearrange(() => {
        list.dataset.layout = v.dataset.view;
        for (const b of views) b.setAttribute('aria-pressed', String(b === v));
      }),
    );
}
