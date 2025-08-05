import { test, expect } from '@playwright/test';

test.describe('Проверка валидности ссылок', () => {
  test('Check for broken links and additional checks', async ({ page }) => {
    await page.goto('http://localhost:3000');

    const links = await page.locator('a');
    const linkPromises: Promise<void>[] = [];

    let successfulLinks = 0;
    let brokenLinks = 0;
    let redirectLinks = 0;
    let errorLinks = 0;
    let invalidUrls = 0;
    let emptyLinks = 0;
    let consoleErrors = 0;

    // Проверка наличия ошибок в консоли
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors++;
        console.error(`Console error: ${msg.text()}`);
      }
    });

    const checkImages = true; // Добавил флаг для проверки изображений

    const checkLink = async (href: string) => {
      try {
        const response = await page.goto(href, { timeout: 10000 });
        if (response) {
          const status = response.status();
          if (status < 400) successfulLinks++;
          else if (status >= 300 && status < 400) redirectLinks++;
          else if (status === 404) brokenLinks++;
          else if (status >= 500) errorLinks++;
        } else {
          errorLinks++;
        }
      } catch (error) {
        errorLinks++;
        console.error(`Error checking link ${href}: ${error.message}`);
      }
    };

    // Проверка каждой ссылки
    for (let i = 0; i < (await links.count()); i++) {
      const link = links.nth(i);
      const href = await link.getAttribute('href');
      const textContent = await link.textContent();

      // Пропускаем пустые или локальные ссылки
      if (
        !href ||
        href.startsWith('/') ||
        href.startsWith('#') ||
        href.startsWith('javascript:')
      ) {
        if (!href) emptyLinks++;
        continue;
      }

      // Проверка валидности URL
      try {
        new URL(href); // Попытка создания URL
      } catch (error) {
        invalidUrls++;
        console.error(`Invalid URL: ${href}`);
        continue;
      }

      // Проверка на отсутствие текста в ссылке
      if (!textContent || textContent.trim() === '') {
        console.warn(`Link ${href} has no text or is empty.`);
      }

      // Проверка атрибутов rel и target
      const rel = await link.getAttribute('rel');
      if (rel && rel.includes('nofollow')) {
        console.log(`Link ${href} has rel="nofollow".`);
      }

      const target = await link.getAttribute('target');
      if (target === '_blank') {
        console.log(`Link ${href} opens in a new tab (target="_blank").`);
      }

      // Проверка доступности изображения
      if (checkImages) {
        const images = await link.locator('img');
        if ((await images.count()) > 0) {
          for (
            let imgIndex = 0;
            imgIndex < (await images.count());
            imgIndex++
          ) {
            const img = images.nth(imgIndex);
            const alt = await img.getAttribute('alt');
            if (!alt) {
              console.warn(
                `Image in link ${href} is missing an alt attribute.`,
              );
            }
            const imgSrc = await img.getAttribute('src');
            try {
              await page.goto(imgSrc!, { timeout: 5000 }); // Проверка доступности изображения
              console.log(`Image ${imgSrc} is accessible.`);
            } catch (error) {
              console.error(`Error loading image ${imgSrc}: ${error.message}`);
            }
          }
        }
      }

      linkPromises.push(checkLink(href));
    }

    // Ограничение параллельных запросов
    const BATCH_SIZE = 10;
    while (linkPromises.length) {
      await Promise.all(linkPromises.splice(0, BATCH_SIZE));
    }

    // Статистика по ссылкам
    console.log(`\nTotal successful links: ${successfulLinks}`);
    console.log(`Total broken links: ${brokenLinks}`);
    console.log(`Total redirects: ${redirectLinks}`);
    console.log(`Total errors: ${errorLinks}`);
    console.log(`Total invalid URLs: ${invalidUrls}`);
    console.log(`Total empty links: ${emptyLinks}`);
    console.log(`Total console errors: ${consoleErrors}`);
  });
});
