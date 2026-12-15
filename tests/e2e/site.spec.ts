import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { deployment } from '../../site.config.mjs';

// The path the site is served under, with a trailing slash: "/" on the custom
// domain. Page paths below are relative to it, as is baseURL in playwright.config.ts.
const base = deployment.base.endsWith('/') ? deployment.base : `${deployment.base}/`;
const live = (path: string) => new URL(`${base}${path}`.replace(/\.\/$/, ''), deployment.origin).href;

const pages = [
  { path: './', title: 'Q Capital | Valverde Family Office', h1: 'Entrepreneurial Roots. Generational Capital.' },
  { path: 'about/', title: 'Our Firm | Q Capital', h1: 'Built by Entrepreneurs. Guided by Generations.', nav: 'Our Firm' },
  { path: 'private-investments/', title: 'Private Investments | Q Capital', h1: 'Investing in Exceptional Businesses and the People Behind Them.', nav: 'Private Investments' },
  { path: 'real-estate/', title: 'Real Estate | Q Capital', h1: 'Enduring Assets. Disciplined Ownership.', nav: 'Real Estate' },
  { path: 'leadership/', title: 'Leadership | Q Capital', h1: 'Experienced Leadership. A Shared Vision.', nav: 'Leadership' },
  { path: 'contact/', title: 'Contact | Q Capital', h1: 'Let’s Build Something Lasting.', nav: 'Contact' },
];

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  page.on('pageerror', (error) => errors.push(error.message));
  return errors;
}

for (const { path, title, h1, nav } of pages) {
  test(`${path} renders with one h1, its title and active navigation`, async ({ page }) => {
    const errors = collectErrors(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(title);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(h1);
    await expect(page.locator('header [aria-current="page"]')).toHaveText(nav ? [nav] : []);
    if (deployment.indexable) {
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', live(path));
    } else {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    }
    // Includes content security policy violations.
    expect(errors).toEqual([]);
  });

  test(`${path} has no accessibility violations`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const width of [1280, 375]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(path);
      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
    }
  });

  test(`${path} fits every screen width`, async ({ page }) => {
    for (const width of [320, 375, 768, 1023, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      const overflow = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const clipped = [...document.querySelectorAll('h1, h2, h3, p, a, li, input, button')]
          .filter((element) => {
            const box = element.getBoundingClientRect();
            return box.width > 1 && (box.right > limit + 1 || box.left < -1);
          })
          .map((element) => element.outerHTML.slice(0, 80));
        return { page: document.documentElement.scrollWidth - limit, clipped };
      });
      expect(overflow, `at ${width}px`).toEqual({ page: 0, clipped: [] });
    }
  });
}

test('every internal link and asset resolves', async ({ page, request }) => {
  const seen = new Set<string>();
  for (const { path } of pages) {
    await page.goto(path);
    const urls = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement | HTMLLinkElement>('a[href], link[href]')]
        .map((element) => element.href)
        .concat([...document.querySelectorAll('script[src]')].map((element) => (element as HTMLScriptElement).src)),
    );
    urls.filter((url) => url.startsWith('http')).forEach((url) => seen.add(url));
  }
  for (const url of seen) {
    expect(new URL(url).pathname.startsWith(base), url).toBe(true);
    expect((await request.get(url, { maxRedirects: 0 })).status(), url).toBe(200);
  }
  expect((await request.get('og.png')).status()).toBe(200);
});

test('search engines get a sitemap of the six pages, or nothing to index', async ({ request }) => {
  const robots = await (await request.get('robots.txt')).text();
  if (!deployment.indexable) {
    expect(robots).not.toContain('Sitemap');
    return;
  }
  expect(robots).toContain(`Sitemap: ${live('sitemap-index.xml')}`);
  const sitemap = await (await request.get('sitemap-0.xml')).text();
  const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url).sort();
  expect(listed).toEqual(pages.map(({ path }) => live(path)).sort());
});

