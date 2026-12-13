// Entry: the frame first, then the page's own scenes, then the generic entrances.
import { ScrollTrigger, goTo, motionOK } from './core/director.js';
import { initChrome, initCurrent } from './core/chrome.js';
import { initReveals } from './core/reveal.js';
import { initMedia } from './core/media.js';
import { initCursor } from './core/cursor.js';

const page = document.body.dataset.page;
const scenes = {
  home: () => import('./home/home.js'),
  case: () => import('./case/case.js'),
  work: () => import('./work/index.js'),
};

function safely(name, fn) {
  try {
    return fn();
  } catch (err) {
    console.error(`[${name}]`, err);
  }
}

async function start() {
  safely('chrome', initChrome);
  safely('cursor', initCursor);
  safely('media', initMedia);
  if (scenes[page]) {
    try {
      const mod = await scenes[page]();
      await mod.init();
    } catch (err) {
      console.error(`[${page}]`, err);
    }
  }
  safely('reveal', initReveals);
  safely('nav', initCurrent);
  window.__motionReady = true;

  const hash = decodeURIComponent(location.hash.slice(1));
  const land = () => {
    ScrollTrigger.refresh();
    if (hash && page === 'home') goTo(hash, { instant: true, focus: false });
  };
  if (document.fonts?.status !== 'loaded') document.fonts.ready.then(land);
  else requestAnimationFrame(land);
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

// The head script falls back to the still page only if this module never ran
// (a failed or very slow download), never in the middle of a slow setup.
window.__motionBoot = true;
if (!motionOK) document.documentElement.classList.add('is-still');
start();
