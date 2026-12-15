import { expect, test, type Page } from '@playwright/test';

const fill = async (page: Page) => {
  await page.getByLabel('Full Name').fill('José Ellis');
  await page.getByLabel('Email Address').fill('jose@example.com');
  await page.getByLabel('Message').fill('Terms & timing:\nwe would like to talk.');
};

const submit = (page: Page) => page.getByRole('button', { name: 'Open Email Draft' }).click();

test.describe('inquiry type', () => {
  const cases = [
    ['', 'general'],
    ['?type=private-investment', 'private-investment'],
    ['?type=real-estate', 'real-estate'],
    ['?type=unknown', 'general'],
  ];
  for (const [query, expected] of cases) {
    test(`"${query}" selects ${expected}`, async ({ page }) => {
      await page.goto(`contact/${query}`);
      const select = page.getByLabel('Nature of Inquiry');
      await expect(select).toHaveValue(expected);
      await select.selectOption('other');
      await expect(select).toHaveValue('other');
    });
  }

  const links = [
    ['private-investments/', 'Discuss an Investment Opportunity', 'private-investment'],
    ['real-estate/', 'Submit a Real Estate Opportunity', 'real-estate'],
    ['./', 'Get in Touch', 'general'],
    ['leadership/', 'Get in Touch', 'general'],
  ];
  for (const [from, name, expected] of links) {
    for (const width of [1440, 375]) {
      test(`"${name}" on ${from} opens at the form on a ${width}px screen`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(from);
        await page.getByRole('main').getByRole('link', { name }).click();
        await expect(page).toHaveURL(/\/contact\/.*#inquiry$/);
        await expect(page.getByLabel('Nature of Inquiry')).toHaveValue(expected);

        // The form's heading sits just below the fixed header.
        const gap = () =>
          page.evaluate(() => {
            const heading = document.querySelector('#inquiry h2')!.getBoundingClientRect();
            return heading.top - document.querySelector('[data-header]')!.getBoundingClientRect().bottom;
          });
        await expect.poll(gap).toBeGreaterThanOrEqual(0);
        await expect.poll(gap).toBeLessThan(80);
      });
    }
  }
});

test('errors are announced, linked to their fields, and keep what was typed', async ({ page }) => {
  await page.goto('contact/');
  await page.getByLabel('Company').fill('Ellis & Co');
  await page.getByLabel('Email Address').fill('not-an-email');
  await submit(page);

  const summary = page.locator('[data-summary]');
  await expect(summary).toBeFocused();
  await expect(summary.getByRole('link')).toHaveText([
    'Enter your full name.',
    'Enter a valid email address, such as name@company.com.',
    'Enter a message of at least 10 characters.',
  ]);
  await expect(page.getByLabel('Email Address')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Email Address')).toHaveAccessibleDescription(/valid email address/);
  await expect(page.getByLabel('Company')).toHaveValue('Ellis & Co');
  await expect(page.locator('[data-ready]')).toBeHidden();

  await summary.getByRole('link').first().click();
  await expect(page.getByLabel('Full Name')).toBeFocused();
  await page.keyboard.type('José Ellis');
  await expect(page.getByLabel('Full Name')).not.toHaveAttribute('aria-invalid');
});

test('a valid inquiry prepares a complete draft and never claims it was sent', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const requests: string[] = [];
  await page.goto('contact/?type=real-estate');
  page.on('request', (request) => requests.push(request.url()));
  await fill(page);
  await submit(page);

  const ready = page.locator('[data-ready]');
  await expect(ready).toBeVisible();
  await expect(ready).toContainText('reaches us only once you send it');
  await expect(ready).not.toContainText(/has been (sent|received)|thank you/i);

  const link = new URL((await ready.locator('[data-draft-link]').getAttribute('href'))!);
  expect(link.protocol + link.pathname).toBe('mailto:info@qcappartners.com');
  expect(link.searchParams.get('subject')).toBe('Real Estate inquiry from José Ellis');
  expect(link.searchParams.get('body')).toContain('Terms & timing:\r\nwe would like to talk.');

  await ready.getByRole('button', { name: 'Copy Message' }).click();
  await expect(ready).toContainText('Message copied');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('Email: jose@example.com');

  // Nothing about the inquiry goes over the network. Chrome may still be
  // fetching the favicon.
  const sent = requests.filter((url) => url.startsWith('http') && !url.endsWith('/favicon.svg'));
  expect(sent).toEqual([]);

  // Editing afterwards retires the old draft.
  await page.getByLabel('Full Name').fill('José Ellis Jr');
  await expect(ready).toBeHidden();
});
