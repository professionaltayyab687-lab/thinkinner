import { expect, test } from '@playwright/test';

test('signed-out visitor goes from the landing page to urgent help', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await page.getByRole('banner').getByRole('link', { name: 'Urgent help' }).click();

  await expect(page).toHaveURL(/\/help$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Urgent help' })).toBeVisible();
  await expect(page.getByText('If you may be in immediate danger').first()).toBeVisible();
});
