import { esc, arrow } from '../lib/html.mjs';
import { site } from '../../src/data/site.mjs';

const navItems = [
  { label: 'Work', hash: 'work' },
  { label: 'Services', hash: 'services' },
  { label: 'Lab', hash: 'lab' },
  { label: 'About', hash: 'about' },
];

export function layout({ page, title, description, path = '/', body, assets, image, schema, bodyClass = '', preload = [] }) {
  const home = page === 'home';
  const href = (hash) => (home ? `#${hash}` : `/#${hash}`);
  const canonical = site.origin + path;
  const ogImage = site.origin + (image || '/og-image.png');
  const fullTitle = title ? `${title} — ${site.name}` : `${site.name} — Graphic designer and AI specialist`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(description || site.description)}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#0d0c0b">
<meta name="color-scheme" content="dark">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(fullTitle)}">
<meta property="og:description" content="${esc(description || site.description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/mona-sans.woff2" as="font" type="font/woff2" crossorigin>
${preload.map((p) => `<link rel="preload" ${p}>`).join('\n')}
<link rel="stylesheet" href="${assets.css}">
<script>
(function(d){var r=d.documentElement;r.classList.add('js');
r.classList.add('js-motion');
setTimeout(function(){if(!window.__motionBoot)r.classList.remove('js-motion')},4000);})(document);
</script>
<script type="module" src="${assets.js}"></script>
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ''}
</head>
<body class="${esc(bodyClass)}" data-page="${esc(page)}">
<a class="skip-link" href="#main">Skip to content</a>
<header class="bar" data-bar>
  <a class="bar__mark" href="${home ? '#top' : '/'}" aria-label="${esc(site.name)}, home">${esc(site.name)}</a>
  <nav class="bar__nav" aria-label="Main">
    ${navItems.map((n) => `<a href="${n.hash === 'lab' && !home ? '/lab/' : href(n.hash)}" data-nav="${n.hash}">${n.label}</a>`).join('\n    ')}
    <a class="button" href="${href('contact')}" data-nav="contact" data-magnetic>Contact</a>
  </nav>
  <button class="bar__menu" type="button" aria-expanded="false" aria-controls="menu" data-menu-toggle><span>Menu</span><i aria-hidden="true"></i></button>
</header>
<div class="menu" id="menu" data-menu>
  <nav aria-label="Menu">
    <ul>
      <li><a href="${home ? '#top' : '/'}"><span>Home</span></a></li>
      ${navItems.map((n) => `<li><a href="${n.hash === 'lab' && !home ? '/lab/' : href(n.hash)}"><span>${n.label}</span></a></li>`).join('\n      ')}
      <li><a href="${href('contact')}"><span>Contact</span></a></li>
    </ul>
  </nav>
  <div class="menu__foot t-small">
    <a href="mailto:${site.email}">${site.email}</a>
    <span>${esc(site.city)}</span>
  </div>
</div>
${body}
${footer(home)}
</body>
</html>
`;
}

export function footer(home) {
  return `<footer class="foot">
  <span class="foot__name" aria-hidden="true">${esc(site.name)}</span>
  <div class="foot__row">
    <span>© 2026 ${esc(site.name)} · ${esc(site.city)}</span>
    <nav aria-label="Elsewhere">
      <a href="mailto:${site.email}">Email</a>
      ${site.social.map((s) => `<a href="${s.href}" target="_blank" rel="noopener">${s.label}</a>`).join('\n      ')}
      <a href="${home ? '#top' : '#main'}" data-top>Back to top <span aria-hidden="true">↑</span></a>
    </nav>
  </div>
</footer>`;
}

export const homeSchema = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  jobTitle: site.role,
  email: 'mailto:' + site.email,
  telephone: site.phone,
  address: { '@type': 'PostalAddress', addressLocality: 'Beirut', addressCountry: 'LB' },
  url: site.origin,
  sameAs: site.social.map((s) => s.href),
  knowsAbout: ['Brand identity', 'Packaging design', 'UI/UX design', 'AI creative direction', 'Motion graphics'],
};

export { arrow };
