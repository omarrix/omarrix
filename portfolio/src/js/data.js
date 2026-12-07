// Portfolio content: projects, experience, education, skills and tools.
// Media paths point at the committed originals in src/assets/ (see assets.manifest.json).
// This module has no DOM access, so scripts/check.mjs can import it to verify every local file exists.

const ASSETS = 'assets/';

// Brand presentation pages exported as <prefix>-page-01.webp, -02, …
const presentationPages = (prefix, count) =>
  Array.from({ length: count }, (_, index) => ({
    src: ASSETS + prefix + '-page-' + String(index + 1).padStart(2, '0') + '.webp',
    label: 'Presentation · ' + String(index + 1).padStart(2, '0'),
  }));

// Product renders exported as <prefix>-front.webp, -left, …
const productViews = (prefix, views) =>
  views.map((view) => ({
    src: ASSETS + prefix + '-' + view + '.webp',
    label: view[0].toUpperCase() + view.slice(1) + ' view',
  }));

export const projects = [
  {
    id: 'study-studio',
    name: 'Study Studio',
    category: 'Digital',
    type: 'Brand identity / EdTech',
    cover: ASSETS + 'study-logo.webp',
    bg: '#ffffff',
    contain: true,
    description:
      'A digital learning platform connecting students and tutors. The identity combines bold typography with a distinctive diagonal mark. The project spans branding, motion and the online learning experience.',
    url: 'https://study-studio.net',
    groups: [
      {
        title: 'Visual identity',
        images: [
          { src: ASSETS + 'study-wordmark.webp', label: 'Wordmark' },
          { src: ASSETS + 'study-icon.webp', label: 'App icon' },
        ],
      },
      {
        title: 'Logo animation',
        images: [{ src: ASSETS + 'study-animation.mp4', label: 'Motion identity', video: true }],
        single: true,
      },
    ],
  },
  {
    id: 'soul',
    name: 'Soul Coffee',
    category: 'Packaging',
    type: 'Brand identity / Packaging',
    cover: ASSETS + 'soul-cover.webp',
    bg: '#37010e',
    description:
      'A specialty coffee-bean brand with a warm, tactile visual identity. A flowing wordmark, cream and deep burgundy palette, resealable pouches and a flexible label system create a cohesive packaging experience.',
    pdf: ASSETS + 'soul-brand.pdf',
    url: 'https://soul-coffee-delta.vercel.app/',
    groups: [{ title: 'Brand presentation', images: presentationPages('soul', 8), single: true }],
  },
  {
    id: 'challenge-box',
    name: 'Double A Challenge Box',
    category: 'Product',
    type: 'Product concept / AI art direction',
    cover: ASSETS + 'camera-right.webp',
    bg: '#16100d',
    description:
      'A personalized acrylic savings-box concept designed around individual goals. The visual system brings together goal trackers, customized layered artwork, brand identity and AI-assisted product visualizations.',
    url: 'https://www.instagram.com/doubleachallengebox/',
    urlLabel: 'View Instagram',
    groups: [
      { title: 'Brand identity', images: [{ src: ASSETS + 'challenge-logo.png', label: 'Double A brand mark' }], single: true },
      { title: 'Photography-inspired design', images: productViews('camera', ['front', 'left', 'right', 'top']) },
      { title: 'Apartment-inspired design', images: productViews('apartment', ['front', 'left', 'right', 'top', 'back']) },
      { title: 'Music-inspired design', images: productViews('music', ['front', 'left', 'right', 'top', 'back']) },
      { title: 'Drone-inspired design', images: productViews('drone', ['front', 'left', 'right', 'top', 'back']) },
    ],
  },
  {
    id: 'shebak',
    name: 'Shebak',
    category: 'Branding',
    type: 'Brand identity / Coffee concept',
    cover: ASSETS + 'shebak-cover.webp',
    bg: '#9a2144',
    description:
      'An identity inspired by the experience of ordering coffee through a service window. An architectural arch integrates Arabic lettering with a burgundy-and-cream visual system for signage, packaging and a proposed ordering experience.',
    pdf: ASSETS + 'shebak-brand.pdf',
    url: 'https://shebak-coffee.vercel.app/',
    groups: [
      { title: 'Primary identity', images: [{ src: ASSETS + 'shebak-logo.webp', label: 'Original SHEBAK logo' }], single: true },
      { title: 'Brand presentation', images: presentationPages('shebak', 12), single: true },
    ],
  },
  {
    id: 'art-cubes',
    name: 'Art Cubes',
    category: 'Branding',
    type: 'Brand identity / Creative play',
    cover: ASSETS + 'art-cubes.webp',
    bg: '#7a1bb8',
    description:
      'A playful identity for a DIY wooden-cube art concept. A cheerful cube mascot, bold lettering and vivid purple, lime and pink establish a distinctive visual language for creative play.',
    groups: [{ title: 'Original logo', images: [{ src: ASSETS + 'art-cubes.webp', label: 'Art Cubes brand identity' }], single: true }],
  },
  {
    id: 'cloud-sun-care',
    name: 'CLOUD Sun Care',
    category: 'Packaging',
    type: 'Packaging',
    cover: 'https://omar-asset-cloud.vercel.app/cloud.avif',
    bg: '#5d8fb0',
    description:
      'A fresh and airy packaging system for CLOUD’s sunscreen and aftersun duo, designed with soft colors, clean lines and a calm sky-inspired aesthetic.',
  },
  {
    id: 'adventure-time-infinite',
    name: 'Adventure Time: Infinite',
    category: 'Product',
    type: 'Interactive sculptural book',
    cover: 'https://omar-asset-adventure.vercel.app/adventure.avif',
    bg: '#2f5444',
    description:
      'An interactive infinity cube that retells the first episode of Adventure Time. This silent sculptural book invites viewers to unfold the structure to reveal key scenes in a continuous loop.',
  },
  {
    id: 'imagine-magazine',
    name: 'Imagine Magazine',
    category: 'Editorial',
    type: 'Editorial',
    cover: 'https://omar-asset-imagine.vercel.app/imagine.avif',
    bg: '#3b3552',
    description:
      '/IMAGINE is a conceptual magazine exploring the intersection of artificial intelligence, creativity and visual communication.',
  },
];

