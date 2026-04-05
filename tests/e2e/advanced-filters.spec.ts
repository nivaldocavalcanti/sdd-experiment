import { test, expect } from '@playwright/test';

test.describe('Advanced Filter Builder', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/#/posts');
        // Wait for the list to load
        await page.waitForSelector('.list-page');
    });

    test('should show the Advanced Filter button', async ({ page }) => {
        const advancedFilterButton = page.getByRole('button', { name: /advanced filter/i });
        await expect(advancedFilterButton).toBeVisible();
    });

    test('should open the Advanced Filter Builder dialog', async ({ page }) => {
        await page.getByRole('button', { name: /advanced filter/i }).click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toBeVisible();
        await expect(page.getByText('Advanced Filter Builder')).toBeVisible();
    });

    test('should apply a filter and show chips', async ({ page }) => {
        await page.getByRole('button', { name: /advanced filter/i }).click();
        
        // Add a clause (one is added by default in my implementation when clicking 'Clause', 
        // but the dialog starts with an empty AND group)
        await page.getByRole('button', { name: /clause/i }).click();
        
        // Fill the value
        await page.getByLabel('Value').fill('test');
        
        // Apply
        await page.getByRole('button', { name: /apply/i }).click();
        
        // Dialog should be closed
        await expect(page.getByRole('dialog')).not.toBeVisible();
        
        // Chip should be visible
        await expect(page.getByText('title contains test')).toBeVisible();
    });

    test('should clear advanced filters', async ({ page }) => {
        await page.getByRole('button', { name: /advanced filter/i }).click();
        await page.getByRole('button', { name: /clause/i }).click();
        await page.getByLabel('Value').fill('test');
        await page.getByRole('button', { name: /apply/i }).click();
        
        await expect(page.getByText('title contains test')).toBeVisible();
        
        // Click Clear Advanced
        await page.getByRole('button', { name: /clear advanced/i }).click();
        
        await expect(page.getByText('title contains test')).not.toBeVisible();
    });
});
