import { skills, tools } from './data.js';
import { byId, reducedMotion } from './dom.js';
import { showTool, setKeypad } from './toolkit.js';

// Three.js lives in a separate chunk (scenes.js). It is only downloaded when the browser
// supports WebGL 2 and the visitor has not asked for reduced motion; everyone else keeps
// the CSS fallbacks in index.html and never pays for it.

let hero = null;
let introRequested = false;
let heroPending = false;

// True while the hero scene is still on its way. The intro loader waits for it (up to its time cap).
export const heroLoading = () => heroPending;

function supportsWebGL2() {
  try {
    if (reducedMotion) return false;
    const gl = document.createElement('canvas').getContext('webgl2');
    if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

const showFallback = (canvas) => {
  canvas.parentElement.classList.add('scene-fallback');
  canvas.setAttribute('aria-hidden', 'true');
};

const showScene = (canvas) => {
  canvas.parentElement.classList.add('scene-ready');
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault();
      canvas.parentElement.classList.remove('scene-ready');
      showFallback(canvas);
    },
    { once: true }
  );
};

function mount(canvas, create) {
  try {
    const api = create();
    if (api) {
      showScene(canvas);
      return api;
    }
    showFallback(canvas);
    return null;
  } catch {
    showFallback(canvas);
    console.warn('3D unavailable; displaying fallback', canvas.id);
    return null;
  }
}

export function initScenes() {
  if (!supportsWebGL2()) {
    document.documentElement.classList.add('nogl');
    return;
  }

  heroPending = true;
  const scenes = import('./scenes.js');

  const heroCanvas = byId('hero-gl');
  scenes
    .then(
      (module) => {
        hero = mount(heroCanvas, () => module.createHero(heroCanvas, byId('hero-anchor')));
        // If the page was already revealed while the chunk loaded, start the intro now.
        if (hero && introRequested) hero.intro();
      },
      () => showFallback(heroCanvas)
    )
    .finally(() => {
      heroPending = false;
    });

  // The other scenes start shortly before they scroll into view.
  const whenNear = (id, create) => {
    const canvas = byId(id);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        scenes.then(
          (module) => mount(canvas, () => create(module, canvas)),
          () => showFallback(canvas)
        );
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(canvas);
  };
  whenNear('bubbles-gl', (module, canvas) => module.createBubbles(canvas, skills));
  whenNear('keys-gl', (module, canvas) => {
    const keypad = module.createKeypad(canvas, tools, showTool);
    setKeypad(keypad);
    return keypad;
  });
  whenNear('globe-gl', (module, canvas) => module.createGlobe(canvas, byId('globe-pin')));
}

export function introHero() {
  introRequested = true;
  if (hero && hero.intro) hero.intro();
}
