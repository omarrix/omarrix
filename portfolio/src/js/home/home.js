// Home: wires the stage controller to the chapters that use it.
import { initHero } from './hero.js';
import { initGallery } from './gallery.js';
import { initChapters } from './chapters.js';
import { initInquiry } from './inquiry.js';

// One owner decides when the WebGL stage renders and in which mode.
function stageController() {
  const host = document.querySelector('[data-stage]');
  return {
    host,
    stage: null,
    on: { hero: window.scrollY < innerHeight, finale: false },
    attach(stage) {
      this.stage = stage;
      this.sync();
    },
    set(key, value) {
      if (this.on[key] === value) return;
      this.on[key] = value;
      this.sync();
    },
    sync() {
      if (!this.stage || !host) return;
      const run = this.on.hero || this.on.finale;
      this.stage.setMode(this.on.finale ? 'finale' : 'hero');
      this.stage.setRunning(run);
      host.toggleAttribute('data-active', run);
    },
  };
}

export async function init() {
  const ctl = stageController();
  const run = (name, fn) => {
    try {
      fn();
    } catch (err) {
      console.error(`[home:${name}]`, err);
    }
  };
  // Created in page order, so every trigger measures with the pins above it in place.
  run('hero', () => initHero(ctl));
  run('work', initGallery);
  run('chapters', () => initChapters(ctl));
  run('inquiry', initInquiry);
  // The interface studies wire themselves to #ui-lab.
  try {
    await import('../lab/studies.js');
  } catch (err) {
    console.error('[home:lab]', err);
  }
}
