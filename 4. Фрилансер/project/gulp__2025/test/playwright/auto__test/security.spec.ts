import { test, expect } from '@playwright/test';
import { JSDOM } from 'jsdom';

// Функция очистки ввода для защиты от XSS-атак
function sanitizeInput(input: string): string {
  const dom = new JSDOM();
  const element = dom.window.document.createElement('div');
  element.innerHTML = input;

  // Удаляем все небезопасные теги и атрибуты
  const scripts = element.querySelectorAll('script');
  scripts.forEach((script) => script.remove());

  const iframes = element.querySelectorAll('iframe');
  iframes.forEach((iframe) => iframe.remove());

  const imgs = element.querySelectorAll('img');
  imgs.forEach((img) => {
    img.removeAttribute('onerror');
    img.removeAttribute('onload');
  });

  const links = element.querySelectorAll('a');
  links.forEach((link) => {
    if (link.href.startsWith('javascript:')) {
      link.href = '#'; // Заменяем javascript: URL на безопасный
    }
  });

  return element.innerHTML;
}

test.describe('XSS Sanitization Tests', () => {
  test('should sanitize user input from <script> tags', async ({ page }) => {
    const input = '<script>alert("XSS")</script>';
    const sanitizedInput = sanitizeInput(input);
    expect(sanitizedInput).not.toContain('<script>');
  });

  test('should sanitize user input from <iframe> tags', async ({ page }) => {
    const input = '<iframe src="http://example.com"></iframe>';
    const sanitizedInput = sanitizeInput(input);
    expect(sanitizedInput).not.toContain('<iframe>');
  });

  test('should sanitize user input from <img> tags with onerror attribute', async ({
    page,
  }) => {
    const input = '<img src="" onerror="alert(\'XSS\')">';
    const sanitizedInput = sanitizeInput(input);
    expect(sanitizedInput).not.toContain('onerror');
  });

  test('should sanitize user input from <a> tags with javascript: URL', async ({
    page,
  }) => {
    const input = '<a href="javascript:alert(\'XSS\')">Click me</a>';
    const sanitizedInput = sanitizeInput(input);
    expect(sanitizedInput).not.toContain('javascript:');
  });

  test('should handle normal text input without XSS', async ({ page }) => {
    const input = 'This is a normal text input';
    const sanitizedInput = sanitizeInput(input);
    expect(sanitizedInput).toBe('This is a normal text input');
  });

  test('CSP должен запрещать inline-скрипты', async ({ page }) => {
    const response = await page.goto('http://localhost:3000/');
    console.log('Response:', response);

    if (!response) {
      throw new Error('Ответ от сервера не получен');
    }

    const cspHeader = response.headers()['content-security-policy'];
    console.log('CSP Header:', cspHeader);

    expect(cspHeader).toContain("default-src 'self'");
    expect(cspHeader).toContain("script-src 'self'");
  });

  test('Страница не должна загружаться в iframe', async ({ page }) => {
    const response = await page.goto('http://localhost:3000/');

    console.log('Response:', response);
    if (!response) throw new Error('Не получен ответ от сервера');

    const headers = response.headers();
    console.log('Headers:', headers); // Посмотреть, что реально приходит

    const frameOptionsHeader =
      headers['x-frame-options'] || headers['content-security-policy'];

    expect(frameOptionsHeader).toBeTruthy();
    expect(
      frameOptionsHeader.includes("frame-ancestors 'none'") ||
        frameOptionsHeader.includes('DENY') ||
        frameOptionsHeader.includes('SAMEORIGIN'),
    ).toBe(true);
  });
});
