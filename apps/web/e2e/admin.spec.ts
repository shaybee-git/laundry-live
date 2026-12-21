import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { adminNav, signInAdmin } from './helpers';

test.describe('admin panel', () => {
  test('signed-out visitors go to admin sign-in', async ({ page }) => {
    await page.goto('/admin/finance');
    await expect(page).toHaveURL(/\/admin\/sign-in\?next=%2Fadmin%2Ffinance/);
  });

  test('approve a rider and see it in the audit log', async ({ page }) => {
    await signInAdmin(page, '/admin/riders');
    await page.getByTestId('approve').first().click();
    const confirm = page.getByTestId('decision-confirm');
    if (await confirm.isVisible().catch(() => false)) await confirm.click();
    await expect(page.getByText(/approved/i).first()).toBeVisible();
    await adminNav(page, /^Audit log/);
    await expect(page.getByRole('cell', { name: 'rider.approve' })).toBeVisible();
  });

  test('add a catalog item', async ({ page }) => {
    await signInAdmin(page, '/admin/catalog');
    await page.getByTestId('item-name').fill('Waistcoat');
    await page.getByTestId('price-dry_cleaning').fill('450');
    await page.getByTestId('save-item').click();
    await expect(page.getByText('Waistcoat is live in the customer app')).toBeVisible();
    await expect(page.getByText(/^14 items/)).toBeVisible();
  });

  test('customers export a masked CSV', async ({ page }) => {
    await signInAdmin(page, '/admin/customers');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Export CSV/i }).click(),
    ]);
    const csv = await readFile((await download.path()) ?? '', 'utf8');
    const [header, ...rows] = csv
      .replace(/^\uFEFF/, '')
      .trim()
      .split(/\r?\n/);
    expect(header).toContain('Customer');
    expect(rows.length).toBeGreaterThan(0);
    expect(csv).not.toMatch(/03\d{9}/);
  });

  test('a promo code can be created and a duplicate is refused', async ({ page }) => {
    await signInAdmin(page, '/admin/promotions');
    const create = async () => {
      await page.getByTestId('promo-code').fill('WINTER25');
      await page.getByRole('textbox', { name: /^Value/ }).fill('25');
      await page.locator('input[type=date]').fill('2027-03-31');
      await page.getByRole('button', { name: 'Create code' }).click();
    };
    await create();
    await expect(page.getByRole('cell', { name: 'WINTER25', exact: true })).toBeVisible();
    await create();
    await expect(page.getByRole('alert').filter({ hasText: 'already exists' })).toBeVisible();
  });

  test('order drawer opens from the table', async ({ page }) => {
    await signInAdmin(page, '/admin/orders');
    await page.locator('tbody tr').first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
