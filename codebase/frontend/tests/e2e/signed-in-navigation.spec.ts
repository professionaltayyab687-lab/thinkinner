import { expect, test } from '@playwright/test';

/** A test account that has finished onboarding. Set both to run this spec. */
const email = process.env.E2E_USER_EMAIL;
const password = process.env.E2E_USER_PASSWORD;

const PRIMARY_TABS = [
  { name: 'Learn', path: '/learn' },
  { name: 'Tools', path: '/tools' },
  { name: 'Journey', path: '/journey' },
  { name: 'Home', path: '/home' },
] as const;

const MORE_ITEMS = [
  { name: 'Professionals', path: '/professionals' },
  { name: 'Bookings', path: '/bookings' },
  { name: 'Settings', path: '/settings' },
  { name: 'Urgent help', path: '/help' },
] as const;

test.describe('signed-in navigation on mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'Bottom navigation is mobile only');
  test.skip(email === undefined || password === undefined, 'E2E_USER_EMAIL/PASSWORD not set');

  test('reaches every tab and More item', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('Email').fill(email ?? '');
    await page.getByLabel('Password').fill(password ?? '');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/home$/);

    const nav = page.getByRole('navigation', { name: 'Main' }).last();

    for (const tab of PRIMARY_TABS) {
      await nav.getByRole('link', { name: tab.name }).click();
      await expect(page).toHaveURL(new RegExp(`${tab.path}$`));
    }

    for (const item of MORE_ITEMS) {
      await page.goto('/home');
      await nav.getByRole('button', { name: 'More' }).click();
      await page.getByRole('dialog').getByRole('link', { name: item.name }).click();
      await expect(page).toHaveURL(new RegExp(`${item.path}$`));
    }
  });
});
