// The chapters after the work. Each transition is a scrubbed timeline, so it plays
// forward and backward with the scroll, and each registers where it "settles" so the
// navigation can land on the finished composition.
import { gsap, ScrollTrigger, mm, bp, motionOK, settle } from '../core/director.js';
import { splitReveal, enter } from '../core/reveal.js';

const all = `${bp.desktop}, ${bp.tablet}, ${bp.mobile}`;
const short = `${bp.belowDesktop}, (min-width: 1024px) and (max-height: 639px)`;
const rnd = (i, k) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
const settleAt = (tl, time) => () => {
  const st = tl.scrollTrigger;
  return st.start + (st.end - st.start) * (time / tl.duration());
};

// ---------------------------------------------------------------- Services
// Projects → Services: the artwork arrives as a loose collage and is filed, piece by
// piece, into the structured list of services it belongs to.
function collage(pin, tiles) {
  const pr = pin.getBoundingClientRect();
  const w = pin.clientWidth;
  const h = pin.clientHeight;
  const area = { x: w * 0.36, y: h * 0.16, w: w * 0.6, h: h * 0.76 };
  const cols = 5;
  const rows = 3;
  const cw = area.w / cols;
  const ch = area.h / rows;
  const size = Math.min(cw, ch) * 1.08;
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
  const skip = [0, 14];
  const free = cells.filter((_, i) => !skip.includes(i));
  return tiles.map((t, i) => {
    const box = t.parentElement.getBoundingClientRect();
    const tx = box.left - pr.left + t.offsetLeft + t.offsetWidth / 2;
    const ty = box.top - pr.top + t.offsetTop + t.offsetHeight / 2;
    const [c, r] = free[i % free.length];
    const cx = area.x + (c + 0.5 + (rnd(i, 1) - 0.5) * 0.36) * cw;
    const cy = area.y + (r + 0.5 + (rnd(i, 2) - 0.5) * 0.36) * ch;
    return { x: cx - tx, y: cy - ty, s: size / Math.max(1, t.offsetWidth), r: (rnd(i, 3) - 0.5) * 16 };
  });
}

function initServices() {
  const sec = document.querySelector('[data-services]');
  if (!sec) return;
  const pin = sec.querySelector('[data-services-pin]');
  const title = sec.querySelector('.services__head h2');
  const intro = sec.querySelector('.services__intro');
  const tiles = [...sec.querySelectorAll('[data-tile-n]')];
  const rows = [...sec.querySelectorAll('[data-service]')];
  const texts = (row) => row.querySelectorAll('.service__title, .service__text, .service__seen');

  mm.add(bp.tall, () => {
    splitReveal(title, { trigger: sec, start: 'top 75%' });
    enter([intro], { trigger: sec, start: 'top 62%' });
    let C = null;
    const at = (i) => (C ||= collage(pin, tiles))[i];
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: '+=120%',
        pin: true,
        scrub: 0.7,
        invalidateOnRefresh: true,
        anticipatePin: 1,
        onRefreshInit: () => (C = null),
      },
    });
    tiles.forEach((t, i) =>
      tl.fromTo(
        t,
        { x: () => at(i).x, y: () => at(i).y, scale: () => at(i).s, rotation: () => at(i).r },
        { x: 0, y: 0, scale: 1, rotation: 0, duration: 1, ease: 'power3.inOut' },
        i * 0.04,
      ),
    );
    rows.forEach((row, i) => tl.from(texts(row), { opacity: 0, y: 26, duration: 0.45, ease: 'power2.out', stagger: 0.06 }, 0.62 + i * 0.09));
    const done = tl.duration();
    tl.to({}, { duration: 0.4 });
    settle('services', settleAt(tl, done));
    return () => settle('services', null);
  });

  mm.add(short, () => {
    splitReveal(title);
    enter([intro]);
    for (const row of rows) {
      enter([...texts(row)], { trigger: row, stagger: 0.06, y: 20 });
      const own = row.querySelectorAll('[data-tile-n]');
      gsap.fromTo(own, { scale: 0.5, opacity: 0, rotation: -8 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.06, scrollTrigger: { trigger: row, start: 'top 88%', once: true } });
    }
  });
}

