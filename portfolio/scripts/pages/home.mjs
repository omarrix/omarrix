import { esc, arrow, icons, picture } from '../lib/html.mjs';
import { layout, homeSchema } from './layout.mjs';
import { projects, featured, more } from '../../src/data/projects.mjs';
import { site, about, experience, education, toolkit, services, lab } from '../../src/data/site.mjs';

const byId = Object.fromEntries(projects.map((p) => [p.id, p]));
const words = (text) => text.split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ');

export function home({ media, assets, toolGlyphs, labGrid, labShots }) {
  const cover = (p) => media[p.cover];
  const first = featured[0];

  // Data the hero stage needs: every print in the case, in order.
  const caseData = projects.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    type: p.type,
    tone: p.tone,
    texture: media[p.cover].texture,
    contain: !!p.coverContain,
  }));

  const hero = `
<section class="hero" id="top" data-hero data-own aria-labelledby="hero-title">
  <div class="hero__pin" data-hero-pin>
    <div class="hero__back" aria-hidden="true"><span class="hero__ar ar" lang="ar" dir="rtl">${esc(site.nameArabic)}</span></div>
    <figure class="hero__print" data-hero-print>
      <div class="hero__paper" data-hero-paper>
        ${projects
          .map(
            (p, i) =>
              `<div class="hero__shot${p.coverContain ? ' is-contain' : ''}" data-shot="${i}" style="--tone:${p.tone.bg}"${i ? ' hidden' : ''}>${picture(cover(p), { alt: p.coverAlt, sizes: '(max-width: 700px) 62vw, 30vw', eager: i === 0 })}</div>`,
          )
          .join('\n        ')}
      </div>
    </figure>
    <div class="hero__intro" data-hero-intro>
      <p class="hero__role t-statement" data-split>Graphic designer and AI specialist in Beirut.</p>
      <p class="hero__lede" data-enter>${esc(site.tagline)}</p>
      <div class="hero__actions" data-enter>
        <a class="button" href="#work" data-magnetic>See selected work ${arrow}</a>
        <a class="link" href="#contact">Get in touch</a>
      </div>
    </div>
    <div class="hero__browser" role="group" aria-roledescription="carousel" aria-label="Projects in the case" data-browser>
      <p class="hero__now" aria-live="polite" data-enter>
        <a class="hero__now-link" href="/work/${first.slug}/" data-now-link><span class="hero__now-name" data-now-name>${esc(first.name)}</span></a>
        <span class="hero__now-type t-small"><span data-now-type>${esc(first.type)}</span></span>
      </p>
      <div class="hero__controls" data-enter>
        <span class="t-small hero__count" data-now-count>1 of ${projects.length}</span>
        <button class="icon-button" type="button" data-prev aria-label="Previous project">${icons.prev}</button>
        <button class="icon-button" type="button" data-next aria-label="Next project">${icons.next}</button>
      </div>
    </div>
    <h1 class="hero__title t-display" id="hero-title" data-hero-title><span class="hero__word"><span>Omar</span></span> <span class="hero__word"><span>El Hallak</span></span></h1>
    <div class="hero__dip" data-hero-dip aria-hidden="true" style="background:${first.tone.bg}"></div>
  </div>
  <script type="application/json" data-case>${JSON.stringify(caseData).replaceAll('<', '\\u003c')}</script>
</section>`;

  const plate = (p, i) => `
      <article class="plate${p.coverContain ? ' plate--contain' : ''}" data-plate="${i}" style="--plate-bg:${p.tone.bg};--plate-ink:${p.tone.ink}" aria-labelledby="plate-${p.id}">
        <a class="plate__media frame${p.coverContain ? ' frame--contain' : ''}" href="/work/${p.slug}/" data-plate-media data-cursor="View" tabindex="-1" aria-hidden="true">
          <span class="plate__img" data-plate-img>${
            p.video
              ? `<video muted loop playsinline preload="none" poster="${cover(p).fallback}" data-autoplay><source src="/assets/${p.video}" type="video/mp4"></video>`
              : picture(cover(p), { alt: '', sizes: '(max-width: 1023px) 92vw, 52vw' })
          }</span>
        </a>
        <div class="plate__text" data-plate-text>
          <h3 class="plate__name t-headline" id="plate-${p.id}" data-split><a href="/work/${p.slug}/">${esc(p.name)}</a></h3>
          <p class="plate__type t-statement">${esc(p.type)}</p>
          <p class="plate__summary">${esc(p.summary)}</p>
          <a class="link" href="/work/${p.slug}/">View the case study ${arrow}</a>
        </div>
      </article>`;

  const work = `
<section class="work" id="work" aria-labelledby="work-title" data-work data-own style="--work-bg:${first.tone.bg}">
  <div class="work__pin" data-work-pin>
    <div class="work__track" data-track>
      <header class="work__card" style="--plate-bg:${first.tone.bg};--plate-ink:${first.tone.ink}">
        <h2 class="work__title t-headline" id="work-title" data-split>Selected work</h2>
        <p class="work__lede t-statement">Brand identity, packaging, product concepts and digital design. Four projects in depth, four more in the index.</p>
      </header>
      ${featured.map(plate).join('')}
      <article class="plate plate--index" data-plate="${featured.length}" aria-labelledby="more-title">
        <div class="more">
          <h3 class="more__title t-headline" id="more-title" data-split>More work</h3>
          <ul class="more__list">
            ${more
              .map(
                (p) => `<li><a class="more__row" href="/work/${p.slug}/" data-preview data-cursor="View">
              <span class="more__thumb frame">${picture(cover(p), { alt: '', sizes: '320px' })}</span>
              <span class="more__name t-statement">${esc(p.name)}</span>
              <span class="more__type t-small">${esc(p.type)}</span>
            </a></li>`,
              )
              .join('\n            ')}
          </ul>
          <a class="link" href="/work/">Every project, by discipline ${arrow}</a>
        </div>
      </article>
    </div>
  </div>
</section>`;

  let tileIndex = 0;
  const servicesHtml = `
<section class="services" id="services" aria-labelledby="services-title" data-services data-own>
  <div class="services__pin" data-services-pin>
    <div class="services__head">
      <h2 class="t-headline" id="services-title" data-split>What I do</h2>
      <p class="services__intro t-statement">From a first concept to a finished experience, I bring design and technology together.</p>
    </div>
    <ol class="services__list">
      ${services
        .map(
          (s) => `<li class="service" data-service>
        <h3 class="service__title t-statement">${esc(s.title)}</h3>
        <div class="service__body">
          <p class="service__text">${esc(s.text)}</p>
          <p class="service__seen t-small"><span class="t-soft">Seen in </span>${s.seen
            .map((id) => `<a href="/work/${byId[id].slug}/">${esc(byId[id].name)}</a>`)
            .join(', ')}</p>
        </div>
        <div class="service__tiles" aria-hidden="true">${s.seen
          .map((id) => `<a class="tile frame" href="/work/${byId[id].slug}/" tabindex="-1" data-tile-n="${tileIndex++}">${picture(media[byId[id].cover], { alt: '', sizes: '200px' })}</a>`)
          .join('')}</div>
      </li>`,
        )
        .join('\n      ')}
    </ol>
  </div>
</section>`;

  const toolkitHtml = `
<section class="toolkit" id="toolkit" aria-labelledby="toolkit-title" data-toolkit data-own>
  <div class="toolkit__pin" data-toolkit-pin>
    <div class="toolkit__head">
      <h2 class="t-headline" id="toolkit-title" data-split>Tools of the trade</h2>
      <p class="toolkit__intro t-statement">The tools I use to move from concept and visual direction to interactive experiences and live products.</p>
    </div>
    <div class="toolkit__space" data-toolkit-space>
      ${toolkit
        .map(
          (g, gi) => `<div class="toolkit__group" data-toolkit-group="${gi}">
        <h3 class="toolkit__group-title">${esc(g.title)}</h3>
        <ul>
          ${g.tools
            .map(([name, use]) => {
              const glyph = toolGlyphs[name];
              return `<li class="tool" data-tool>
            <span class="tool__mark ${glyph?.cls || ''}" aria-hidden="true">${glyph?.html || esc(name.slice(0, 2))}</span>
            <span class="tool__text"><strong>${esc(name)}</strong><span class="t-small t-soft">${esc(use)}</span></span>
          </li>`;
            })
            .join('\n          ')}
        </ul>
      </div>`,
        )
        .join('\n      ')}
    </div>
  </div>
</section>`;

  const labHtml = `
<section class="lab" id="lab" aria-labelledby="lab-title" data-lab data-own>
  <div class="lab__window" data-lab-window>
    <span class="lab__seed" data-lab-seed aria-hidden="true"></span>
    <div class="lab__head">
      <h2 class="t-headline" id="lab-title" data-split>Interfaces in motion</h2>
      <p class="lab__intro t-statement">A working lab of tactile controls, navigation and micro-interactions. Every study below responds to you.</p>
    </div>
  </div>
  <div class="lab__inner">
    <div id="ui-lab" class="ui-lab" data-ui>
      <div class="lab-intro"><span>Eight component studies, built without external services.</span><button class="lab-reset" id="lab-reset" type="button">Reset the lab</button></div>
      ${labGrid}
      <button class="button lab__more" type="button" data-lab-more hidden aria-expanded="false">Show all eight studies</button>
    </div>
    <div class="experiments" aria-labelledby="experiments-title">
      <h3 class="experiments__title t-statement" id="experiments-title">More experiments, kept apart from the work</h3>
      <ul class="experiments__list">
        ${lab
          .map(
            (x) => `<li data-enter><a class="experiment" href="${x.href}">
          <span class="experiment__shot frame">${labShots[x.shot] ? picture(labShots[x.shot], { alt: '', sizes: '(max-width: 760px) 92vw, 24vw' }) : ''}</span>
          <span class="experiment__title">${esc(x.title)}</span>
          <span class="experiment__text t-small">${esc(x.text)}</span>
        </a></li>`,
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;

  const aboutHtml = `