export const projectFilters = ['All', 'Branding', 'Packaging', 'Digital', 'Product', 'Editorial'];

// `when` is shown next to the company once dates are provided.
export const experience = [
  { role: 'Graphic Designer', co: 'Freelance', when: '', text: 'Branding, social media, posters and visual communication.' },
  { role: 'Graphic Design Intern', co: 'SWOTTM Agency · Dbayeh', when: '', text: 'Branding, campaign visuals and social media assets.' },
  { role: 'Graphic Design Intern', co: 'Marketing Agency (MA) · Jdeideh', when: '', text: 'Marketing visuals, layouts and digital content production.' },
  { role: 'Graphic Designer & AI Specialist', co: 'Kyveli · International clothing brand', when: '', text: 'Apparel and social media visuals, supported by AI tools.' },
];

export const education = [
  { role: 'Bachelor in Graphic Design', co: 'Beirut Arab University · Debbieh', text: '' },
  { role: 'UI / UX Design Course', co: 'Google', text: 'User experience, wireframing and prototyping.' },
  { role: 'English & Arabic Typography Course', co: 'Typography', text: 'Letterforms, layout and bilingual design.' },
];

// Labels on the floating bubbles in the About section.
export const skills = ['Branding', 'Packaging', 'Editorial', 'UI / UX', 'AI visuals', 'Motion', 'Posters', 'Typography', 'Logo design', 'Social media', 'Storytelling'];

// Keys on the 3D keypad and chips in the Toolkit section.
export const tools = [
  { glyph: 'Ai', sub: 'Illustrator', name: 'Adobe Illustrator', use: 'Logos, vector marks and brand systems.', fg: '#f2f0eb' },
  { glyph: 'Ps', sub: 'Photoshop', name: 'Adobe Photoshop', use: 'Compositing, mockups and retouching.', fg: '#f2f0eb' },
  { glyph: 'Ae', sub: 'After Effects', name: 'Adobe After Effects', use: 'Motion graphics and logo animation.', fg: '#f2f0eb' },
  { glyph: 'Id', sub: 'InDesign', name: 'Adobe InDesign', use: 'Editorial layouts, magazines and brand presentations.', fg: '#f2f0eb' },
  { glyph: 'Fig', sub: 'Figma', name: 'Figma', use: 'UI design, wireframes and prototypes.', fg: '#f2f0eb' },
  { glyph: 'spark', sub: 'AI tools', name: 'AI tools', use: 'AI-assisted visuals, product renders and art direction.', fg: '#f2f0eb' },
  { glyph: 'Aa', sub: 'Latin type', name: 'English typography', use: 'Letterforms, hierarchy and layout.', fg: '#f2f0eb' },
  { glyph: 'ع', sub: 'Arabic type', name: 'Arabic typography', use: 'Arabic lettering and bilingual identities.', fg: '#f2f0eb', arabic: true },
];

export const marqueeWords = ['Brand identity', 'Packaging', 'Editorial', 'UI / UX', 'AI visuals', 'Motion'];
