import { expect, test } from '@playwright/test';
import { signInCustomer } from './helpers';

test.describe('customer web app', () => {
  test('private pages send signed-out visitors to sign-in', async ({ page }) => {
    await page.goto('/app/checkout');
    await expect(page).toHaveURL(/\/app\/sign-in\?next=%2Fapp%2Fcheckout/);
  });

  test('sign-in ignores an off-site next link', async ({ page }) => {
    await page.goto('/app/sign-in?next=//evil.example');
    await page.getByTestId('phone-input').fill('0300 123 4567');
    await page.getByTestId('send-code').click();
    await expect(page.getByTestId('verify')).toBeEnabled({ timeout: 10_000 });
    await page.getByTestId('verify').click();
    await page.waitForURL(
      (url) =>
        url.origin === new URL(page.url()).origin &&
        url.pathname.startsWith('/app') &&
        !url.pathname.includes('sign-in'),
    );
    expect(new URL(page.url()).hostname).toBe('localhost');
  });

  test('checkout places an order with the mock API', async ({ page }) => {
    await signInCustomer(page);
    await page
      .getByRole('button', { name: /^Add one / })
      .first()
      .click();
    await page.getByTestId('view-basket').click();
    await page.waitForURL('**/app/basket');
    await page.getByTestId('continue-to-checkout').click();
    await page.waitForURL('**/app/checkout');
    await page.locator('[data-testid^=slot-]:not([disabled])').first().click();
    const addresses = page.getByRole('radiogroup', { name: /pick up/i }).getByRole('radio');
    if (await addresses.count()) await addresses.first().click();
    await page.getByTestId('pay').click();
    await page.waitForURL(/\/app\/orders\/[^/?]+\?placed=1/, { timeout: 15_000 });
    await expect(page.getByText(/DH-\d{5}/).first()).toBeVisible();
  });
});
