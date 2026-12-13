// Content about Omar, carried over word for word from the previous site.

export const site = {
  name: 'Omar El Hallak',
  nameArabic: 'عمر الحلاق',
  role: 'Graphic designer and AI specialist',
  city: 'Beirut, Lebanon',
  origin: 'https://omar-portfolio.omarelhallak71.workers.dev',
  description:
    'Omar El Hallak is a graphic designer and AI specialist in Beirut, creating brand identities, packaging, digital experiences and AI-assisted visuals.',
  tagline: 'Creating distinctive identities, digital experiences and ideas that stay with you.',
  email: 'omarelhallak71@gmail.com',
  phone: '+961 81 355 893',
  phoneHref: 'tel:+96181355893',
  whatsapp: '96181355893',
  social: [
    { label: 'Behance', href: 'https://www.behance.net/omarm16' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/omar-el-hallak/' },
    { label: 'GitHub', href: 'https://github.com/omarrix' },
  ],
};

export const about = {
  lead:
    "I'm Omar, a graphic designer and AI specialist based in Beirut. I create impactful visuals that balance aesthetics with function, bringing creative ideas to life through design and technology.",
  body:
    'I enjoy building brands, crafting meaningful digital experiences and solving communication challenges through thoughtful design. I constantly explore new skills and creative directions.',
  expertise:
    'Logo design, brand identity, packaging, posters, editorial, social media, UI, motion graphics and visual storytelling.',
  strengths: ['Creativity', 'Adaptability', 'Time management', 'Communication', 'Teamwork'],
};

export const experience = [
  { role: 'Graphic Designer', org: 'Freelance', place: '', text: 'Branding, social media, posters and visual communication.' },
  { role: 'Graphic Design Intern', org: 'SWOTTM Agency', place: 'Dbayeh', text: 'Branding, campaign visuals and social media assets.' },
  { role: 'Graphic Design Intern', org: 'Marketing Agency (MA)', place: 'Jdeideh', text: 'Marketing visuals, layouts and digital content production.' },
  { role: 'Graphic Designer & AI Specialist', org: 'Kyveli', place: 'International clothing brand', text: 'Apparel and social media visuals, supported by AI tools.' },
];

export const education = [
  { title: 'Bachelor in Graphic Design', org: 'Beirut Arab University', place: 'Debbieh', text: '' },
  { title: 'UI / UX Design Course', org: 'Google', place: '', text: 'User experience, wireframing and prototyping.' },
  { title: 'English & Arabic Typography Course', org: 'Typography', place: '', text: 'Letterforms, layout and bilingual design.' },
];

export const toolkit = [
  {
    title: 'Design and motion',
    tools: [
      ['Illustrator', 'Brand marks and vector design'],
      ['Photoshop', 'Image editing and compositing'],
      ['After Effects', 'Motion and animation'],
      ['InDesign', 'Editorial and layouts'],
      ['Premiere Pro', 'Video editing'],
      ['Figma', 'Interface and prototyping'],
    ],
  },
  {
    title: 'AI and creative technology',
    tools: [
      ['ChatGPT', 'Ideation and creative workflows'],
      ['Claude', 'Research and development support'],
      ['Claude Code', 'AI-assisted coding, debugging and development'],
      ['Codex', 'Code and application workflows'],
    ],
  },
  {
    title: 'Web and development',
    tools: [
      ['GitHub', 'Version control and collaboration'],
      ['Cloudflare', 'Web hosting and delivery'],
      ['Supabase', 'Database and authentication'],
      ['Vercel', 'Web deployments'],
    ],
  },
];

// Services, with the projects on this site that show each one.
export const services = [
  {
    title: 'Brand identity',
    text: 'Distinctive visual systems, from logos and typography to cohesive brand applications.',
    seen: ['soul', 'shebak', 'study-studio', 'art-cubes'],
  },
  {
    title: 'Graphic and packaging design',
    text: "Print, editorial and packaging concepts that make a brand's message tangible.",
    seen: ['soul', 'cloud-sun-care', 'imagine-magazine', 'adventure-time-infinite'],
  },
  {
    title: 'AI creative direction',
    text: 'AI-assisted concept development, custom product visuals and exploratory creative workflows.',
    seen: ['challenge-box', 'imagine-magazine'],
  },
  {
    title: 'UI, UX and web',
    text: 'Intuitive interfaces, responsive websites and interactive prototypes that bring ideas to life.',
    seen: ['study-studio', 'shebak'],
    lab: 'interface',
  },
  {
    title: 'Motion and visual storytelling',
    text: 'Motion identities, animated visual systems and video content with thoughtful pacing.',
    seen: ['study-studio'],
    lab: 'motion',
  },
];

// Optional experiments, kept apart from the professional work.
export const lab = [
  {
    id: 'record-wall',
    title: 'Record Wall',
    href: '/lab/record-wall/',
    text: 'The portfolio as a wall of vinyl sleeves, with generated audio and cinematic project reveals.',
    shot: 'lab-record-wall',
  },
  {
    id: 'motion',
    title: 'Motion Lab',
    href: '/lab/motion/',
    text: 'A 66,000-point WebGL figure with real-time light and a cinematic camera orbit.',
    shot: 'lab-motion',
  },
  {
    id: 'pixel',
    title: 'Pixel edition',
    href: '/lab/editions/?style=pixel',
    text: 'A retro desktop and a project vending machine, from the earlier portfolio.',
    shot: 'lab-pixel',
  },
  {
    id: 'sticker',
    title: 'Sticker edition',
    href: '/lab/editions/?style=sticker',
    text: 'A draggable sticker board and a cutting-mat sheet of every project.',
    shot: 'lab-sticker',
  },
];
