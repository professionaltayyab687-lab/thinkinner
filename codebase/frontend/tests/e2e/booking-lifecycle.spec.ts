import { expect, test, type Page } from '@playwright/test';

/**
 * Needs two test accounts: an onboarded consumer and a verified professional with at least one
 * open slot in the next 14 days. `E2E_PRO_ID` is the professional's user id.
 */
const consumer = { email: process.env.E2E_USER_EMAIL, password: process.env.E2E_USER_PASSWORD };
const professional = { email: process.env.E2E_PRO_EMAIL, password: process.env.E2E_PRO_PASSWORD };
const professionalId = process.env.E2E_PRO_ID;

async function signIn(page: Page, account: typeof consumer) {
  await page.goto('/login');
  await page.getByLabel('Email').fill(account.email ?? '');
  await page.getByLabel('Password').fill(account.password ?? '');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).not.toHaveURL(/\/login/);
}

test.describe('booking lifecycle', () => {
  // One project only: both projects would compete for the same slots.
  test.skip(({ isMobile }) => isMobile, 'Runs once, on desktop');
  test.skip(
    !consumer.email ||
      !consumer.password ||
      !professional.email ||
      !professional.password ||
      !professionalId,
    'E2E_USER_*, E2E_PRO_EMAIL/PASSWORD/ID not set',
  );

  test('a requested slot is confirmed and the user sees it', async ({ browser }) => {
    const userContext = await browser.newContext();
    const proContext = await browser.newContext();
    const userPage = await userContext.newPage();
    const proPage = await proContext.newPage();
    const message = `e2e request ${Date.now()}`;

    await signIn(userPage, consumer);
    await userPage.goto(`/professionals/${professionalId}`);
    await userPage
      .getByRole('button', { name: /^Choose / })
      .first()
      .click();
    await userPage.getByLabel('Message (optional)').fill(message);
    await userPage.getByRole('button', { name: 'Send request' }).click();
    await expect(userPage.getByRole('heading', { name: 'Request sent' })).toBeVisible();

    await signIn(proPage, professional);
    await proPage.goto('/professional/requests');
    const incoming = proPage.getByRole('listitem').filter({ hasText: message });
    await incoming.getByRole('button', { name: /^Confirm/ }).click();
    // It moves to the confirmed list, where confirming is no longer offered.
    await expect(incoming.getByRole('button', { name: /^Confirm/ })).toHaveCount(0);

    await userPage.goto('/bookings');
    const booking = userPage.getByRole('listitem').filter({ hasText: message });
    await expect(booking.getByText('Confirmed', { exact: true })).toBeVisible();

    await userContext.close();
    await proContext.close();
  });
});