test('unknown addresses show the 404 page with ways back', async ({ page }) => {
  const response = await page.goto('no-such-page/');
  expect(response?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('This page isn’t here.');
  await page.getByRole('link', { name: 'Go to the home page' }).click();
  expect(new URL(page.url()).pathname).toBe(base);
});

test('home page shows both metrics and leads to the right pages', async ({ page }) => {
  await page.goto('./');
  await expect(page.locator('[data-metric="real-estate-value"]')).toContainText('$500M+');
  await expect(page.locator('[data-metric="real-estate-value"]')).toContainText('Real Estate Owned and Managed');
  await expect(page.locator('[data-metric="aggregate-exit-value"]')).toContainText('$1B+');
  await expect(page.locator('[data-metric="aggregate-exit-value"]')).toContainText('Aggregate Exit Value');

  const main = page.getByRole('main');
  const targets = {
    'Our Firm': `${base}about/`,
    'Our Investments': `${base}#investments`,
    'Learn More about Private Investments': `${base}private-investments/`,
    'Learn More about Real Estate': `${base}real-estate/`,
    'Get in Touch': `${base}contact/#inquiry`,
  };
  for (const [name, href] of Object.entries(targets)) {
    await expect(main.getByRole('link', { name, exact: true })).toHaveAttribute('href', href);
  }
});

test('the investments anchor clears the fixed header, including after a reload', async ({ page }) => {
  await page.goto('./#investments');
  for (const _ of ['load', 'reload']) {
    await expect(page.locator('[data-header]')).toHaveClass(/is-scrolled/);
    const gap = await page.evaluate(() => {
      const heading = document.querySelector('#investments h2')!.getBoundingClientRect();
      return heading.top - document.querySelector('[data-header]')!.getBoundingClientRect().bottom;
    });
    expect(gap).toBeGreaterThanOrEqual(0);
    expect(gap).toBeLessThan(200);
    await page.reload();
  }
});

test('mobile menu works by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('./');
  const toggle = page.locator('[data-menu-toggle]');
  const link = page.locator('#site-nav').getByRole('link', { name: 'Leadership' });

  await expect(link).toBeHidden();
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(link).toBeVisible();

  await page.keyboard.press('Tab');
  await expect(page.locator('#site-nav').getByRole('link', { name: 'Our Firm' })).toBeFocused();

  await page.keyboard.press('Escape');
  await expect(link).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await link.click();
  await expect(page).toHaveURL(/\/leadership\/$/);
  await expect(page.locator('#site-nav').getByRole('link', { name: 'Leadership' })).toBeHidden();
});

test('skip link moves focus to the content', async ({ page }) => {
  await page.goto('about/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('motion is off when the visitor asks for less', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./');
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test('contact page shows the portrait, name and email address beside the form', async ({ page }) => {
  await page.goto('contact/');
  const main = page.getByRole('main');
  const portrait = main.getByRole('img', { name: 'Portrait of Nicholas Valverde' });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(main.getByRole('heading', { name: 'Nicholas Valverde' })).toBeVisible();
  await expect(main.getByRole('link', { name: 'info@qcappartners.com' })).toHaveAttribute('href', 'mailto:info@qcappartners.com');
  await expect(main.getByRole('button', { name: 'Open Email Draft' })).toBeVisible();
});

test('leadership page shows the portrait with the biography', async ({ page }) => {
  await page.goto('leadership/');
  const portrait = page.getByRole('main').getByRole('img', { name: 'Portrait of Nicholas Valverde' });
  await expect(portrait).toBeVisible();
  expect(await portrait.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText('President, Q Capital', { exact: true })).toBeVisible();
});

test('without scripting, the footer navigation and email address remain', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 375, height: 800 } });
  const page = await context.newPage();
  await page.goto('contact/');
  await expect(page.locator('[data-menu-toggle]')).toBeHidden();
  await expect(page.locator('[data-inquiry-form]')).toBeHidden();
  await expect(page.getByRole('main').getByRole('link', { name: 'info@qcappartners.com' })).toBeVisible();
  await expect(page.locator('footer nav a')).toHaveCount(5);
  await context.close();
});

test('built pages contain no other email address', () => {
  const dist = 'dist';
  const html = readdirSync(dist, { recursive: true })
    .map(String)
    .filter((file) => file.endsWith('.html'));
  expect(html).toHaveLength(7);
  for (const file of html) {
    const source = readFileSync(join(dist, file), 'utf8');
    const addresses = new Set(source.match(/[\w.+-]+@[\w-]+\.[\w.-]*\w/g) ?? []);
    expect([...addresses], file).toEqual(['info@qcappartners.com']);
  }
});
