// Single source of truth for the portfolio's projects.
// Every sentence below comes from the project descriptions on the previous
// site; nothing here adds clients, results or claims that were not there.

const pages = (name, count, title) =>
  Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return { src: `${name}-page-${n}.webp`, alt: `${title} brand presentation, page ${i + 1}` };
  });

const views = (theme, list, title) =>
  list.map((view) => ({
    src: `${theme}-${view}.webp`,
    view,
    alt: `${title} challenge box, ${view} view`,
  }));

export const projects = [
  {
    id: 'soul',
    slug: 'soul-coffee',
    name: 'Soul Coffee',
    category: 'Packaging',
    disciplines: ['Brand identity', 'Packaging'],
    type: 'Brand identity and packaging',
    summary: 'A specialty coffee-bean brand with a warm, tactile visual identity.',
    detail:
      'A flowing wordmark, cream and deep burgundy palette, resealable pouches and a flexible label system create a cohesive packaging experience.',
    scope: ['Wordmark', 'Colour palette', 'Resealable pouches', 'Label system', 'Brand presentation', 'Website'],
    cover: 'soul-cover.webp',
    coverAlt: 'A Soul Coffee pouch with a burgundy label on a stone counter beside a bowl of coffee beans',
    tone: { bg: '#37010e', ink: '#f3e6d8' },
    pdf: 'soul-brand.pdf',
    links: [{ label: 'Visit the website', href: 'https://soul-coffee-delta.vercel.app/' }],
    groups: [{ kind: 'pages', title: 'Brand presentation', images: pages('soul', 8, 'Soul Coffee') }],
  },
  {
    id: 'shebak',
    slug: 'shebak',
    name: 'Shebak',
    category: 'Branding',
    disciplines: ['Brand identity', 'Signage', 'Packaging'],
    type: 'Brand identity, coffee concept',
    summary: 'An identity inspired by the experience of ordering coffee through a service window.',
    detail:
      'An architectural arch integrates Arabic lettering with a burgundy-and-cream visual system for signage, packaging and a proposed ordering experience.',
    scope: ['Arch logo with Arabic lettering', 'Burgundy and cream system', 'Signage', 'Packaging', 'Ordering experience', 'Website'],
    cover: 'shebak-cover.webp',
    coverAlt: 'The Shebak coffee window with burgundy awning, signage, menu board, cups and paper bag',
    tone: { bg: '#9a2144', ink: '#fbeee6' },
    pdf: 'shebak-brand.pdf',
    links: [{ label: 'Visit the website', href: 'https://shebak-coffee.vercel.app/' }],
    groups: [
      { kind: 'mark', title: 'Primary identity', images: [{ src: 'shebak-logo.webp', alt: 'The original Shebak logo: an arch with Arabic lettering' }] },
      { kind: 'pages', title: 'Brand presentation', images: pages('shebak', 12, 'Shebak') },
    ],
  },
  {
    id: 'challenge-box',
    slug: 'double-a-challenge-box',
    name: 'Double A Challenge Box',
    category: 'Product',
    disciplines: ['Product concept', 'AI art direction', 'Brand identity'],
    type: 'Product concept and AI art direction',
    summary: 'A personalized acrylic savings-box concept designed around individual goals.',
    detail:
      'The visual system brings together goal trackers, customized layered artwork, brand identity and AI-assisted product visualizations.',
    scope: ['Goal trackers', 'Layered artwork', 'Brand identity', 'AI-assisted product visualization'],
    cover: 'camera-right.webp',
    coverAlt: 'An acrylic challenge box holding a layered photography-themed diorama, lit by a sunset',
    tone: { bg: '#16100d', ink: '#f6e7cf' },
    links: [{ label: 'See it on Instagram', href: 'https://www.instagram.com/doubleachallengebox/' }],
    groups: [
      { kind: 'mark', title: 'Brand identity', images: [{ src: 'challenge-logo.png', alt: 'The Double A Challenge Box brand mark', contain: true }] },
      {
        kind: 'configurator',
        title: 'Four personalized designs',
        themes: [
          { id: 'camera', label: 'Photography', images: views('camera', ['front', 'left', 'right', 'top'], 'Photography-inspired') },
          { id: 'apartment', label: 'Apartment', images: views('apartment', ['front', 'left', 'right', 'top', 'back'], 'Apartment-inspired') },
          { id: 'music', label: 'Music', images: views('music', ['front', 'left', 'right', 'top', 'back'], 'Music-inspired') },
          { id: 'drone', label: 'Drone', images: views('drone', ['front', 'left', 'right', 'top', 'back'], 'Drone-inspired') },
        ],
      },
    ],
  },
  {
    id: 'study-studio',
    slug: 'study-studio',
    name: 'Study Studio',
    category: 'Digital',
    disciplines: ['Brand identity', 'Motion', 'Digital product'],
    type: 'Brand identity for an EdTech platform',
    summary: 'A digital learning platform connecting students and tutors.',
    detail:
      'The identity combines bold typography with a distinctive diagonal mark. The project spans branding, motion and the online learning experience.',
    scope: ['Wordmark', 'App icon', 'Logo animation', 'Online learning experience'],
    cover: 'study-logo.webp',
    coverAlt: 'The Study Studio logo: bold black lettering split by a blue diagonal stroke',
    tone: { bg: '#ffffff', ink: '#101014' },
    coverContain: true,
    video: 'study-animation.mp4',
    links: [{ label: 'Visit study-studio.net', href: 'https://study-studio.net' }],
    groups: [
      {
        kind: 'pair',
        title: 'Visual identity',
        images: [
          { src: 'study-wordmark.webp', alt: 'Study Studio wordmark', contain: true },
          { src: 'study-icon.webp', alt: 'Study Studio app icon', contain: true },
        ],
      },
      { kind: 'video', title: 'Logo animation', src: 'study-animation.mp4', poster: 'study-logo.webp', label: 'Study Studio motion identity' },
    ],
  },
  {
    id: 'art-cubes',
    slug: 'art-cubes',
    name: 'Art Cubes',
    category: 'Branding',
    disciplines: ['Brand identity', 'Character'],
    type: 'Brand identity for creative play',
    summary: 'A playful identity for a DIY wooden-cube art concept.',
    detail:
      'A cheerful cube mascot, bold lettering and vivid purple, lime and pink establish a distinctive visual language for creative play.',
    scope: ['Cube mascot', 'Logotype', 'Purple, lime and pink palette'],
    cover: 'art-cubes.webp',
    coverAlt: 'The Art Cubes logo: a winking lime cube mascot holding a paintbrush over bold lettering on purple',
    tone: { bg: '#9d20e8', ink: '#e6ff1a' },
    links: [],
    groups: [],
  },
  {
    id: 'cloud-sun-care',
    slug: 'cloud-sun-care',
    name: 'CLOUD Sun Care',
    category: 'Packaging',
    disciplines: ['Packaging'],
    type: 'Packaging',
    summary: 'A fresh and airy packaging system for CLOUD’s sunscreen and aftersun duo.',
    detail: 'Designed with soft colors, clean lines and a calm sky-inspired aesthetic.',
    scope: ['Sunscreen packaging', 'Aftersun packaging'],
    cover: 'cloud-cover.avif',
    coverAlt: 'CLOUD sunscreen box and aftersun bottle resting on a cloud above the sea',
    tone: { bg: '#dceef8', ink: '#0d2433' },
    lowRes: true,
    links: [],
    groups: [],
  },
  {
    id: 'adventure-time-infinite',
    slug: 'adventure-time-infinite',
    name: 'Adventure Time: Infinite',
    category: 'Product',
    disciplines: ['Sculptural book', 'Interaction'],
    type: 'Interactive sculptural book',
    summary: 'An interactive infinity cube that retells the first episode of Adventure Time.',
    detail: 'This silent sculptural book invites viewers to unfold the structure to reveal key scenes in a continuous loop.',
    scope: ['Infinity cube structure', 'Sequential storytelling'],
    cover: 'adventure-cover.webp',
    coverAlt: 'Adventure Time comic cover artwork used as the reference for the project',
    coverCaption: 'Reference artwork: Adventure Time comic cover, Oni Press.',
    tone: { bg: '#1f2a3a', ink: '#f6d98a' },
    links: [],
    groups: [],
  },
  {
    id: 'imagine-magazine',
    slug: 'imagine-magazine',
    name: 'Imagine Magazine',
    category: 'Editorial',
    disciplines: ['Editorial', 'AI imagery'],
    type: 'Editorial',
    summary: '/IMAGINE is a conceptual magazine exploring the intersection of artificial intelligence, creativity and visual communication.',
    detail: '',
    scope: ['Magazine cover', 'Editorial concept'],
    cover: 'imagine-cover.avif',
    coverAlt: 'The /IMAGINE magazine cover: a man seated on an aircraft wing above the clouds',
    tone: { bg: '#e5e1f2', ink: '#16131f' },
    lowRes: true,
    links: [],
    groups: [],
  },
];

export const featured = projects.slice(0, 4);
export const more = projects.slice(4);
export const categories = ['Branding', 'Packaging', 'Digital', 'Product', 'Editorial'];
export const bySlug = Object.fromEntries(projects.map((p) => [p.slug, p]));
export const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
