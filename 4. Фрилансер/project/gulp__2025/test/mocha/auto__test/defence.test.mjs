import { assert } from 'chai';
import { JSDOM } from 'jsdom';

// Функция очистки ввода для защиты от XSS-атак
function sanitizeInput(input) {
  const dom = new JSDOM();
  const element = dom.window.document.createElement('div');
  element.innerHTML = input;

  // Удаляем все небезопасные теги и атрибуты
  const scripts = element.querySelectorAll('script');
  scripts.forEach(script => script.remove());

  const iframes = element.querySelectorAll('iframe');
  iframes.forEach(iframe => iframe.remove());

  const imgs = element.querySelectorAll('img');
  imgs.forEach(img => {
    img.removeAttribute('onerror');
    img.removeAttribute('onload');
  });

  const links = element.querySelectorAll('a');
  links.forEach(link => {
    if (link.href.startsWith('javascript:')) {
      link.href = '#'; // Заменяем javascript: URL на безопасный
    }
  });

  return element.innerHTML;
}

describe('Input Sanitization', () => {
  // Тест для проверки очистки пользовательского ввода
  it('should sanitize user input from <script> tags', () => {
    const input = '<script>alert("XSS")</script>';
    const sanitizedInput = sanitizeInput(input);
    assert.notInclude(sanitizedInput, '<script>');
  });

  it('should sanitize user input from <iframe> tags', () => {
    const input = '<iframe src="http://example.com"></iframe>';
    const sanitizedInput = sanitizeInput(input);
    assert.notInclude(sanitizedInput, '<iframe>');
  });

  it('should sanitize user input from <img> tags with onerror attribute', () => {
    const input = '<img src="" onerror="alert(\'XSS\')">';
    const sanitizedInput = sanitizeInput(input);
    assert.notInclude(sanitizedInput, 'onerror');
  });

  it('should sanitize user input from <a> tags with javascript: URL', () => {
    const input = '<a href="javascript:alert(\'XSS\')">Click me</a>';
    const sanitizedInput = sanitizeInput(input);
    assert.notInclude(sanitizedInput, 'javascript:');
  });

  it('should handle normal text input without XSS', () => {
    const input = 'This is a normal text input';
    const sanitizedInput = sanitizeInput(input);
    assert.equal(sanitizedInput, 'This is a normal text input');
  });
});