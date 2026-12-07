import { marqueeWords } from './data.js';
import { byId, el, icon, reducedMotion, finePointer } from './dom.js';
import { lenis } from './scroll.js';

// Adds .in to headings, cards and rows as they enter the viewport (CSS does the animation).
function initReveal() {
  const observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        observer.unobserve(entry.target);
      }),
    { rootMargin: '0px 0px -10% 0px' }
  );
  document.querySelectorAll('.sheet .split, .rv, .card, .row-i, .reveal-box').forEach((node, index) => {
    if (node.classList.contains('rv')) node.style.transitionDelay = (index % 3) * 80 + 'ms';
    observer.observe(node);
  });
}

export function fillMarquee() {
  const track = byId('marquee');
  for (let pass = 0; pass < 2; pass++) {
    marqueeWords.forEach((word, index) => {
      track.append(index % 2 ? el('em', '', word) : el('span', '', word));
      track.append(icon('spark', 'f'));
    });
  }
}

// The word strip drifts left and speeds up with scroll velocity. It only animates while on screen.
function initMarquee() {
  const track = byId('marquee');
  let offset = 0;
  let velocity = 0;
  let half = 0;
  new ResizeObserver(() => {
    half = track.scrollWidth / 2;
  }).observe(track);
  if (lenis) {
    lenis.on('scroll', (instance) => {
      velocity = Math.max(-40, Math.min(40, instance.velocity));
    });
  }
  let running = false;
  let raf = 0;
  const step = () => {
    if (!running) {
      raf = 0;
      return;
    }
    velocity *= 0.92;
    offset -= (reducedMotion ? 0 : 0.6) + Math.abs(velocity) * 0.35;
    if (half && -offset > half) offset += half;
    track.style.transform = `translate3d(${offset}px,0,0)`;
    raf = requestAnimationFrame(step);
  };
  if (!reducedMotion) {
    new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting;
      if (running && !raf) raf = requestAnimationFrame(step);
    }).observe(track.parentElement);
  }
}

// Custom cursor that eases toward the pointer, plus magnetic buttons. Mouse users only.
function initCursor() {
  if (!finePointer || reducedMotion) return;
  const cursor = document.querySelector('.cursor');
  let targetX = -100;
  let targetY = -100;
  let x = targetX;
  let y = targetY;
  let raf = 0;
  const follow = () => {
    x += (targetX - x) * 0.2;
    y += (targetY - y) * 0.2;
    cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
    // Stop the loop once the cursor has caught up; the next pointermove restarts it.
    raf = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.1 ? requestAnimationFrame(follow) : 0;
  };
  addEventListener(
    'pointermove',
    (event) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!raf) raf = requestAnimationFrame(follow);
      cursor.classList.add('on');
      const view = event.target.closest('[data-cursor="view"]');
      cursor.classList.toggle('view', !!view);
      cursor.classList.toggle('link', !view && !!event.target.closest('a,button,select,input,textarea,label,canvas'));
    },
    { passive: true }
  );
  document.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  follow();

  document.querySelectorAll('.mag').forEach((button) => {
    button.style.transition = 'color .5s, border-color .5s, transform .7s cubic-bezier(.16,1,.3,1)';
    button.addEventListener('pointermove', (event) => {
      const box = button.getBoundingClientRect();
      button.style.transform = `translate(${(event.clientX - box.left - box.width / 2) * 0.28}px,${(event.clientY - box.top - box.height / 2) * 0.38}px)`;
    });
    button.addEventListener('pointerleave', () => {
      button.style.transform = '';
    });
  });
}

export function initMotion() {
  initReveal();
  initMarquee();
  initCursor();
}
