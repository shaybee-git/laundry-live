import { expect, test } from '@playwright/test';
import { rupees } from './helpers';

test.describe('marketing site', () => {
  test('home page renders with structured data', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Dhulai/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(jsonLd ?? '{}') as { '@type'?: string };
    expect(data['@type']).toBe('DryCleaningOrLaundry');
  });

  test('price calculator adds one piece to the total', async ({ page }) => {
    await page.goto('/');
    const total = page.locator('[aria-live="polite"]').filter({ hasText: 'Rs' }).first();
    await expect(total).toBeVisible();
    const before = rupees(await total.textContent());
    const add = page.getByRole('button', { name: /^Add one / }).first();
    const row = page.locator('li').filter({ has: add });
    const price = rupees(
      await row
        .locator('span')
        .first()
        .textContent()
        .then((t) => t?.match(/Rs\s?[\d,]+/)?.[0] ?? ''),
    );
    await add.click();
    await expect.poll(async () => rupees(await total.textContent())).toBe(before + price);
  });

  test('price calculator books pieces into the basket', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Book these' }).first().click();
    await page.waitForURL('**/app/basket');
    await expect(page.getByTestId('continue-to-checkout')).toBeVisible();
  });

  test('legal and partner pages load', async ({ page }) => {
    for (const path of ['/partners', '/privacy', '/terms', '/refunds']) {
      const response = await page.goto(path);
      expect(response?.status(), path).toBe(200);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    }
  });

  test('robots, sitemap and 404', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Disallow: /admin');
    expect(robots).toMatch(/Sitemap: .*sitemap\.xml/);
    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/partners');
    expect(sitemap).not.toContain('/admin');
    expect((await request.get('/no-such-page')).status()).toBe(404);
  });
});
