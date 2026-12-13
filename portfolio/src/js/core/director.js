// The director: one clock and one owner for scroll.
// GSAP's ticker drives Lenis, ScrollTrigger and the WebGL stage, so nothing runs
// its own requestAnimationFrame loop and no two systems animate the same property.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
// Testing hook: ?debug exposes the animation engine to the console.
if (/[?&]debug\b/.test(location.search)) Object.assign(window, { gsap, ScrollTrigger });
export { gsap, ScrollTrigger, SplitText, Flip };

const root = document.documentElement;

// Decided once, in the head script: reduced motion keeps every page static.
export const motionOK = root.classList.contains('js-motion');
export const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

// Compositions: each gets its own timelines; reduced motion gets none.
export const bp = {
  desktop: '(min-width: 1024px)',
  tall: '(min-width: 1024px) and (min-height: 640px)',
  tablet: '(min-width: 700px) and (max-width: 1023px)',
  mobile: '(max-width: 699px)',
  belowDesktop: '(max-width: 1023px)',
};
export const mm = gsap.matchMedia();

ScrollTrigger.config({ ignoreMobileResize: true });
gsap.defaults({ ease: 'power3.out', duration: 0.9 });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

export let lenis = null;
if (motionOK) {
  lenis = new Lenis({
    autoRaf: false,
    lerp: 0.11,
    anchors: false,
    prevent: (node) => !!node.closest?.('[data-lenis-prevent], dialog'),
  });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

export const scrollY = () => (lenis ? lenis.scroll : window.scrollY);
export const barHeight = () => parseFloat(getComputedStyle(root).getPropertyValue('--bar')) || 0;

// Where each chapter "settles": navigation lands on the finished composition,
// never in the middle of a transition.
const settles = new Map();
export function settle(id, fn) {
  if (fn) settles.set(id, fn);
  else settles.delete(id);
}

export function targetY(id) {
  if (id === 'top' || id === 'main') return 0;
  const fn = settles.get(id);
  if (fn) return Math.max(0, fn());
  const el = document.getElementById(id);
  if (!el) return null;
  return Math.max(0, el.getBoundingClientRect().top + window.scrollY - barHeight());
}

// Finish every scrubbed timeline at the current scroll position (after a jump).
function settleScrubs() {
  for (const st of ScrollTrigger.getAll()) {
    if (!st.vars.scrub || !st.animation) continue;
    // getTween() is the scrub's catch-up tween when one is running; it is not always a tween.
    const lag = st.getTween?.();
    if (lag && typeof lag.progress === 'function') lag.progress(1);
    st.animation.progress(st.progress);
  }
}

let cutEl = null;
let cutTl = null;
function cut(jump) {
  if (!cutEl) {
    cutEl = document.createElement('div');
    cutEl.className = 'cut';
    cutEl.setAttribute('aria-hidden', 'true');
    document.body.append(cutEl);
  }
  cutTl?.kill();
  cutTl = gsap
    .timeline()
    .set(cutEl, { visibility: 'visible' })
    .to(cutEl, { opacity: 1, duration: 0.22, ease: 'power2.in' })
    .add(jump)
    .to(cutEl, { opacity: 0, duration: 0.5, ease: 'power2.out', delay: 0.06 })
    .set(cutEl, { visibility: 'hidden' });
}

function focusTarget(id) {
  const el = document.getElementById(id);
  if (!el || id === 'top') return;
  const heading = el.matches('h1, h2, h3, form') ? el : el.querySelector('h1, h2, h3') || el;
  if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
  // A heading waiting for its reveal is visibility: hidden and cannot take focus yet.
  let frames = 0;
  const attempt = () => {
    heading.focus({ preventScroll: true });
    if (document.activeElement !== heading && frames++ < 40) requestAnimationFrame(attempt);
  };
  attempt();
}

/** Move to a chapter immediately. Long distances cut instead of fast-forwarding. */
export function goTo(id, { instant = false, focus = true } = {}) {
  const y = targetY(id);
  if (y === null) return false;
  const done = () => {
    if (focus) focusTarget(id);
    // The header stays in view after a jump, so the next jump is one click away.
    document.dispatchEvent(new CustomEvent('director:arrive'));
  };
  if (!lenis || instant) {
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo(0, y);
    ScrollTrigger.update();
    settleScrubs();
    done();
    return true;
  }
  const distance = Math.abs(y - lenis.scroll);
  if (distance < innerHeight * 1.1) {
    lenis.scrollTo(y, { duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), onComplete: done });
    return true;
  }
  cut(() => {
    lenis.scrollTo(y, { immediate: true, force: true });
    ScrollTrigger.update();
    settleScrubs();
    done();
  });
  return true;
}

export function stopScroll(on) {
  if (lenis) on ? lenis.stop() : lenis.start();
  root.classList.toggle('no-scroll', on);
}