<section class="about" id="about" aria-labelledby="about-title" data-about data-own>
  <div class="about__light" data-about-light>
    <span class="about__ar ar" lang="ar" dir="rtl" aria-hidden="true" data-about-depth>${esc(site.nameArabic)}</span>
    <h2 class="about__title t-headline" id="about-title" data-split>Hi, I’m Omar.</h2>
    <p class="about__lead t-statement" data-words>${words(about.lead)}</p>
  </div>
  <div class="about__body grid" id="resume">
    <div class="about__col about__col--text">
      <p>${esc(about.body)}</p>
      <p class="t-soft">${esc(about.expertise)}</p>
      <p class="about__strengths">${about.strengths.map(esc).join(' · ')}</p>
      <a class="link" href="https://github.com/omarrix" target="_blank" rel="noopener">From ideas to code: GitHub @omarrix ${arrow}</a>
    </div>
    <div class="about__col">
      <h3 class="about__h t-statement">Experience</h3>
      <ul class="cv">
        ${experience
          .map(
            (e) => `<li class="cv__item" data-enter><span class="cv__role">${esc(e.role)}</span><span class="cv__org">${esc(e.org)}${e.place ? `, ${esc(e.place)}` : ''}</span><span class="cv__text t-small t-soft">${esc(e.text)}</span></li>`,
          )
          .join('\n        ')}
      </ul>
    </div>
    <div class="about__col">
      <h3 class="about__h t-statement">Education</h3>
      <ul class="cv">
        ${education
          .map(
            (e) => `<li class="cv__item" data-enter><span class="cv__role">${esc(e.title)}</span><span class="cv__org">${esc(e.org)}${e.place ? `, ${esc(e.place)}` : ''}</span>${e.text ? `<span class="cv__text t-small t-soft">${esc(e.text)}</span>` : ''}</li>`,
          )
          .join('\n        ')}
      </ul>
    </div>
  </div>
