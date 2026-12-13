// Behaviour checks for the built portfolio. Run: npm run build && npm test
import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const slugs = ['soul-coffee', 'shebak', 'double-a-challenge-box', 'study-studio', 'art-cubes', 'cloud-sun-care', 'adventure-time-infinite', 'imagine-magazine'];

function watchErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return errors;
}

async function ready(page) {
  await page.waitForFunction(() => window.__motionReady === true || !document.documentElement.classList.contains('js-motion'));
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

const scrollTo = async (page, y, settle = 300) => {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(settle);
};

// A fresh context with this project's device settings.
const deviceOf = (use) => {
  const keys = ['baseURL', 'viewport', 'userAgent', 'deviceScaleFactor', 'isMobile', 'hasTouch'];
  return Object.fromEntries(keys.filter((k) => use[k] !== undefined).map((k) => [k, use[k]]));
};

const noOverflow = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

test.describe('home', () => {
  test('loads at the top with its title, no errors, no sideways overflow', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/?debug');
    await ready(page);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toContainText('Omar');
    await page.waitForTimeout(2200);
    // The name has finished its entrance and is on screen.
    const box = await page.locator('.hero__word').first().boundingBox();
    expect(box && box.y + box.height).toBeLessThanOrEqual(page.viewportSize().height + 2);
    const opacity = await page.locator('.hero__word').first().evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(opacity)).toBeGreaterThan(0.95);
    expect(await noOverflow(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('every pinned scene starts and ends exactly at its section', async ({ page }) => {
    await page.goto('/?debug');
    await ready(page);
    const pins = await page.evaluate(() =>
      window.ScrollTrigger.getAll()
        .filter((s) => s.pin)
        .map((s, i) => {
          s.pin.dataset.testPin = String(i);
          return { i, start: s.start, end: s.end };
        }),
    );
    expect(pins.length).toBeGreaterThan(0);
    for (const p of pins) {
      const checks = [
        [p.start + 40, 0],
        [p.end + 40, -40],
      ];
      if (p.start > 60) checks.unshift([p.start - 40, 40]);
      for (const [y, expected] of checks) {
        await scrollTo(page, y, 100);
        const offBy = () => page.evaluate(([i, e]) => Math.abs(document.querySelector(`[data-test-pin="${i}"]`).getBoundingClientRect().top - e), [p.i, expected]);
        await expect.poll(offBy, { message: `pin ${p.i} at scroll ${Math.round(y)}, expected top ${expected}`, timeout: 3000 }).toBeLessThan(3);
      }
    }
  });

  test('fast scroll to the end and back restores the opening composition', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/?debug');
    await ready(page);
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    for (const y of [max * 0.3, max * 0.7, max, max * 0.5, 0]) await scrollTo(page, y, 120);
    await page.waitForTimeout(1500);
    const state = await page.evaluate(() => ({
      dip: Number(getComputedStyle(document.querySelector('[data-hero-dip]')).opacity),
      word: Number(getComputedStyle(document.querySelector('.hero__word')).opacity),
      intro: Number(getComputedStyle(document.querySelector('[data-hero-intro]')).opacity),
    }));
    expect(state.dip).toBeLessThan(0.02);
    expect(state.word).toBeGreaterThan(0.95);
    expect(state.intro).toBeGreaterThan(0.95);
    expect(errors).toEqual([]);
  });

  test('slow wheel scroll through the first chapters, then reverse', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'wheel input is a desktop gesture');
    const errors = watchErrors(page);
    await page.goto('/?debug');
    await ready(page);
    await page.mouse.move(700, 450);
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(800);
    const down = await page.evaluate(() => window.scrollY);
    expect(down).toBeGreaterThan(2500);
    for (let i = 0; i < 40; i++) {
      await page.mouse.wheel(0, -120);
      await page.waitForTimeout(60);
    }
    await page.waitForTimeout(1500);
    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(down);
    expect(await noOverflow(page)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('navigation during an animation lands on the finished composition', async ({ page }, info) => {
    const errors = watchErrors(page);
    await page.goto('/?debug');
    await page.waitForFunction(() => window.__motionReady === true);
    const open = async () => {
      if (info.project.name === 'desktop') return;
      await page.getByRole('button', { name: /menu/i }).click();
      await expect(page.locator('[data-menu]')).toHaveAttribute('data-open', '');
    };
    const navLink = (name) =>
      info.project.name === 'desktop'
        ? page.locator('.bar__nav').getByRole('link', { name, exact: true })
        : page.locator('[data-menu]').getByRole('link', { name, exact: true });

    // Mid-push in the hero, jump to the work.
    await scrollTo(page, 300, 100);
    await open();
    await navLink('Work').click();
    await page.waitForTimeout(1800);
    const work = await page.evaluate(() => {
      const st = window.ScrollTrigger.getAll().find((s) => s.pin && s.trigger.classList.contains('work__pin'));
      const title = document.querySelector('#work-title').getBoundingClientRect();
      return { y: window.scrollY, start: st ? st.start : null, titleTop: title.top, focused: document.activeElement?.id };
    });
    if (work.start !== null) expect(Math.abs(work.y - work.start)).toBeLessThan(4);
    expect(work.titleTop).toBeGreaterThan(-10);
    expect(work.titleTop).toBeLessThan(page.viewportSize().height);
    expect(work.focused).toBe('work-title');

    // From there straight to the closing scene.
    await open();
    await navLink('Contact').click();
    await page.waitForTimeout(2200);
    const fin = await page.evaluate(() => {
      const title = document.querySelector('[data-finale-title]');
      const mask = title.parentElement.getBoundingClientRect();
      return {
        // The title has finished rising into its mask (its own offset is back to zero).
        titleInMask: Math.abs(new DOMMatrixReadOnly(getComputedStyle(title).transform).m42) < 1,
        cta: Number(getComputedStyle(document.querySelector('[data-finale-cta]')).opacity),
        inView: mask.top > 0 && mask.bottom < innerHeight,
      };
    });
    expect(fin.titleInMask).toBe(true);
    expect(fin.cta).toBeGreaterThan(0.95);
    expect(fin.inView).toBe(true);
    expect(errors).toEqual([]);
  });

  test('the case browser changes project by button and arrow key', async ({ page }) => {
    await page.goto('/');
    await ready(page);
    await page.waitForTimeout(1500);
    await page.getByRole('button', { name: 'Next project' }).click();
    await expect(page.locator('[data-now-count]')).toHaveText('2 of 8');
    await expect(page.locator('[data-now-name]')).toHaveText('Shebak', { timeout: 3000 });
    await page.getByRole('button', { name: 'Next project' }).focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('[data-now-count]')).toHaveText('1 of 8');
    await expect(page.locator('[data-now-link]')).toHaveAttribute('href', '/work/soul-coffee/');
  });

  test('the project form explains errors and writes a WhatsApp message', async ({ page }) => {
    await page.goto('/#inquiry');
    await ready(page);
    await page.evaluate(() => {
      window.__opened = [];
      window.open = (url) => {
        window.__opened.push(url);
        return {};
      };
    });
    const form = page.locator('[data-inquiry]');
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[data-inquiry-error]')).toBeVisible();
    await expect(form.locator('[name="first"]')).toBeFocused();
    await expect(form.locator('[name="first"]')).toHaveAttribute('aria-invalid', 'true');
    await form.locator('[name="first"]').fill('Test');
    await form.locator('[name="last"]').fill('Visitor');
    await form.locator('[name="email"]').fill('visitor@example.test');
    await form.locator('[name="type"]').selectOption({ index: 1 });
    await form.locator('[name="brief"]').fill('A short brief for a packaging project.');
    await form.locator('button[type="submit"]').click();
    const opened = await page.evaluate(() => window.__opened);
    expect(opened).toHaveLength(1);
    expect(opened[0]).toMatch(/^https:\/\/wa\.me\/\d+\?text=/);
    expect(decodeURIComponent(opened[0])).toContain('Test Visitor');
    await expect(form.locator('[data-inquiry-status]')).toContainText('WhatsApp');
  });

  test('the phone menu traps focus and closes with Escape', async ({ page }, info) => {
    test.skip(info.project.name === 'desktop', 'the bar shows links on desktop');
    await page.goto('/');
    await ready(page);
    const toggle = page.locator('[data-menu-toggle]');
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-menu] a').first()).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
  });

  test('phones see three lab studies first and can open the rest', async ({ page }, info) => {
    test.skip(info.project.name !== 'mobile', 'phone layout only');
    await page.goto('/#lab');
    await ready(page);
    const more = page.locator('[data-lab-more]');
    await expect(more).toBeVisible();
    await expect(page.locator('.lab-card').nth(3)).toBeHidden();
    await more.click();
    await expect(page.locator('.lab-card').nth(3)).toBeVisible();
    await expect(more).toBeHidden();
  });

  test('the cursor follows the mouse and names the work', async ({ page }, info) => {
    test.skip(info.project.name !== 'desktop', 'mouse and trackpad only');
    await page.goto('/?debug');
    await ready(page);
    await page.mouse.move(300, 640, { steps: 4 });
    const cursor = page.locator('.cursor');
    await expect(page.locator('.cursor__shape')).toBeVisible();
    await expect(page.locator('html')).toHaveClass(/has-cursor/);
    const link = await page.locator('.bar__nav a', { hasText: 'Work' }).boundingBox();
    await page.mouse.move(link.x + link.width / 2, link.y + link.height / 2, { steps: 4 });
    await expect(cursor).toHaveAttribute('data-state', 'link');
    const start = await page.evaluate(() => window.ScrollTrigger.getAll().find((s) => s.trigger.classList.contains('work__pin')).start);
    await scrollTo(page, start + 1400, 1500);
    // Whichever project is fully on screen at this point of the film.
    const [px, py] = await page.evaluate(() => {
      const r = [...document.querySelectorAll('[data-plate-media]')].map((e) => e.getBoundingClientRect()).find((b) => b.left >= 0 && b.right <= innerWidth);
      return [r.left + r.width / 2, r.top + r.height / 2];
    });
    await page.mouse.move(px, py, { steps: 4 });
    await expect(cursor).toHaveAttribute('data-state', 'label');
    await expect(page.locator('.cursor__label')).toHaveText('View');
  });

  test('contact sheet', async ({ page }, info) => {
    await page.goto('/?debug');
    await ready(page);
    await page.waitForTimeout(2600);
    const dir = 'test-results/shots';
    fs.mkdirSync(dir, { recursive: true });
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const stops = 14;
    for (let i = 0; i <= stops; i++) {
      await scrollTo(page, Math.round((max * i) / stops), 1300);
      await page.screenshot({ path: `${dir}/${info.project.name}-home-${String(i).padStart(2, '0')}.jpg`, type: 'jpeg', quality: 60 });
    }
  });
});

test.describe('motion setting and fallbacks', () => {
  test('a system reduced-motion setting still gets the full motion', async ({ browser }, info) => {
    const context = await browser.newContext({ ...deviceOf(info.project.use), reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = watchErrors(page);
    await page.goto('/?debug');
    await ready(page);
    expect(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.classList.contains('js-motion'))).toBe(true);
    expect(await page.evaluate(() => window.ScrollTrigger.getAll().filter((s) => s.pin).length)).toBeGreaterThan(0);
    expect(errors).toEqual([]);
    await context.close();
  });

  test('without JavaScript every section is readable', async ({ browser }, info) => {
    const context = await browser.newContext({ ...deviceOf(info.project.use), javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/');
    const hidden = await page.evaluate(() =>
      [...document.querySelectorAll('[data-enter], [data-split], .hero__paper, .hero__word > span, .lab-card')].filter((el) => Number(getComputedStyle(el).opacity) < 0.99).length,
    );
    expect(hidden).toBe(0);
    await expect(page.locator('.hero__paper img').first()).toBeVisible();
    for (const id of ['work', 'services', 'toolkit', 'lab', 'about', 'contact']) await expect(page.locator(`#${id}`)).toBeAttached();
    await context.close();
  });

  test('no WebGL: the still print takes the stage', async ({ page }) => {
    const errors = watchErrors(page);
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        return /webgl/.test(type) ? null : get.call(this, type, ...rest);
      };
    });
    await page.goto('/');
    await ready(page);
    await page.waitForTimeout(2200);
    expect(await page.evaluate(() => document.documentElement.classList.contains('has-stage'))).toBe(false);
    const paper = await page.locator('.hero__paper').evaluate((el) => ({ o: Number(getComputedStyle(el).opacity), clip: getComputedStyle(el).clipPath }));
    expect(paper.o).toBeGreaterThan(0.99);
    expect(paper.clip === 'none' || /inset\(0(px|%)?( 0(px|%)?)*\)/.test(paper.clip)).toBe(true);
    expect(errors).toEqual([]);
  });
});

test.describe('case studies and index', () => {
  for (const slug of slugs) {
    test(`case study ${slug} renders without errors`, async ({ page }) => {
      const errors = watchErrors(page);
      const res = await page.goto(`/work/${slug}/`);
      expect(res.status()).toBe(200);
      await ready(page);
      await expect(page.locator('h1')).toHaveCount(1);
      const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      for (const f of [0.25, 0.5, 0.75, 1]) await scrollTo(page, max * f, 200);
      expect(await noOverflow(page)).toBe(true);
      await expect(page.locator('[data-next-link]')).toHaveCount(1);
      expect(errors).toEqual([]);
    });
  }

  test('configurator works by keyboard and swaps views', async ({ page }) => {
    await page.goto('/work/double-a-challenge-box/');
    await ready(page);
    const tabs = page.locator('[data-theme-tab]');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    const id = await tabs.nth(1).getAttribute('data-theme-tab');
    const panel = page.locator(`[data-theme-panel="${id}"]`);
    await expect(panel).toBeVisible();
    await page.keyboard.press('End');
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true');
    const lastPanel = page.locator(`[data-theme-panel="${await tabs.last().getAttribute('data-theme-tab')}"]`);
    const views = lastPanel.locator('[data-view-src]');
    const pressed = await views.evaluateAll((list) => list.map((b) => b.getAttribute('aria-pressed')));
    const view = views.nth(pressed.indexOf('false'));
    const before = await lastPanel.locator('[data-config-main] img').getAttribute('src');
    await view.click();
    await expect(view).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => lastPanel.locator('[data-config-main] img').getAttribute('src')).not.toBe(before);
  });

  test('work index filters update the list and the count', async ({ page }) => {
    await page.goto('/work/');
    await ready(page);
    const total = await page.locator('.wi').count();
    expect(total).toBe(8);
    const filter = page.locator('[data-filter]').nth(1);
    const cat = await filter.getAttribute('data-filter');
    await filter.click();
    await page.waitForTimeout(1000);
    const shown = await page.locator('.wi:visible').count();
    const expected = await page.locator(`.wi[data-cat="${cat}"]`).count();
    expect(shown).toBe(expected);
    await expect(page.locator('[data-index-count]')).toContainText(String(expected));
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
  });

  test('lab hub, lab pages and the 404 page', async ({ page }) => {
    const errors = watchErrors(page);
    for (const path of ['/lab/', '/lab/record-wall/', '/lab/motion/', '/lab/editions/']) {
      const res = await page.goto(path);
      expect(res.status(), path).toBe(200);
    }
    const res = await page.goto('/this-page-does-not-exist/');
    expect(res.status()).toBe(404);
    await expect(page.getByRole('link', { name: /home|selected work|back/i }).first()).toBeVisible();
    expect(errors.filter((e) => !/Failed to load resource/.test(e))).toEqual([]);
  });
});
