import { expect, test } from '@playwright/test';

test.describe('marketing site', () => {
  test('home page renders with structured data', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Dhulai/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
    const data = JSON.parse(jsonLd ?? '{}') as { '@type'?: string };
    expect(data['@type']).toBe('DryCleaningOrLaundry');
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
