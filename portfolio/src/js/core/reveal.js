// Entrances: masked line reveals for headings, staged rises for everything marked
// [data-enter]. Sections with their own choreography carry [data-own] and call these
// helpers themselves.
import { gsap, ScrollTrigger, SplitText, motionOK } from './director.js';

const owned = (el) => !!el.closest('[data-own]');

/** Split a heading into masked lines that rise into place. */
export function splitReveal(el, { trigger, start = 'top 88%', containerAnimation, delay = 0, immediate = false } = {}) {
  if (!motionOK) return null;
  if (el.dataset.splitDone) return null;
  el.dataset.splitDone = '1';
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'ln',
    aria: 'none',
    autoSplit: true,
    onSplit(self) {
      gsap.set(el, { visibility: 'visible' });
      return gsap.from(self.lines, {
        yPercent: 112,
        duration: 1.2,
        ease: 'expo.out',
        stagger: 0.09,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: trigger || el, start, containerAnimation, once: true },
      });
    },
  });
}

/** Stage a group of elements: rise and settle, in order. */
export function enter(els, { trigger, start = 'top 90%', containerAnimation, stagger = 0.08, y = 28, delay = 0 } = {}) {
  if (!motionOK || !els.length) return null;
  return gsap.fromTo(
    els,
    { opacity: 0, y },
    {
      opacity: 1,
      y: 0,
      duration: 1,
      ease: 'power3.out',
      stagger,
      delay,
      scrollTrigger: { trigger: trigger || els[0], start, containerAnimation, once: true },
    },
  );
}

export function initReveals(scope = document) {
  if (!motionOK) return;
  for (const el of scope.querySelectorAll('[data-split]')) if (!owned(el)) splitReveal(el);

  const items = [...scope.querySelectorAll('[data-enter]')].filter((el) => !owned(el));
  if (items.length) {
    gsap.set(items, { y: 28 });
    ScrollTrigger.batch(items, {
      start: 'top 92%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    });
  }

  // Artwork reveals: a wipe from the bottom with the image settling inside it.
  for (const fig of scope.querySelectorAll('[data-reveal-media]')) {
    const img = fig.querySelector('img, video');
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: 'top 86%', once: true } });
    tl.fromTo(fig, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut' });
    if (img) tl.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, 0.1);
  }
}
