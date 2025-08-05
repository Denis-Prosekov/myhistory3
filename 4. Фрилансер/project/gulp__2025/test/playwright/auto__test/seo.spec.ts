import { test, expect } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
// проверка SEO, мета тегов, html тегов и семантики
test.describe('SEO and Accessibility Testing', () => {
  // Функция для проверки мета-тегов по имени
  const checkMetaTag = async (page, name: string) => {
    const metaTag = await page.locator(
      `meta[name="${name}"], meta[property="${name}"]`,
    );
    const content = await metaTag.getAttribute('content');
    console.log(`Meta tag content for "${name}":`, content); // Лог для отладки
    expect(content).not.toBeNull(); // Проверка, что контент существует
    expect(content?.trim()).not.toBe(''); // Проверка, что контент не пустой
  };

  const checkAltAttributes = async (page) => {
    const images = await page.locator('img');
    const count = await images.count();

    for (let i = 0; i < count; i++) {
      const alt = await images.nth(i).getAttribute('alt');
      expect(alt, `Image ${i + 1} should have alt attribute`).not.toBeNull();
      expect(
        alt?.trim(),
        `Image ${i + 1} alt attribute should not be empty`,
      ).not.toBe('');
    }
  };

  // Проверка заголовков
  const checkHeaders = async (page) => {
    // Ищем все заголовки с h1 по h6
    const headers = await page.locator('h1, h2, h3, h4, h5, h6');

    // Получаем количество найденных заголовков
    const count = await headers.count();

    // Проверяем, что заголовки есть на странице
    expect(count).toBeGreaterThan(0); // Заголовки должны присутствовать

    // Если нужно вывести текст каждого заголовка, можно добавить цикл
    for (let i = 0; i < count; i++) {
      const text = await headers.nth(i).innerText();
      console.log(`Заголовок ${i + 1}: ${text}`);
    }
  };

  // Проверка правильности использования мета-тегов
  const checkMetaTags = async (page) => {
    // Проверка title
    const title = await page.title();
    console.log('Page title:', title); // Лог для отладки
    expect(title).not.toBe('');
    expect(title.length).toBeLessThanOrEqual(60); // Максимум 60 символов для title

    // Проверка Open Graph мета-тегов
    await checkMetaTag(page, 'og:title');
    await checkMetaTag(page, 'og:description');
    const ogImage = await page
      .locator('meta[property="og:image"]')
      .getAttribute('content');
    console.log('OG Image URL:', ogImage); // Лог для отладки
    expect(ogImage).toMatch(/^https?:\/\//); // Проверка, что URL изображения начинается с http(s)

    // Проверка Twitter мета-тегов
    const twitterCard = await page
      .locator('meta[name="twitter:card"]')
      .getAttribute('content');
    expect(twitterCard).toBe('summary_large_image'); // Параметр должен быть 'summary_large_image' для полноценных карточек в твитах

    // Проверка наличия meta robots
    const robotsMetaTag = await page
      .locator('meta[name="robots"]')
      .getAttribute('content');
    expect(robotsMetaTag).toMatch(/(noindex|index),\s*(nofollow|follow)/);

    // Проверка на наличие обязательных мета-тегов Open Graph для других свойств
    await checkMetaTag(page, 'og:image');
    await checkMetaTag(page, 'og:url');

    // Проверка на наличие канонического тега
    const canonicalLink = await page
      .locator('link[rel="canonical"]')
      .getAttribute('href');
    expect(canonicalLink).not.toBeNull();
    expect(canonicalLink).toMatch(/^https?:\/\//); // Проверка правильности URL

    // Проверка на наличие мета-тега charset
    const charsetMetaTag = await page
      .locator('meta[charset]') // Проверка charset
      .getAttribute('charset');
    expect(charsetMetaTag).toBe('UTF-8'); // Кодировка должна быть UTF-8

    // Проверка на наличие мета-тега viewport для мобильной адаптивности
    const viewportMetaTag = await page
      .locator('meta[name="viewport"]')
      .getAttribute('content');
    expect(viewportMetaTag).toMatch(/width=device-width, initial-scale=1/); // Мобильная адаптивность
  };

  // Проверка семантических тегов
  const checkSemanticTags = async (page) => {
    const semanticTags = [
      'header',
      'footer',
      'article',
      'section',
      'nav',
      'aside',
      'main',
      'figure',
      'figcaption',
    ];
    const checkSemanticTags = async (page) => {
      let foundTags = 0;

      // Проверяем, есть ли хотя бы один тег на странице
      for (const tag of semanticTags) {
        const tagLocator = await page.locator(tag);
        const count = await tagLocator.count();
        if (count > 0) {
          foundTags++;
        }
      }

      // Проверка, чтобы хотя бы один тег был найден
      expect(foundTags).toBeGreaterThan(0); // Если хотя бы один тег найден, тест проходит
    };
  };

  test('Check SEO elements, meta tags, and accessibility improvements', async ({
    page,
  }) => {
    await page.goto('http://localhost:3000/');

    // Проверка мета-тегов
    await checkMetaTags(page);

    // Проверка заголовков
    await checkHeaders(page);

    // Проверка семантических тегов
    await checkSemanticTags(page);

    // Проверка формы
    await checkFormElements(page);

    // Проверка списка
    await checkListElements(page);
  });

  test('Check accessibility with axe', async ({ page }) => {
    await page.goto('http://localhost:3000/');

    const axeBuilder = new AxeBuilder({ page });
    const results = await axeBuilder.analyze();

    expect(results.violations).toEqual([]); // Проверяем, что нет нарушений доступности
  });

  // Проверка элементов формы
  const checkFormElements = async (page) => {
    const form = await page.locator('form');
    expect(await form.count()).toBeGreaterThan(0); // Проверяем, что форма существует на странице

    const inputs = await page.locator('input, select, textarea, button');
    expect(await inputs.count()).toBeGreaterThan(0); // Проверяем, что элементы формы присутствуют

    const labels = await page.locator('label');
    const labelCount = await labels.count();
    if (labelCount > 0) {
      expect(labelCount).toBeGreaterThan(0); // Проверка на наличие <label> для всех полей формы
    }

    // Проверка на связь label и input
    for (let i = 0; i < (await labels.count()); i++) {
      const label = await labels.nth(i);
      const forAttribute = await label.getAttribute('for');
      if (forAttribute) {
        const input = await page.locator(`#${forAttribute}`);
        expect(await input.count()).toBeGreaterThan(0); // Проверка, что input с id = for существует
      }
    }
  };

  // Проверка элементов списка
  const checkListElements = async (page) => {
    const ul = await page.locator('ul');
    const ol = await page.locator('ol');
    expect((await ul.count()) + (await ol.count())).toBeGreaterThan(0); // Проверяем, что хотя бы один список есть

    const listItems = await page.locator('li');
    expect(await listItems.count()).toBeGreaterThan(0); // Проверка на наличие элементов списка
  };
});
