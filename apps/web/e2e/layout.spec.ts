import { test } from '@playwright/test';
import { adminNav, expectNoSideScroll, signInAdmin } from './helpers';

test.describe('responsive layout', () => {
  test('public pages fit the screen', async ({ page }) => {
    for (const path of ['/', '/partners', '/privacy', '/app', '/app/sign-in', '/admin/sign-in']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      await expectNoSideScroll(page);
    }
  });

  test('admin pages fit the screen', async ({ page }) => {
    await signInAdmin(page);
    for (const name of [
      /^Orders/,
      /^Live dispatch/,
      /^Riders/,
      /^Laundry partners/,
      /^Catalog/,
      /^Finance/,
      /^Customers/,
      /^Promotions/,
      /^Settings/,
      /^Audit log/,
    ]) {
      await adminNav(page, name);
      await page.waitForTimeout(500);
      await expectNoSideScroll(page);
    }
  });
});
