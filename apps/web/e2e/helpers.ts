import { expect, type Page } from '@playwright/test';

/** The seeded mock customer (dev data, see packages/mocks/README.md). */
export const MOCK_CUSTOMER = { phone: '0300 123 4567', email: 'ayesha.khan@example.com' };
export const MOCK_PASSWORD = 'Dhulai2026';

/** Signs in as the mock customer with mobile number + password; no code is sent. */
export async function signInCustomer(page: Page, next = '/app') {
  await page.goto(`/app/sign-in?next=${encodeURIComponent(next)}`);
  await page.getByTestId('identifier-input').fill(MOCK_CUSTOMER.phone);
  await page.getByTestId('password-input').fill(MOCK_PASSWORD);
  await page.getByTestId('sign-in').click();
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
