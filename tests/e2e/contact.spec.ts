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

  test('investment pages link to the matching type', async ({ page }) => {
    await page.goto('private-investments/');
    await page.getByRole('link', { name: 'Discuss an Investment Opportunity' }).click();
    await expect(page.getByLabel('Nature of Inquiry')).toHaveValue('private-investment');
    await page.goto('real-estate/');
    await page.getByRole('link', { name: 'Submit a Real Estate Opportunity' }).click();
    await expect(page.getByLabel('Nature of Inquiry')).toHaveValue('real-estate');
  });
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
  expect(link.protocol + link.pathname).toBe('mailto:nv@qcappartners.com');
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
