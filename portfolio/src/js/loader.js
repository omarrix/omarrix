import { projects } from './data.js';
import { byId, reducedMotion } from './dom.js';
import { lenis, scrollToTarget } from './scroll.js';
import { syncWithHash } from './detail.js';
import { introHero, heroLoading } from './scenes-loader.js';

// Shows the page: hero intro, hero headline, then honours a #hash in the address.
function reveal() {
  document.body.classList.add('ready');
  introHero();
  document.querySelectorAll('.hero .split').forEach((node) => node.classList.add('in'));
  if (location.hash) {
    const id = location.hash.slice(1);
    if (projects.some((project) => project.id === id)) syncWithHash();
    else if (byId(id)) scrollToTarget(byId(id), true);
  }
}

// Intro counter. It reaches 100 once fonts are ready, at least 400 ms have passed and the hero
// scene has arrived, and never takes longer than 1.4 s. Reduced motion skips it.
export function initLoader() {
  const loader = byId('loader');
  if (reducedMotion) {
    loader.classList.add('gone');
    reveal();
    return;
  }
  if (lenis) lenis.stop();
  const count = byId('loader-count');
  const bar = byId('loader-bar');
  const start = performance.now();
  let shown = 0;
  let target = 30;
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    target = Math.max(target, 70);
  });
  const tick = () => {
    const elapsed = performance.now() - start;
    if (elapsed > 400 && target >= 70 && !heroLoading()) target = 100;
    if (elapsed > 1400) target = 100;
    shown += (target - shown) * 0.08 + 0.15;
    if (shown > target) shown = target;
    count.textContent = Math.round(shown);
    bar.style.transform = `scaleX(${shown / 100})`;
    if (shown >= 99.5) {
      count.textContent = '100';
      loader.classList.add('out');
      setTimeout(() => {
        if (lenis) lenis.start();
        reveal();
      }, 380);
      setTimeout(() => loader.classList.add('gone'), 1200);
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
