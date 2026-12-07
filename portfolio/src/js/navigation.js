import { byId, finePointer } from './dom.js';
import { lenis, scrollToTarget } from './scroll.js';

let header;
let nav;
let menuButton;

// After an in-page jump, move keyboard focus to the target so the next Tab continues from there.
const focusTarget = (target) => {
  if (!target || !target.focus) return;
  if (!target.matches('a[href],button,input,select,textarea,[tabindex]')) target.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
};

// Mobile menu: while open, the page behind is inert and does not scroll.
function setMenu(open) {
  nav.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  document.documentElement.classList.toggle('menu-open', open);
  document.querySelector('main').inert = open;
  if (open) requestAnimationFrame(() => nav.querySelector('a')?.focus({ preventScroll: true }));
  if (lenis) open ? lenis.stop() : lenis.start();
}

export function initNavigation() {
  header = byId('top');
  nav = byId('nav');
  menuButton = byId('menu');

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href').slice(1);
    const target = id === 'home' || id === '' ? 0 : byId(id);
    if (target === null) return;
    event.preventDefault();
    setMenu(false);
    scrollToTarget(target);
    focusTarget(target === 0 ? byId('home') : target);
  });

  menuButton.onclick = () => setMenu(!nav.classList.contains('open'));
  matchMedia('(max-width:860px)').addEventListener('change', () => setMenu(false));
  document.addEventListener('click', (event) => {
    if (nav.classList.contains('open') && !event.target.closest('#top')) setMenu(false);
  });
  addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menuButton.focus();
    }
  });

  // Header: solid after 40px, hidden while scrolling down (mouse users only), and the hero darkens as it scrolls away.
  const shade = byId('hero-shade');
  let lastY = 0;
  let queued = false;
  const update = () => {
    queued = false;
    const y = scrollY;
    header.classList.toggle('scrolled', y > 40);
    header.classList.toggle(
      'hide',
      finePointer && y > lastY && y > innerHeight * 0.6 && !nav.classList.contains('open') && !header.contains(document.activeElement)
    );
    lastY = y;
    shade.style.opacity = Math.min(y / innerHeight, 1) * 0.85;
  };
  addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(update);
    },
    { passive: true }
  );
  update();

  // Highlight the nav link of the section in the middle of the viewport.
  const sections = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        nav.querySelectorAll('a').forEach((link) =>
          link.hash === '#' + entry.target.id ? link.setAttribute('aria-current', 'location') : link.removeAttribute('aria-current')
        );
      }),
    { rootMargin: '-45% 0px -50% 0px' }
  );
  ['work', 'about', 'experience', 'contact'].forEach((id) => sections.observe(byId(id)));
}
