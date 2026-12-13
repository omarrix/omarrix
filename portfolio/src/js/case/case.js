// Case studies: the cover opens like a print being unwrapped, presentations run as a
// pinned filmstrip on desktop, and the configurator works by mouse, touch and keys.
import { gsap, mm, bp, motionOK } from '../core/director.js';

function heroIn() {
  const media = document.querySelector('[data-hero-media]');
  if (!media || !motionOK) return;
  const img = media.querySelector('img');
  gsap
    .timeline({ delay: 0.25 })
    .fromTo(media, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut' })
    .fromTo(img, { scale: 1.22 }, { scale: 1, duration: 2, ease: 'expo.out' }, 0.2);
}

function filmstrips() {
  if (!motionOK) return;
  for (const section of document.querySelectorAll('[data-pages]')) {
    const pin = section.querySelector('[data-pages-pin]');
    const track = section.querySelector('[data-pages-track]');
    mm.add(bp.tall, () => {
      section.classList.add('is-film');
      const distance = () => Math.max(0, track.scrollWidth - innerWidth);
      gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: { trigger: pin, start: 'top top', end: () => '+=' + distance(), pin: true, scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      return () => section.classList.remove('is-film');
    });
  }
}

function palette() {
  if (!motionOK) return;
  const swatches = document.querySelectorAll('[data-swatch]');
  if (!swatches.length) return;
  gsap.fromTo(swatches, { scaleY: 0 }, { scaleY: 1, duration: 1.1, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: swatches[0], start: 'top 88%', once: true } });
}

function configurator() {
  for (const box of document.querySelectorAll('[data-config]')) {
    const tablist = box.querySelector('[data-config-tabs]');
    const tabs = [...box.querySelectorAll('[data-theme-tab]')];
    const panels = [...box.querySelectorAll('[data-theme-panel]')];
    if (!tablist || !tabs.length) continue;
    tablist.hidden = false;
    const select = (tab, focus = false) => {
      for (const t of tabs) {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      }
      for (const p of panels) p.hidden = p.dataset.themePanel !== tab.dataset.themeTab;
      if (focus) tab.focus();
    };
    select(tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    tablist.addEventListener('click', (e) => {
      const tab = e.target.closest('[data-theme-tab]');
      if (tab) select(tab);
    });
    tablist.addEventListener('keydown', (e) => {
      const i = tabs.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (next === undefined) return;
      e.preventDefault();
      select(tabs[(next + tabs.length) % tabs.length], true);
    });

    // Views: swap the main picture for the chosen side of the box.
    for (const panel of panels) {
      const main = panel.querySelector('[data-config-main]');
      const views = [...panel.querySelectorAll('[data-view-src]')];
      panel.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-view-src]');
        if (!btn || btn.getAttribute('aria-pressed') === 'true') return;
        const m = JSON.parse(btn.dataset.viewSrc);
        const img = main.querySelector('img');
        const sources = main.querySelectorAll('source');
        const set = (list) => list.map((v) => `${v.url} ${v.w}w`).join(', ');
        const apply = () => {
          for (const s of sources) s.srcset = s.type === 'image/avif' ? set(m.avif) : set(m.webp);
          img.srcset = set(m.webp);
          img.src = m.fallback;
          img.alt = btn.dataset.viewAlt;
        };
        for (const v of views) v.setAttribute('aria-pressed', String(v === btn));
        if (!motionOK) return apply();
        gsap.to(img, {
          opacity: 0,
          duration: 0.18,
          ease: 'power1.in',
          onComplete() {
            apply();
            const show = () => gsap.to(img, { opacity: 1, duration: 0.4, ease: 'power2.out' });
            if (img.complete) show();
            else img.addEventListener('load', show, { once: true });
          },
        });
      });
    }
  }
}

export function init() {
  heroIn();
  filmstrips();
  palette();
  configurator();
}
