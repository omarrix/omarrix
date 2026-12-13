// Work: the push-in lands on the first project's colour; from there a film of plates
// moves sideways on desktop, each plate on its own field. Phones and tablets read it
// as a vertical sequence with masked reveals.
import { gsap, mm, bp, motionOK, finePointer, settle } from '../core/director.js';
import { splitReveal, enter } from '../core/reveal.js';

export function initGallery() {
  const work = document.querySelector('[data-work]');
  if (!work) return;
  const pin = work.querySelector('[data-work-pin]');
  const track = work.querySelector('[data-track]');
  const plates = [...work.querySelectorAll('.plate')];
  const title = work.querySelector('.work__title');
  const lede = work.querySelector('.work__lede');
  const restOf = (plate) => [...plate.querySelectorAll('.plate__type, .plate__summary, .plate__text > .link, .more__list li, .more > .link')];

  if (!motionOK) return;

  mm.add(bp.tall, () => {
    work.classList.add('is-film');
    const distance = () => Math.max(0, track.scrollWidth - innerWidth);
    const film = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
      scrollTrigger: {
        trigger: pin,
        start: 'top top',
        end: () => '+=' + distance(),
        pin: true,
        scrub: 0.6,
        invalidateOnRefresh: true,
        anticipatePin: 1,
      },
    });
    settle('work', () => film.scrollTrigger.start);

    splitReveal(title, { trigger: work, start: 'top 72%' });
    enter([lede], { trigger: work, start: 'top 60%' });

    for (const plate of plates) {
      const media = plate.querySelector('[data-plate-media]');
      const img = plate.querySelector('[data-plate-img]');
      if (media) {
        gsap.fromTo(
          media,
          { clipPath: 'inset(0% 0% 0% 46%)' },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            ease: 'none',
            scrollTrigger: { trigger: plate, containerAnimation: film, start: 'left 100%', end: 'left 30%', scrub: true },
          },
        );
        gsap.fromTo(
          img,
          { xPercent: -6, scale: 1.16 },
          { xPercent: 6, scale: 1.16, ease: 'none', scrollTrigger: { trigger: plate, containerAnimation: film, start: 'left right', end: 'right left', scrub: true } },
        );
      }
      const name = plate.querySelector('[data-split]');
      if (name) splitReveal(name, { trigger: plate, containerAnimation: film, start: 'left 62%' });
      enter(restOf(plate), { trigger: plate, containerAnimation: film, start: 'left 52%', stagger: 0.06, y: 22 });
    }
    return () => {
      work.classList.remove('is-film');
      settle('work', null);
    };
  });

  mm.add(`${bp.belowDesktop}, (min-width: 1024px) and (max-height: 639px)`, () => {
    splitReveal(title);
    enter([lede]);
    for (const plate of plates) {
      const media = plate.querySelector('[data-plate-media]');
      const img = plate.querySelector('[data-plate-img]');
      if (media) {
        const st = { trigger: media, start: 'top bottom', end: 'top 30%', scrub: true };
        gsap.fromTo(media, { clipPath: 'inset(16% 0% 16% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: st });
        gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { ...st } });
      }
      const name = plate.querySelector('[data-split]');
      if (name) splitReveal(name);
      enter(restOf(plate), { stagger: 0.06, y: 22 });
    }
  });

  // Index rows show a larger preview that trails the pointer.
  if (finePointer) {
    const rows = [...work.querySelectorAll('[data-preview]')];
    if (!rows.length) return;
    const preview = document.createElement('div');
    preview.className = 'preview';
    preview.setAttribute('aria-hidden', 'true');
    preview.innerHTML = '<img alt="">';
    document.body.append(preview);
    const pic = preview.querySelector('img');
    const xTo = gsap.quickTo(preview, 'x', { duration: 0.55, ease: 'power3.out' });
    const yTo = gsap.quickTo(preview, 'y', { duration: 0.55, ease: 'power3.out' });
    let on = false;
    addEventListener(
      'pointermove',
      (e) => {
        xTo(e.clientX + 28);
        yTo(e.clientY - preview.offsetHeight * 0.6);
      },
      { passive: true },
    );
    for (const row of rows) {
      row.addEventListener('pointerenter', (e) => {
        pic.src = row.querySelector('img')?.currentSrc || '';
        if (!on) {
          gsap.set(preview, { x: e.clientX + 28, y: e.clientY - preview.offsetHeight * 0.6 });
          on = true;
        }
        gsap.to(preview, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'power3.out', overwrite: 'auto' });
      });
      row.addEventListener('pointerleave', () => {
        on = false;
        gsap.to(preview, { autoAlpha: 0, scale: 0.9, duration: 0.3, ease: 'power2.in', overwrite: 'auto' });
      });
    }
    gsap.set(preview, { scale: 0.9 });
  }
}
