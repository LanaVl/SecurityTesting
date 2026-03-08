const { test, expect } = require('@playwright/test');

test.describe('Customers App UI', () => {
  const salesRepresentative = 'John Doe';

  test.beforeEach(async ({ page }) => {
    // For all tests, I'm mocking the API response.
    // The idea is just check that the frontend correctly renders what the API provides.
    await page.route('POST', process.env.API_URL, route => {
      route.fulfill({
        status: 200,
        body: JSON.stringify(require('./fixtures/customers.json'))
      });
    });
    await page.goto('/');
  });

  test.describe('Welcome Screen', () => {
    test('alerts when no name is provided', async ({ page }) => {
      page.on('dialog', async dialog => {
        expect(dialog.message()).toBe('Please provide your name');
        await dialog.dismiss();
      });

      await page.click('[data-testid="submit-btn"]');
    });

    test('directs the user to the Customer List Screen', async ({ page }) => {
      await page.fill('[data-testid="name"]', salesRepresentative);
      await page.click('[data-testid="submit-btn"]');

      await expect(page.locator(`text=Hi ${salesRepresentative}.`)).toBeVisible();
      await expect(page.locator('text=Click on each of them to view their contact details.')).toBeVisible();
      const table = page.locator('table');
      await expect(table).toBeVisible();
      await expect(table).toContainText(['Name']);
    });
  });

  test.describe('Fill in the text field and submit', () => {
    test.beforeEach(async ({ page }) => {
      await page.fill('[data-testid="name"]', salesRepresentative);
      await page.click('[data-testid="submit-btn"]');
    });

    test.describe('Customer List Screen', () => {
      test('greets and shows a table with headers and four rows', async ({ page }) => {
        await expect(page.locator(`text=Hi ${salesRepresentative}.`)).toBeVisible();
        await expect(page.locator('text=Click on each of them to view their contact details.')).toBeVisible();
        const table = page.locator('table');
        await expect(table).toBeVisible();
        await expect(table.locator('thead')).toContainText(['Name']);
      });

      test('shows the right size based on the # of employees', async ({ page }) => {
        const tableRows = page.locator('table tbody tr');
        await expect(tableRows.nth(0)).toContainText('Small');
        await expect(tableRows.nth(1)).toContainText('Medium');
        await expect(tableRows.nth(2)).toContainText('Medium');
        await expect(tableRows.nth(3)).toContainText('Small');
      });
    });

    test.describe('Contacts Detail Screen', () => {
      test('shows contact info', async ({ page }) => {
        await page.click('table tbody tr:first-child a');
        await expect(page.locator('p')).toContainText('Greg H. (customer@one.com)');
      });

      test('shows "No contact info available"', async ({ page }) => {
        await page.click('table tbody tr:nth-child(4) a');
        await expect(page.locator('p')).toContainText('No contact info available');
      });

      test('goes back to the Customer List Screen', async ({ page }) => {
        await page.click('table tbody tr:first-child a');
        await page.click('input[type="button"][value="Back to the list"]');
        await expect(page.locator('table')).toBeVisible();
      });
    });
  });
});