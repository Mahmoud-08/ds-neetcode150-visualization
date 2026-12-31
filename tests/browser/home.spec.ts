import { expect, test } from '@playwright/test';

test('home page loads with the theme and no errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });

  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'DS Visualizer' })).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(21, 22, 23)');
  expect(errors).toEqual([]);
});
