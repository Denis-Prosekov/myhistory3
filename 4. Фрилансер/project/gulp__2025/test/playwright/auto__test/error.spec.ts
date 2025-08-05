import { test, expect, chromium } from '@playwright/test';

// Тест на различные типы ошибок в консоли
test.describe('Console Error Testing', () => {
  test('Check console for errors, warnings, logs, and debug messages', async ({
    page,
  }) => {
    const consoleMessages: { type: string; text: string }[] = [];
    const allowedWarnings = [/SomeAllowedWarning/]; // Allowed warnings
    const allowedInfo = [/SomeAllowedInfo/]; // Allowed info messages
    let hasNetworkError = false;

    // Capture messages from the console
    page.on('console', (msg) => {
      consoleMessages.push({
        type: msg.type(),
        text: msg.text(),
      });
    });

    // Capture network responses
    page.on('response', (response) => {
      if (!response.ok()) {
        hasNetworkError = true;
      }
    });

    // Log before navigating
    console.log('Navigating to http://localhost:3000');
    await page.goto('http://localhost:3000', { waitUntil: 'load' });

    // Filter console messages
    const errors = consoleMessages.filter((msg) => msg.type === 'error');
    const warnings = consoleMessages.filter(
      (msg) =>
        msg.type === 'warning' &&
        !allowedWarnings.some((regex) => regex.test(msg.text)),
    );
    const debug = consoleMessages.filter((msg) => msg.type === 'debug');
    const infos = consoleMessages.filter(
      (msg) =>
        msg.type === 'info' &&
        !allowedInfo.some((regex) => regex.test(msg.text)),
    );

    // Basic checks
    expect(errors.length, 'should have no errors').toBe(0);
    expect(warnings.length, 'should have no unexpected warnings').toBe(0);
    expect(debug.length, 'should have no debug messages').toBe(0);
    expect(infos.length, 'should have no info messages').toBe(0);

    // Specific checks
    expect(
      errors.some((msg) => msg.text.includes('Critical')),
      'should not have critical errors',
    ).toBe(false);
    expect(
      warnings.some((msg) => msg.text.includes('Deprecation')),
      'should not have deprecation warnings',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('500')),
      'should not have 500 errors',
    ).toBe(false);
    expect(
      consoleMessages.some((msg) => msg.text.includes('unexpected')),
      'should not have unexpected errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('404 Not Found')),
      'should not have 404 errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('400 Bad Request')),
      'should not have 400 errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('Failed to load resource')),
      'should not have failed resource loading',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('TypeError')),
      'should not have TypeErrors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('ReferenceError')),
      'should not have ReferenceErrors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('CORS')),
      'should not have CORS errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('Cookie')),
      'should not have cookie errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('localStorage')),
      'should not have localStorage errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('Failed to load font')),
      'should not have font loading errors',
    ).toBe(false);
    expect(
      warnings.some((msg) => msg.text.includes('DeprecationWarning')),
      'should not have deprecation warnings',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('PluginError')),
      'should not have plugin errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('rendering error')),
      'should not have rendering errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('Worker')),
      'should not have worker errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('Failed to load image')),
      'should not have image loading errors',
    ).toBe(false);
    expect(
      errors.some((msg) => msg.text.includes('Failed to fetch')),
      'should not have fetch errors',
    ).toBe(false);

    // Check for successful response
    expect(hasNetworkError, 'should have a successful HTTP response').toBe(
      false,
    );
  });

  test('Check for CORS errors', async ({ page }) => {
    const errors: string[] = [];
    const appUrl = new URL('http://localhost:3000'); // Замени на URL своего приложения

    page.on('response', (response) => {
      const responseUrl = new URL(response.url());

      // Проверяем, что запрос был сделан к другому домену
      if (responseUrl.hostname !== appUrl.hostname) {
        const corsHeader = response.headers()['access-control-allow-origin'];
        if (!corsHeader) {
          const errorMessage = `CORS error: ${response.url()} missing Access-Control-Allow-Origin header`;
          errors.push(errorMessage);
          console.warn(errorMessage); // Выводим предупреждение в консоль
        }
      }
    });

    await page.goto('http://localhost:3000');

    await page.evaluate(async () => {
      try {
        const response = await fetch('https://api.publicapis.org/entries');
        if (!response.ok) {
          console.error(
            `Fetch error: ${response.status} ${response.statusText}`,
          );
        }
        const data = await response.json();
        console.log('Data received:', data);
      } catch (error) {
        console.error('Fetch error:', error);
      }
    });

    // Используем expect.soft() и убираем { message: ... }
    expect.soft(errors).toHaveLength(0);
  });

  test('Check cookie and localStorage', async ({ page }) => {
    await page.goto('http://localhost:3000'); // Замени на URL своего приложения

    // Устанавливаем cookie и localStorage
    await page.evaluate(() => {
      document.cookie = 'testCookie=testValue';
      localStorage.setItem('testLocalStorage', 'testValue');
    });

    // Проверяем значения cookie и localStorage
    const [cookieValue, localStorageValue] = await page.evaluate(() => {
      const cookie = document.cookie
        .split('; ')
        .find((row) => row.startsWith('testCookie='));
      const cookieValue = cookie ? cookie.split('=')[1] : null;
      const localStorageValue = localStorage.getItem('testLocalStorage');
      return [cookieValue, localStorageValue];
    });

    expect.soft(cookieValue).toBe('testValue');
    expect.soft(localStorageValue).toBe('testValue');

    // Удаляем cookie и localStorage
    await page.evaluate(() => {
      document.cookie =
        'testCookie=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
      localStorage.removeItem('testLocalStorage');
    });
  });
});

