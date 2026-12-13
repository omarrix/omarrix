// Hero: the case, the name, and the push-in that carries the eye into the work.
import { gsap, ScrollTrigger, mm, bp, motionOK, finePointer, settle } from '../core/director.js';
import { splitReveal } from '../core/reveal.js';

const root = document.documentElement;

export function initHero(ctl) {
  const stageHost = ctl?.host;
  const hero = document.querySelector('[data-hero]');
  if (!hero) return null;
  const pin = hero.querySelector('[data-hero-pin]');
  const data = JSON.parse(hero.querySelector('[data-case]').textContent);
  const shots = [...hero.querySelectorAll('[data-shot]')];
  const paper = hero.querySelector('[data-hero-paper]');
  const nameEl = hero.querySelector('[data-now-name]');
  const typeEl = hero.querySelector('[data-now-type]');
  const linkEl = hero.querySelector('[data-now-link]');
  const countEl = hero.querySelector('[data-now-count]');
  // Two owners, two layers: the entrance moves the inner spans, the scroll moves the
  // outer word masks, so neither overwrites the other.
  const words = [...hero.querySelectorAll('.hero__word > span')];
  const wordMasks = [...hero.querySelectorAll('.hero__word')];
  const intro = hero.querySelector('[data-hero-intro]');
  const role = hero.querySelector('.hero__role');
  const entering = [...hero.querySelectorAll('[data-enter]')];
  const browser = hero.querySelector('[data-browser]');
  const dip = hero.querySelector('[data-hero-dip]');
  let active = 0;
  let stage = null;

  // ------------------------------------------------------------ Carousel
  function swap(el, text, dir) {
    if (!motionOK) {
      el.textContent = text;
      return;
    }
    gsap.killTweensOf(el);
    gsap
      .timeline()
      .to(el, { yPercent: -105 * dir, duration: 0.24, ease: 'power2.in' })
      .add(() => (el.textContent = text))
      .fromTo(el, { yPercent: 105 * dir }, { yPercent: 0, duration: 0.6, ease: 'expo.out' });
  }

  function showFallback(prev, next, dir) {
    const a = shots[prev];
    const b = shots[next];
    b.hidden = false;
    if (!motionOK) {
      a.hidden = true;
      return;
    }
    gsap.set(b, { zIndex: 2 });
    gsap.set(a, { zIndex: 1 });
    gsap.fromTo(
      b,
      { clipPath: dir > 0 ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 0.8,
        ease: 'expo.inOut',
        onComplete: () => {
          if (active === next) shots.forEach((s, i) => (s.hidden = i !== next));
        },
      },
    );
  }

  function show(i, { instant = false } = {}) {
    const next = (i + data.length) % data.length;
    if (next === active) return;
    const prev = active;
    const dir = (next > prev && !(prev === 0 && next === data.length - 1)) || (prev === data.length - 1 && next === 0) ? 1 : -1;
    active = next;
    const d = data[next];
    linkEl.href = `/work/${d.slug}/`;
    countEl.textContent = `${next + 1} of ${data.length}`;
    swap(nameEl, d.name, dir);
    swap(typeEl, d.type, dir);
    if (stage) stage.select(next, { instant: instant || !motionOK });
    else showFallback(prev, next, dir);
  }

  hero.querySelector('[data-prev]').addEventListener('click', () => show(active - 1));
  hero.querySelector('[data-next]').addEventListener('click', () => show(active + 1));
  browser.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(active - 1);
    else if (e.key === 'ArrowRight') show(active + 1);
    else return;
    e.preventDefault();
  });

  // Horizontal swipe on the case changes the print; vertical movement stays scroll.
  let sx = 0;
  let sy = 0;
  let tracking = false;
  pin.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || e.target.closest('a, button')) return;
    tracking = true;
    sx = e.clientX;
    sy = e.clientY;
  });
  pin.addEventListener('pointerup', (e) => {
    if (!tracking) return;
    tracking = false;
    const dx = e.clientX - sx;
    const dy = e.clientY - sy;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(active + (dx < 0 ? 1 : -1));
  });
  pin.addEventListener('pointercancel', () => (tracking = false));

  // ------------------------------------------------------------ Entrance
  function entrance() {
    if (!motionOK) return;
    gsap.set(entering, { opacity: 0, y: 24 });
    const tl = gsap.timeline({ delay: 0.1 });
    tl.fromTo(words, { yPercent: 112 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1 }, 0.15);
    tl.add(() => splitReveal(role, { immediate: true }), 0.5);
    tl.to(entering, { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', stagger: 0.09 }, 0.75);
    return tl;
  }

  function revealPaper() {
    if (!motionOK) return;
    gsap.fromTo(
      paper,
      { opacity: 1, clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'expo.inOut', delay: 0.2 },
    );
  }

  // ------------------------------------------------------------ Stage
  const pushState = { p: 0 };
  async function loadStage() {
    if (!motionOK || !stageHost) return revealPaper();
    const { webglAvailable, pickTier, createStage } = await import('../scene/stage.js');
    if (!webglAvailable()) return revealPaper();
    const canvas = stageHost.querySelector('canvas');
    try {
      stage = await createStage({
        canvas,
        items: data,
        nameArabic: hero.querySelector('.hero__ar').textContent,
        slots: {
          hero: { el: hero.querySelector('[data-hero-print]'), within: pin },
          finale: { el: document.querySelector('[data-finale-slot]'), within: document.querySelector('[data-finale]') },
        },
        tier: pickTier(),
      });
    } catch (err) {
      console.warn('The 3D case could not start; showing the still print.', err);
      return revealPaper();
    }
    if (active !== 0) stage.select(active, { instant: true });
    root.classList.add('has-stage');
    stage.setPush(pushState.p);
    ctl.attach(stage);
    ScrollTrigger.refresh();
    stage.intro({ skip: window.scrollY > innerHeight * 0.5 });

    // Pointer: a small orbit and the key light follow the hand.
    if (finePointer) {
      addEventListener('pointermove', (e) => stage.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
      let raf = 0;
      pin.addEventListener('pointermove', (e) => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const over = !e.target.closest('a, button') && stage.pick(e.clientX, e.clientY) >= 0;
          hero.toggleAttribute('data-pick', over);
        });
      });
    }
    pin.addEventListener('click', (e) => {
      if (e.target.closest('a, button') || pushState.p > 0.05) return;
      const i = stage.pick(e.clientX, e.clientY);
      if (i < 0) return;
      if (i !== active) show(i);
      else if (finePointer) location.href = linkEl.href;
    });
    return stage;
  }

  // ------------------------------------------------------------ Push-in
  // Scroll moves the camera into the raised print; the frame then dips to the first
  // project's colour, which is exactly the field the work section opens on.
  mm.add(bp.desktop + ', ' + bp.tablet + ', ' + bp.mobile, () => {
    if (!motionOK) return;
    const mobile = innerWidth < 700;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: mobile ? '+=85%' : '+=115%',
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        onUpdate(self) {
          if (self.direction > 0 && self.progress > 0.01 && active !== 0) show(0);
          ctl?.set('hero', self.progress < 0.985);
        },
        onLeave: () => ctl?.set('hero', false),
        onEnterBack: () => ctl?.set('hero', true),
      },
    });
    tl.to(pushState, { p: 1, duration: 0.92, ease: 'power1.inOut', onUpdate: () => stage?.setPush(pushState.p) }, 0);
    // Foreground: the name parts and passes the lens.
    tl.to(wordMasks[0], { xPercent: -18, yPercent: -20, scale: 1.25, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0);
    tl.to(wordMasks[1], { xPercent: 14, yPercent: -10, scale: 1.25, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.02);
    // Mid-ground: the introduction drifts up faster than the scroll.
    tl.to(intro, { yPercent: -40, opacity: 0, duration: 0.42, ease: 'power2.in' }, 0);
    tl.to(browser, { y: 30, opacity: 0, duration: 0.24, ease: 'power2.in' }, 0);
    // Without the stage, the still print takes the push instead.
    tl.to(paper, { scale: () => (root.classList.contains('has-stage') ? 1 : Math.max(innerWidth, innerHeight) / Math.max(1, paper.offsetWidth) * 1.1), duration: 0.9, ease: 'power2.in' }, 0);
    tl.to(dip, { opacity: 1, duration: 0.2, ease: 'power1.in' }, 0.78);
    tl.to({}, { duration: 0.02 });
    settle('top', () => 0);
    return () => settle('top', null);
  });

  entrance();
  const ready = loadStage();
  return { ready, show, get active() { return active; } };
}