// ---------------------------------------------------------------- Toolkit
// Services → Toolkit: the camera flies forward through space and the tool groups come
// up to the picture plane one after another.
function initToolkit() {
  const sec = document.querySelector('[data-toolkit]');
  if (!sec) return;
  const pin = sec.querySelector('[data-toolkit-pin]');
  const title = sec.querySelector('.toolkit__head h2');
  const intro = sec.querySelector('.toolkit__intro');
  const groups = [...sec.querySelectorAll('[data-toolkit-group]')];
  const marks = [...sec.querySelectorAll('.tool__mark')];

  mm.add(bp.tall, () => {
    splitReveal(title, { trigger: sec, start: 'top 75%' });
    enter([intro], { trigger: sec, start: 'top 62%' });
    const tl = gsap.timeline({ scrollTrigger: { trigger: pin, start: 'top top', end: '+=110%', pin: true, scrub: 0.7, anticipatePin: 1 } });
    groups.forEach((g, i) =>
      tl.fromTo(
        g,
        { z: -1500, rotationY: (1 - i) * 24, rotationX: 14, xPercent: (i - 1) * 22, opacity: 0.14 },
        { z: 0, rotationY: 0, rotationX: 0, xPercent: 0, opacity: 1, duration: 1, ease: 'power3.out' },
        i * 0.2,
      ),
    );
    tl.fromTo(marks, { scale: 0.3, rotation: -16 }, { scale: 1, rotation: 0, duration: 0.5, ease: 'back.out(2.6)', stagger: 0.025 }, 0.5);
    const done = tl.duration();
    tl.to({}, { duration: 0.3 });
    settle('toolkit', settleAt(tl, done));
    return () => settle('toolkit', null);
  });

  mm.add(short, () => {
    splitReveal(title);
    enter([intro]);
    for (const g of groups) {
      enter([g], { y: 40 });
      gsap.fromTo(g.querySelectorAll('.tool__mark'), { scale: 0.4 }, { scale: 1, duration: 0.7, ease: 'back.out(2.2)', stagger: 0.05, scrollTrigger: { trigger: g, start: 'top 85%', once: true } });
    }
  });
}

// ---------------------------------------------------------------- Lab
// Toolkit → Lab: a single interface key opens into the whole paper field of the lab.
function initLab() {
  const sec = document.querySelector('[data-lab]');
  if (!sec) return;
  const win = sec.querySelector('[data-lab-window]');
  const seed = sec.querySelector('[data-lab-seed]');
  const head = sec.querySelector('.lab__head');
  const title = head.querySelector('h2');
  const intro = head.querySelector('.lab__intro');
  const cards = [...sec.querySelectorAll('.lab-card')];
  const labIntro = sec.querySelector('.lab-intro');
  const experiments = [...sec.querySelectorAll('.experiments__list > li')];

  mm.add(all, () => {
    sec.classList.add('is-portal');
    const box = () => {
      const w = win.offsetWidth;
      const h = win.offsetHeight;
      const s = seed.offsetWidth;
      return `inset(${seed.offsetTop}px ${w - seed.offsetLeft - s}px ${h - seed.offsetTop - s}px ${seed.offsetLeft}px)`;
    };
    const tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 80%', end: 'top 6%', scrub: 0.6, invalidateOnRefresh: true } });
    tl.fromTo(win, { clipPath: box }, { clipPath: 'inset(0px 0px 0px 0px)', duration: 1, ease: 'power2.inOut' }, 0);
    tl.fromTo(seed, { scale: 1, opacity: 1 }, { scale: 2.6, opacity: 0, duration: 0.45, ease: 'power2.in' }, 0.12);
    tl.fromTo(head, { scale: 0.9, y: 60 }, { scale: 1, y: 0, duration: 1, ease: 'power2.out' }, 0);
    splitReveal(title, { trigger: sec, start: 'top 40%' });
    enter([intro], { trigger: sec, start: 'top 30%' });
    enter([labIntro], { trigger: labIntro, start: 'top 92%' });
    gsap.set(cards, { opacity: 0, y: 70, scale: 0.95 });
    ScrollTrigger.batch(cards, {
      start: 'top 90%',
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, scale: 1, duration: 1.1, ease: 'expo.out', stagger: 0.1, overwrite: true }),
    });
    enter(experiments, { trigger: experiments[0], stagger: 0.08 });
    return () => sec.classList.remove('is-portal');
  });
}

