// Small helpers for writing HTML from the build.

export const esc = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

export const attrs = (object) =>
  Object.entries(object)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => (v === true ? k : `${k}="${esc(v)}"`))
    .join(' ');

export const arrow = '<span class="arrow" aria-hidden="true">→</span>';

export const icons = {
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
};

/**
 * A responsive <picture> from a media manifest entry.
 * media: { w, h, color, avif: [{w,url}], webp: [{w,url}], fallback }
 */
export function picture(media, { alt = '', sizes = '100vw', eager = false, className = '', fit } = {}) {
  if (!media) throw new Error('picture(): missing media for alt "' + alt + '"');
  const set = (list) => list.map((v) => `${v.url} ${v.w}w`).join(', ');
  const img = attrs({
    src: media.fallback,
    srcset: set(media.webp),
    sizes,
    width: media.w,
    height: media.h,
    alt,
    loading: eager ? 'eager' : 'lazy',
    decoding: 'async',
    fetchpriority: eager ? 'high' : undefined,
    class: className || undefined,
    style: fit ? `object-fit:${fit}` : undefined,
  });
  return `<picture>${media.avif.length ? `<source type="image/avif" srcset="${set(media.avif)}" sizes="${esc(sizes)}">` : ''}<source type="image/webp" srcset="${set(media.webp)}" sizes="${esc(sizes)}"><img ${img}></picture>`;
}
