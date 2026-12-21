import { expect, type Page, test } from '@playwright/test';
import { MOCK_CUSTOMER, MOCK_PASSWORD } from './helpers';

// Next keeps the page you came from mounted but hidden, so match visible fields only.
const field = (page: Page, id: string) => page.getByTestId(id).filter({ visible: true });

test.describe('customer accounts', () => {
  test('a wrong password is refused without sending any code', async ({ page }) => {
    await page.goto('/app/sign-in');
    await field(page, 'identifier-input').fill(MOCK_CUSTOMER.email);
    await field(page, 'password-input').fill('NotMyPassword1');
    await field(page, 'sign-in').click();
    await expect(
      page.getByText('That email, mobile number or password is not right.'),
    ).toBeVisible();
    await expect(field(page, 'otp')).toHaveCount(0);
  });

  test('sign-up emails a code, then creates the account', async ({ page }) => {
    await page.goto('/app/sign-in');
    await field(page, 'create-account').click();
    await field(page, 'phone-input').fill('0333 111 2233');
    await field(page, 'email-input').fill('sara.malik@example.com');
    await field(page, 'password-input').fill('Clean2026');
    await field(page, 'send-code').click();
    await expect(page.getByText('sara.malik@example.com')).toBeVisible();
    // The mock fills the emailed code in by itself.
    await expect(field(page, 'verify')).toBeEnabled({ timeout: 10_000 });
    await field(page, 'verify').click();
    await page.waitForURL('**/app');
  });

  test('sign-up refuses an email or mobile number that already has an account', async ({
    page,
  }) => {
    await page.goto('/app/sign-up');
    await field(page, 'phone-input').fill(MOCK_CUSTOMER.phone);
    await field(page, 'email-input').fill('someone.new@example.com');
    await field(page, 'password-input').fill('Clean2026');
    await field(page, 'send-code').click();
    await expect(page.getByText('This mobile number already has an account.')).toBeVisible();
    await field(page, 'phone-input').fill('0333 111 2234');
    await field(page, 'email-input').fill(MOCK_CUSTOMER.email);
    await field(page, 'send-code').click();
    await expect(page.getByText('This email already has an account.')).toBeVisible();
  });

  test('forgot password resets by emailed link', async ({ page }) => {
    await page.goto('/app/sign-in');
    await field(page, 'forgot').click();
    await field(page, 'email-input').fill(MOCK_CUSTOMER.email);
    await field(page, 'send-link').click();
    await expect(page.getByText('Check your email')).toBeVisible();
    await field(page, 'open-test-link').click();
    await field(page, 'password-input').fill('Fresh2026');
    await field(page, 'confirm-input').fill('Fresh2026');
    await field(page, 'save-password').click();
    await page.waitForURL('**/app/sign-in');
    await field(page, 'identifier-input').fill(MOCK_CUSTOMER.email);
    await field(page, 'password-input').fill(MOCK_PASSWORD);
    await field(page, 'sign-in').click();
    await expect(
      page.getByText('That email, mobile number or password is not right.'),
    ).toBeVisible();
    await field(page, 'password-input').fill('Fresh2026');
    await field(page, 'sign-in').click();
    await page.waitForURL('**/app');
  });
});
