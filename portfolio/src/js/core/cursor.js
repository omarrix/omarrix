// The cursor: a glowing rounded triangle that trails the pointer, top corner first. It
// brightens over anything clickable and straightens into a play button with a label over
// the work ("View", "Open", "Next").
// Mouse and trackpad only; touch screens and text fields keep the system cursor.
import { gsap, finePointer } from './director.js';

const clickable = 'a, button, [role="tab"], label, summary, select, [data-magnetic]';
const typing = 'input:not([type="checkbox"], [type="radio"], [type="submit"], [type="button"]), textarea, [contenteditable="true"]';

// A rounded triangle: a dark body inside a thin orange rim. The thick lit edge and the glow
// are drawn by the wrapper (.cursor__light), which never rotates, so the light keeps coming
// from the same side whichever way the triangle points.
const tri = 'M24 16 L24 84 L84 50 Z';
const shape = `<span class="cursor__light"><svg class="cursor__shape" viewBox="0 0 100 100" aria-hidden="true">
<defs><linearGradient id="cursor-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a2621"/><stop offset=".6" stop-color="#1d110e"/><stop offset="1" stop-color="#120907"/></linearGradient></defs>
<path d="${tri}" fill="#ff7a2e" stroke="#ff7a2e" stroke-width="22" stroke-linejoin="round"/>
<path d="${tri}" fill="url(#cursor-body)" stroke="url(#cursor-body)" stroke-width="15" stroke-linejoin="round"/>
</svg></span>`;

export function initCursor() {
  if (!finePointer) return;
  const root = document.documentElement;
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = shape + '<span class="cursor__label"></span>';
  document.body.append(el);
  const label = el.querySelector('.cursor__label');
  root.classList.add('has-cursor');

  gsap.set(el, { autoAlpha: 0 });
  const toX = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
  const toY = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });

  let shown = false;
  let target = null;
  const show = (on) => {
    if (on === shown) return;
    shown = on;
    gsap.to(el, { autoAlpha: on ? 1 : 0, duration: 0.2, overwrite: 'auto' });
  };
  const state = (name, text = '') => {
    if (el.dataset.state === name && label.textContent === text) return;
    el.dataset.state = name;
    label.textContent = text;
  };
  const read = () => {
    const t = target;
    if (!t?.closest) return state('');
    if (t.closest(typing)) return state('text');
    const named = t.closest('[data-cursor]');
    if (named) return state('label', named.dataset.cursor);
    if (t.closest('.hero[data-pick]')) return state('label', 'Open');
    if (t.closest(clickable)) return state('link');
    state('');
  };

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return show(false);
      if (!shown) gsap.set(el, { x: e.clientX, y: e.clientY });
      toX(e.clientX);
      toY(e.clientY);
      target = e.target;
      read();
      show(true);
    },
    { passive: true },
  );
  root.addEventListener('mouseleave', () => show(false));
  addEventListener('blur', () => show(false));
  addEventListener('pointerdown', () => el.classList.add('is-down'));
  addEventListener('pointerup', () => el.classList.remove('is-down'));

  // The 3D case marks the hero while a print is under the pointer; follow that at once.
  const hero = document.querySelector('.hero');
  if (hero) new MutationObserver(read).observe(hero, { attributes: true, attributeFilter: ['data-pick'] });
}
