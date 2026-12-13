// The frame around every page: header, phone menu, in-page navigation, magnetic
// buttons. Navigation always lands on a settled composition (see director.goTo).
import { gsap, ScrollTrigger, lenis, motionOK, finePointer, goTo, stopScroll } from './director.js';

const home = document.body.dataset.page === 'home';

function initBar() {
  const bar = document.querySelector('[data-bar]');
  if (!bar) return;
  let last = window.scrollY;
  // Where a nav jump landed: the header stays until the reader scrolls on from there.
  let landed = null;
  const update = (y, dir) => {
    if (document.documentElement.classList.contains('menu-open')) {
      bar.dataset.state = 'solid';
      return;
    }
    if (landed !== null && Math.abs(y - landed) < 160) {
      bar.dataset.state = y < 24 ? '' : 'solid';
      return;
    }
    landed = null;
    bar.dataset.state = y < 24 ? '' : dir > 0 && y > 360 ? 'hidden' : 'solid';
  };
  document.addEventListener('director:arrive', () => {
    landed = window.scrollY;
    update(landed, 0);
  });
  if (lenis) lenis.on('scroll', ({ scroll, direction }) => update(scroll, direction));
  else
    addEventListener(
      'scroll',
      () => {
        const y = window.scrollY;
        update(y, y > last ? 1 : -1);
        last = y;
      },
      { passive: true },
    );
  // Keyboard users always see where focus is.
  bar.addEventListener('focusin', () => (bar.dataset.state = 'solid'));
  update(window.scrollY, 0);
}

function initMenu() {
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  if (!toggle || !menu) return;
  const label = toggle.querySelector('span');
  const focusables = () => [toggle, ...menu.querySelectorAll('a')];
  const setOpen = (open, { restoreFocus = true } = {}) => {
    toggle.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Close' : 'Menu';
    menu.toggleAttribute('data-open', open);
    document.documentElement.classList.toggle('menu-open', open);
    stopScroll(open);
    if (open) setTimeout(() => menu.querySelector('a')?.focus(), 80);
    else if (restoreFocus) toggle.focus();
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false, { restoreFocus: false });
  });
  document.addEventListener('keydown', (e) => {
    if (toggle.getAttribute('aria-expanded') !== 'true') return;
    if (e.key === 'Escape') setOpen(false);
    if (e.key === 'Tab') {
      const list = focusables();
      const i = list.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) {
        e.preventDefault();
        list.at(-1).focus();
      } else if (!e.shiftKey && i === list.length - 1) {
        e.preventDefault();
        list[0].focus();
      }
    }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', (e) => {
    if (e.matches && toggle.getAttribute('aria-expanded') === 'true') setOpen(false, { restoreFocus: false });
  });
}

function initAnchors() {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash) return;
    const id = decodeURIComponent(url.hash.slice(1));
    if (!id) return;
    if (!goTo(id)) return;
    e.preventDefault();
    if (location.hash !== url.hash) history.pushState(null, '', url.hash);
  });
  addEventListener('popstate', () => {
    const id = location.hash.slice(1);
    goTo(id || 'top', { instant: true, focus: false });
  });
}

// Created after the page's own scenes, so it measures with every pin in place.
export function initCurrent() {
  if (!home) return;
  const links = [...document.querySelectorAll('.bar__nav [data-nav]')];
  for (const link of links) {
    const section = document.getElementById(link.dataset.nav);
    if (!section) continue;
    ScrollTrigger.create({
      trigger: section,
      start: 'top 55%',
      end: 'bottom 55%',
      onToggle: (self) => {
        if (self.isActive) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      },
    });
  }
}

// Buttons lean toward the pointer. Uses CSS variables so :active scaling still works.
function initMagnetic() {
  if (!motionOK || !finePointer) return;
  for (const el of document.querySelectorAll('[data-magnetic]')) {
    const p = { x: 0, y: 0 };
    const apply = () => el.style.setProperty('--m', `${p.x.toFixed(2)}px, ${p.y.toFixed(2)}px`);
    const toX = gsap.quickTo(p, 'x', { duration: 0.5, ease: 'power3.out', onUpdate: apply });
    const toY = gsap.quickTo(p, 'y', { duration: 0.5, ease: 'power3.out', onUpdate: apply });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      toX((e.clientX - (r.left + r.width / 2)) * 0.28);
      toY((e.clientY - (r.top + r.height / 2)) * 0.36);
    });
    el.addEventListener('pointerleave', () => {
      toX(0);
      toY(0);
    });
  }
}

export function initChrome() {
  initBar();
  initMenu();
  initAnchors();
  initMagnetic();
}
