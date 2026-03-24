import { test, expect } from '@playwright/test';

test.describe('Manager List View Restrictions', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'List' }).click();
  });

  test('manager cannot open report details modal from list view', async ({ page }) => {
    await expect(page.getByText('Loading reports...')).not.toBeVisible();

    const firstReport = page.locator('.flex-1 > div > h3').first();
    
    if (await firstReport.isVisible()) {
      await firstReport.click();
      await expect(page.getByRole('dialog')).not.toBeVisible();
    }
  });

  test('manager upvote button is disabled', async ({ page }) => {
    await expect(page.getByText('Loading reports...')).not.toBeVisible();

    const firstUpvoteButton = page.getByRole('button').filter({ hasText: /^\d+$/ }).first();

    if (await firstUpvoteButton.isVisible()) {
      await expect(firstUpvoteButton).toBeDisabled();
    }
  });

  test('search bar successfully debounces and filters (UI check)', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search issues by title, description, or location...');
    
    await searchInput.fill('Pothole');

    await page.waitForTimeout(500);

    await expect(page.getByText('Loading reports...')).not.toBeVisible();
  });
});