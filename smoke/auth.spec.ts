import { expect, test } from '@playwright/test';

const BASE = 'http://localhost:5173';
const ADMIN_EMAIL = 'admin@redwords.local';
const ADMIN_PASSWORD = 'admin12345';

test.describe('auth smoke test', () => {
  test('admin guard redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto(`${BASE}/admin`);
    await expect(page).toHaveURL(/\/login$/);
  });

  async function signIn(page: import('@playwright/test').Page) {
    await page.goto(`${BASE}/login`);
    await page.waitForLoadState('networkidle');
    await page.fill('#email', ADMIN_EMAIL);
    await page.fill('#password', ADMIN_PASSWORD);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/\/admin$/);
  }

  test('admin can sign in and reach the admin interface', async ({ page }) => {
    await signIn(page);
    await expect(page.getByRole('heading', { name: 'Admin Interface' })).toBeVisible();
  });

  test('admin can navigate to a protected sub-route', async ({ page }) => {
    await signIn(page);
    await page.goto(`${BASE}/admin/words`);
    await expect(page).toHaveURL(/\/admin\/words/);
  });

  test('signing out returns to the home page', async ({ page }) => {
    await signIn(page);
    await page.click('button:has-text("Sign Out")');
    await expect(page).toHaveURL(/\/$/);
  });

  test('a newly signed-up user is blocked from the admin area', async ({ page }) => {
    const email = `smoke-${Date.now()}@redwords.local`;
    await page.goto(`${BASE}/signup`);
    await page.waitForLoadState('networkidle');
    await page.fill('#name', 'Smoke Tester');
    await page.fill('#email', email);
    await page.fill('#password', 'password12345');
    await page.click('button[type="submit"]');
    // signup does goto('/admin'), but the guard bounces non-admins back to /login
    await expect(page).toHaveURL(/\/login$/);
  });
});
