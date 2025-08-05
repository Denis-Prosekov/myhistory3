import { test, expect } from '@playwright/test';

const routes = [
  { path: '/', selector: 'h1' },
  // { path: '/about', selector: 'h2' },
  // { path: '/contact', selector: 'form' },
];

test.describe('Routing Testing', () => {
  for (const route of routes) {
    test(`Check route: ${route.path}`, async ({ page }) => {
      // Переход на страницу
      await page.goto(`http://localhost:3000${route.path}`, { timeout: 60000 });
      // Проверка страницы
      const element = await page.$(route.selector);
      expect(element).not.toBeNull();
    });
  }
});
