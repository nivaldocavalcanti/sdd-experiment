import { test, expect } from '@playwright/test';

test.describe('Advanced Filter Builder', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:8080/#/posts');
        await page.waitForSelector('table');
    });

    test('should allow creating and applying a simple filter', async ({ page }) => {
        await page.click('button:has-text("Advanced Filter")');
        
        await page.click('button:has-text("Add Clause")');
        
        // Use more specific selectors for MUI
        // The first combobox is the Group logic (AND/OR), the second is the Field
        const fieldSelect = page.getByRole('combobox').nth(1);
        await fieldSelect.click();
        await page.getByRole('option', { name: 'Title' }).click();

        const operatorSelect = page.getByRole('combobox').nth(2);
        await operatorSelect.click();
        await page.getByRole('option', { name: 'Contains' }).click();

        await page.getByLabel('Value').fill('React');

        await page.click('button:has-text("Apply")');

        // Check if list is filtered
        await expect(page.locator('.MuiChip-label:has-text("Advanced Filter Active")')).toBeVisible();
    });

    test('should allow creating nested groups', async ({ page }) => {
        await page.click('button:has-text("Advanced Filter")');
        
        await page.click('button:has-text("Add Group")');
        
        // The third combobox should be the logic for the new group
        const groupLogicSelect = page.getByRole('combobox').nth(1);
        await expect(groupLogicSelect).toBeVisible();
    });

    test('should restore filter state from URL', async ({ page }) => {
        // Base64 for {"root":{"id":"root","logic":"AND","children":[{"id":"1","field":"status","operator":"equals","value":"published"}]}}
        const encoded = 'eyJyb290Ijp7ImlkIjoicm9vdCIsImxvZ2ljIjoiQU5EIiwiY2hpbGRyZW4iOlt7ImlkIjoiMSIsImZpZWxkIjoic3RhdHVzIiwib3BlcmF0b3IiOiJlcXVhbHMiLCJ2YWx1ZSI6InB1Ymxpc2hlZCJ9XX19';
        await page.goto(`http://localhost:8080/#/posts?filter=%7B%22filter_complex%22%3A%22${encoded}%22%7D`);
        
        await page.waitForSelector('table');
        await expect(page.locator('.MuiChip-label:has-text("Advanced Filter Active")')).toBeVisible();
    });

    test('should allow saving and applying a named filter', async ({ page }) => {
        await page.click('button:has-text("Advanced Filter")');
        await page.click('button:has-text("Save Filter")');
        
        // MUI TextField label mapping
        await page.getByLabel('Filter Name').fill('My Filter');
        // Use exact match to avoid clicking "Save Filter" again
        await page.getByRole('button', { name: 'Save', exact: true }).click();
        
        await expect(page.locator('text=My Filter')).toBeVisible();
    });
});