// ---------------------------------------------------------------- About
// Lab → About: type does the lighting. The name in Arabic sits deep behind, the
// paragraph lights up word by word as it passes the reading line.
function initAbout() {
  const sec = document.querySelector('[data-about]');
  if (!sec) return;
  const title = sec.querySelector('.about__title');
  const lead = sec.querySelector('[data-words]');
  const ar = sec.querySelector('[data-about-depth]');
  const lists = [...sec.querySelectorAll('.cv')];

  mm.add(all, () => {
    splitReveal(title, { trigger: title, start: 'top 85%' });
    gsap.fromTo(
      lead.querySelectorAll('.w'),
      { color: '#2e2a26' },
      { color: '#f2eee8', ease: 'none', stagger: 0.12, scrollTrigger: { trigger: lead, start: 'top 80%', end: 'bottom 46%', scrub: true } },
    );
    gsap.fromTo(ar, { yPercent: 30, scale: 1.25 }, { yPercent: -20, scale: 0.94, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'center top', scrub: true } });
    for (const list of lists) enter([...list.children], { trigger: list, stagger: 0.07, y: 20 });
  });
}

// ---------------------------------------------------------------- Finale
// About → Contact: the case returns. A crane comes down from above, the room turns
// to wine, and a blank print rises for the next project.
function initFinale(ctl) {
  const fin = document.querySelector('[data-finale]');
  if (!fin) return;
  const titleIn = fin.querySelector('[data-finale-title]');
  const cta = fin.querySelector('[data-finale-cta]');
  const state = { f: 0 };

  mm.add(all, () => {
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: fin, start: 'top top', end: '+=130%', pin: true, scrub: 0.8, anticipatePin: 1 },
    });
    tl.to(state, { f: 1, duration: 1, onUpdate: () => ctl.stage?.setFinale(state.f) }, 0);
    tl.fromTo(titleIn, { yPercent: 112 }, { yPercent: 0, duration: 0.26, ease: 'power3.out' }, 0.48);
    tl.fromTo(cta, { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0.66);
    tl.to({}, { duration: 0.14 });
    settle('contact', settleAt(tl, 0.9));
    // The stage runs whenever any part of the closing scene is on screen.
    ScrollTrigger.create({
      trigger: fin,
      start: 'top bottom',
      end: () => tl.scrollTrigger.end + fin.offsetHeight,
      onToggle: (self) => ctl.set('finale', self.isActive),
    });
    return () => {
      settle('contact', null);
      ctl.set('finale', false);
    };
  });
}

// Phones see three studies first; the button reveals the rest and moves focus to them.
function initLabDisclosure() {
  const sec = document.querySelector('[data-lab]');
  const btn = sec?.querySelector('[data-lab-more]');
  if (!btn) return;
  const cards = [...sec.querySelectorAll('.lab-card')];
  if (cards.length <= 3) return;
  const phone = matchMedia('(max-width: 699px)');
  const apply = () => {
    const collapse = phone.matches && btn.getAttribute('aria-expanded') !== 'true';
    sec.classList.toggle('is-collapsed', collapse);
    btn.hidden = !collapse;
  };
  btn.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', 'true');
    apply();
    ScrollTrigger.refresh();
    const next = cards[3];
    next.setAttribute('tabindex', '-1');
    next.focus({ preventScroll: true });
  });
  phone.addEventListener('change', () => {
    apply();
    ScrollTrigger.refresh();
  });
  apply();
}

export function initChapters(ctl) {
  initLabDisclosure();
  if (!motionOK) return;
  initServices();
  initToolkit();
  initLab();
  initAbout();
  initFinale(ctl);
}
