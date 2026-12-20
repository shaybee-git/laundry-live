import { expect, type Page } from '@playwright/test';

/** Signs in as the mock customer; the mock fills the code in by itself. */
export async function signInCustomer(page: Page, next = '/app') {
  await page.goto(`/app/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByTestId('phone-input').fill('0300 123 4567');
  await page.getByTestId('send-code').click();
  await expect(page.getByTestId('verify')).toBeEnabled({ timeout: 10_000 });
  await page.getByTestId('verify').click();
  await page.waitForURL(`**${next}`);
}

/** Signs in as the mock main admin. */
export async function signInAdmin(page: Page, next = '/admin') {
  await page.goto(`/admin/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByTestId('admin-email').fill('hamza@dhulai.pk');
  await page.getByTestId('admin-send').click();
  await expect(page.getByTestId('admin-verify')).toBeEnabled({ timeout: 10_000 });
  await page.getByTestId('admin-verify').click();
  await page.waitForURL(`**${next}`);
}

/** Client-side move through the admin sidebar (a full reload would reset the in-tab mock). */
export async function adminNav(page: Page, name: RegExp) {
  const menu = page.getByRole('button', { name: /^menu$/i });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole('navigation').getByRole('link', { name }).click();
}

/** Rupee text such as "Rs 1,040" to a number of rupees. */
export const rupees = (text: string | null) => Number((text ?? '').replace(/[^\d]/g, ''));

export async function expectNoSideScroll(page: Page) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(page.viewportSize()?.width ?? 0);
}
