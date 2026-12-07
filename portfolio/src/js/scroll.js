import Lenis from 'lenis';
import { reducedMotion, finePointer } from './dom.js';

// Smooth wheel scrolling, only for mouse/trackpad users who have not asked for reduced motion.
// `lenis` stays null otherwise; other modules check it before calling it.
export let lenis = null;

export function initSmoothScroll() {
  if (reducedMotion || !finePointer) return;
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
  const raf = (time) => {
    lenis.raf(time);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
}

// `target` is 0 for the top of the page, otherwise an element.
export function scrollToTarget(target, immediate) {
  if (lenis) {
    lenis.scrollTo(target, {
      offset: target === 0 ? 0 : -10,
      duration: immediate ? 0 : 1.6,
      immediate: !!immediate,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    });
  } else if (target === 0) {
    scrollTo(0, 0);
  } else {
    target.scrollIntoView();
  }
}
