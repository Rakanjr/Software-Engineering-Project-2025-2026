import { test, expect } from '@playwright/test';

test.describe('Management Dashboard Integration', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('renders the dashboard with stats and filters', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Management Dashboard' })).toBeVisible();

    await expect(page.getByText('Total Issues')).toBeVisible();
    await expect(page.getByText('In Progress')).toBeVisible();

    await expect(page.getByText('Accessibility Issues Only')).toBeVisible();
  });

  test('toggles between Map and List view successfully', async ({ page }) => {
    await expect(page.getByPlaceholder('Search issues by title, description, or location...')).toBeVisible();

    await page.getByRole('button', { name: 'Map' }).click();

    await expect(page.getByPlaceholder('Search issues by title...')).not.toBeVisible();
    await expect(page.locator('.maplibregl-map')).toBeVisible(); 

    await page.getByRole('button', { name: 'List' }).click();
    await expect(page.getByPlaceholder('Search issues by title, description, or location...')).toBeVisible();
  });

  test('teleports between User View and Management View', async ({ page }) => {
    await page.getByRole('button', { name: 'Management' }).click();
    
    await page.getByText('User View').click();

    await expect(page.getByRole('heading', { name: 'Management Dashboard' })).not.toBeVisible();

    await page.getByRole('button', { name: 'User View' }).click();
    await page.getByText('Management').click();
    await expect(page.getByRole('heading', { name: 'Management Dashboard' })).toBeVisible();
  });
});