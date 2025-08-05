import { test, expect } from '@playwright/test';

test.describe('Cookies Management', () => {
  const testUrl = 'http://localhost:3000'; // Измени на свой URL
  const testCookie = {
    name: 'testCookie',
    value: '12345',
    domain: 'localhost', //  Указываем domain без http://
    path: '/',
    httpOnly: false,
    secure: false,
    sameSite: 'Lax' as 'Lax',
  };

  test.beforeEach(async ({ page }) => {
    await test.step('Navigate to test URL', async () => {
      await page.goto(testUrl);
    });
  });

  test('should set and retrieve a cookie', async ({ page, context }) => {
    await test.step('Set cookie', async () => {
      await context.addCookies([testCookie]);
    });

    await test.step('Reload page', async () => {
      await page.reload();
    });

    let storedCookie;
    await test.step('Get cookie', async () => {
      const cookies = await context.cookies();
      storedCookie = cookies.find((c) => c.name === testCookie.name);
    });

    await test.step('Verify cookie', async () => {
      expect(storedCookie).toBeDefined();
      expect(storedCookie?.value).toBe(testCookie.value);
    });
  });

  test('should update cookie value', async ({ page, context }) => {
    const updatedValue = '67890';
    const updatedCookie = { ...testCookie, value: updatedValue };

    await test.step('Update cookie value', async () => {
      await context.addCookies([updatedCookie]);
    });

    let storedCookie;
    await test.step('Get updated cookie', async () => {
      const cookies = await context.cookies();
      storedCookie = cookies.find((c) => c.name === updatedCookie.name);
    });

    await test.step('Verify updated cookie value', async () => {
      expect(storedCookie).toBeDefined();
      expect(storedCookie?.value).toBe(updatedValue);
    });
  });

  test('should delete cookie', async ({ page, context }) => {
    await test.step('Set initial cookie', async () => {
      await context.addCookies([testCookie]);
    });

    await test.step('Clear cookies', async () => {
      await context.clearCookies();
    });

    let storedCookie;
    await test.step('Check that cookie is deleted', async () => {
      const cookies = await context.cookies();
      storedCookie = cookies.find((c) => c.name === testCookie.name);
    });

    await test.step('Verify cookie is undefined', async () => {
      expect(storedCookie).toBeUndefined();
    });
  });
});