</section>`;

  const contactHtml = `
<section class="contact" id="contact" aria-labelledby="contact-title" data-contact>
  <div class="contact__finale" data-finale data-own>
    <div class="contact__slot" data-finale-slot aria-hidden="true"></div>
    <div class="contact__close">
      <h2 class="contact__title t-headline" id="contact-title"><span class="mask"><span data-finale-title>Make something worth keeping.</span></span></h2>
      <div class="contact__cta" data-finale-cta>
        <p class="contact__lede t-statement">Have a project in mind? Tell me what you’re building.</p>
        <div class="contact__actions">
          <a class="button" href="#inquiry" data-magnetic>Start a project ${arrow}</a>
          <a class="link" href="mailto:${site.email}">${esc(site.email)}</a>
        </div>
      </div>
    </div>
  </div>
  <div class="contact__inner">
    <div class="contact__lead">
      <a class="contact__email" href="mailto:${site.email}" data-enter>${esc(site.email)} <span aria-hidden="true">↗</span></a>
      <ul class="contact__links" data-enter>
        <li><a href="${site.phoneHref}">${esc(site.phone)}</a></li>
        <li><a href="https://wa.me/${site.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>
        ${site.social.map((s) => `<li><a href="${s.href}" target="_blank" rel="noopener">${s.label}</a></li>`).join('\n        ')}
      </ul>
      <p class="t-soft" data-enter>Based in ${esc(site.city)}. Working with clients near and far.</p>
    </div>
    <form class="inquiry" id="inquiry" data-inquiry data-whatsapp="${site.whatsapp}" data-enter novalidate aria-labelledby="inquiry-title">
      <h3 class="inquiry__title t-statement" id="inquiry-title">Tell me about it.</h3>
      <div class="inquiry__row">
        <label><span>First name</span><input name="first" autocomplete="given-name" required></label>
        <label><span>Last name</span><input name="last" autocomplete="family-name" required></label>
      </div>
      <div class="inquiry__row">
        <label><span>Email</span><input name="email" type="email" autocomplete="email" required></label>
        <label><span>Phone <em>(optional)</em></span><input name="phone" type="tel" autocomplete="tel"></label>
      </div>
      <div class="inquiry__row">
        <label><span>Project type</span><select name="type" required><option value="">Select a service</option><option>Brand Identity</option><option>Packaging</option><option>Editorial</option><option>UI / Web Design</option><option>AI Visual Direction</option><option>Other</option></select></label>
        <label><span>Deadline <em>(optional)</em></span><input name="deadline" type="date"></label>
      </div>
      <label><span>Project brief</span><textarea name="brief" rows="4" required></textarea></label>
      <p class="inquiry__error t-small" data-inquiry-error role="alert" hidden></p>
      <div class="inquiry__send">
        <button class="button" type="submit" data-magnetic>Send via WhatsApp ${arrow}</button>
        <p class="t-small t-soft" data-inquiry-status role="status">Opens WhatsApp with your details. Review and send there.</p>
      </div>
    </form>
  </div>
</section>`;

  const body = `<div class="stage" data-stage aria-hidden="true"><canvas class="stage__canvas" data-stage-canvas></canvas></div>
<main id="main">
${hero}
${work}
${servicesHtml}
${toolkitHtml}
${labHtml}
${aboutHtml}
${contactHtml}
</main>`;

  return layout({
    page: 'home',
    path: '/',
    body,
    assets,
    schema: homeSchema,

  });
}