// Проверка ошибок с асинхронными запросами
test('Проверка ошибок с асинхронными запросами', async ({ page }) => {
  let hasFetchError = false;

  page.on('response', (response) => {
    if (response.url().includes('fetch') && response.status() !== 200) {
      hasFetchError = true;
    }
  });

  // Загружаем страницу
  await page.goto('http://localhost:3000', { waitUntil: 'load' });

  // Проверка на ошибки fetch
  expect(hasFetchError).toBe(false);
});

test('Проверка на CORS ошибки', async ({ page }) => {
  let corsErrorDetected = false;

  page.on('console', (msg) => {
    if (msg.text().includes('CORS')) {
      corsErrorDetected = true;
    }
  });

  await page.goto('http://localhost:3000', { waitUntil: 'load' });

  expect(corsErrorDetected).toBe(false);
});

test('Проверка cookie и localStorage', async () => {
  // Создаем новый браузерный контекст с нужными настройками
  const browser = await chromium.launch();
  const context = await browser.newContext({
    ignoreHTTPSErrors: true, // Игнорируем ошибки HTTPS
    bypassCSP: true, // Отключаем Content Security Policy
  });

  // Создаем новую страницу в контексте
  const page = await context.newPage();

  // Переходим на страницу
  await page.goto('http://localhost:3000');

  // Пытаемся взаимодействовать с localStorage и добавляем обработку ошибок
  try {
    await page.evaluate(() => {
      // Пример работы с localStorage
      localStorage.setItem('testKey', 'testValue');
      console.log('Данные записаны в localStorage');
    });
  } catch (error) {
    console.log('Ошибка при доступе к localStorage:', error);
  }

  // Проверяем, что данные записаны в localStorage (если возможно)
  const localStorageValue = await page.evaluate(() => {
    return localStorage.getItem('testKey');
  });
  expect(localStorageValue).toBe('testValue');

  // Также можно добавить проверку cookies, если нужно
  const cookies = await context.cookies();
  console.log('Cookies:', cookies);

  // Закрываем браузер
  await browser.close();
});

test('Проверка консоли на ошибки, предупреждения, логи и сообщения для отладки', async ({
  page,
}) => {
  const consoleMessages: { type: string; text: string }[] = [];
  let isSuccessResponse = false;

  page.on('console', (msg) => {
    consoleMessages.push({
      type: msg.type(),
      text: msg.text(),
    });
  });

  page.on('response', (response) => {
    if (response.status() === 200) {
      isSuccessResponse = true;
    }
  });

  await page.goto('http://localhost:3000', { waitUntil: 'load' });

  const checkConsoleMessages = (type: string, condition: string) => {
    return consoleMessages.some(
      (msg) => msg.type === type && msg.text.includes(condition),
    );
  };

  // Basic checks for different message types
  expect(checkConsoleMessages('error', 'Critical')).toBe(false);
  expect(checkConsoleMessages('warning', 'Deprecation')).toBe(false);
  expect(checkConsoleMessages('info', 'unexpected')).toBe(false);

  // Check network-related errors
  expect(checkConsoleMessages('error', '404 Not Found')).toBe(false);
  expect(checkConsoleMessages('error', '500')).toBe(false);
  expect(checkConsoleMessages('error', 'Failed to load resource')).toBe(false);

  expect(isSuccessResponse).toBe(true);
});
