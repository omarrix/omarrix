// Loading and error states for pictures; videos play only while they are on screen.
import { motionOK } from './director.js';

export function initMedia(scope = document) {
  for (const img of scope.querySelectorAll('.frame img')) {
    const frame = img.closest('.frame');
    const fail = () => {
      frame.dataset.error = '';
      if (!frame.dataset.label) frame.dataset.label = img.alt || 'Image unavailable';
      img.style.visibility = 'hidden';
    };
    if (img.complete) {
      if (!img.naturalWidth && img.currentSrc) fail();
      continue;
    }
    img.dataset.loading = '';
    img.addEventListener('load', () => delete img.dataset.loading, { once: true });
    img.addEventListener(
      'error',
      () => {
        delete img.dataset.loading;
        fail();
      },
      { once: true },
    );
  }

  const videos = [...scope.querySelectorAll('video[data-autoplay]')];
  if (!videos.length) return;
  if (!motionOK) {
    // Reduced motion: keep the poster; controls (where present) still play it.
    for (const v of videos) v.removeAttribute('autoplay');
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting && !document.hidden) {
          if (v.preload !== 'auto') v.preload = 'auto';
          v.play().catch(() => {});
        } else if (!v.paused) v.pause();
      }
    },
    { threshold: 0.2 },
  );
  for (const v of videos) io.observe(v);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const v of videos) v.pause();
  });
}
