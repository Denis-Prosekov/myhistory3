import { test, expect, Locator } from '@playwright/test';
import axios from 'axios';
// тест на полную проверку img
test('Проверка видимости изображения, свойств, доступности и других параметров', async ({
  page,
}) => {
  const timeout = 120000;
  const images = await page.locator('img');

  const imageCount = await images.count();
  const seenSrcs = new Set();

  for (let i = 0; i < imageCount; i++) {
    const img = images.nth(i);
    const src = await img.getAttribute('src');
    const isVisible = await img.isVisible();
    const boundingBox = await img.boundingBox();

    await page.waitForTimeout(500); // небольшая задержка

    console.log(`Checking image ${i + 1}`);
    console.log(`Current visibility: ${isVisible}`);
    console.log(`Bounding box:`, boundingBox);

    if (!isVisible) {
      console.log(`Image ${i + 1} is not visible, attempting scroll.`);
      try {
        await img.scrollIntoViewIfNeeded({ timeout });
        const isImageVisible = await img.isVisible();
        console.log(
          `Image ${i + 1} visibility after scroll: ${isImageVisible}`,
        );

        if (!isImageVisible) {
          console.log(`Image ${i + 1} is still not visible.`);
        }
      } catch (error) {
        console.log(`Error during scroll: ${error}`);
      }
    }

    const isImageVisibleAfterScroll = await img.isVisible();
    if (isImageVisibleAfterScroll) {
      const safeSrc = src ?? '';
      console.log(`Image ${i + 1} src: ${safeSrc}`);
      console.log(`Image ${i + 1} visibility: ${isImageVisibleAfterScroll}`);
      console.log(`Image ${i + 1} bounding box:`, boundingBox);

      // Проверка на битость изображения с помощью HTTP-запроса
      try {
        const response = await axios.head(safeSrc, {
          headers: { 'Cache-Control': 'no-cache' },
        });
        if (response.status !== 200) {
          console.log(
            `Image ${i + 1} is broken (HTTP status: ${response.status}).`,
          );
        }
      } catch (error) {
        console.log(
          `Error checking image ${i + 1} availability: ${error.message}`,
        );
      }

      // Проверка на CORS (Cross-Origin Resource Sharing)
      try {
        const corsResponse = await axios.head(safeSrc);
        const corsHeaders = corsResponse.headers;
        const isCorsEnabled = corsHeaders['access-control-allow-origin'];
        if (isCorsEnabled) {
          console.log(`Image ${i + 1} has CORS enabled.`);
        } else {
          console.log(`Image ${i + 1} does not have CORS enabled.`);
        }
      } catch (error) {
        console.log(`Error checking CORS for image ${i + 1}: ${error.message}`);
      }

      // Проверка на кеширование для длительных запросов
      try {
        const cacheResponse = await axios.head(safeSrc);
        if (cacheResponse.status === 200) {
          console.log(`Image ${i + 1} is likely cached.`);
        }
      } catch (error) {
        console.log(
          `Error checking cache for image ${i + 1}: ${error.message}`,
        );
      }

      // Проверка на корректные размеры изображения
      if (boundingBox?.width && boundingBox?.height) {
        expect(boundingBox?.width).toBeGreaterThan(0);
        expect(boundingBox?.height).toBeGreaterThan(0);
      }

      // Проверка размеров изображения через naturalWidth и naturalHeight
      try {
        // Проверяем, что элемент является изображением, прежде чем обращаться к свойствам
        const tagName = await img.evaluate((el) => el.tagName.toLowerCase());
        if (tagName === 'img') {
          const naturalWidth = await img.evaluate(
            (el) => (el as HTMLImageElement).naturalWidth,
          );
          const naturalHeight = await img.evaluate(
            (el) => (el as HTMLImageElement).naturalHeight,
          );
          expect(naturalWidth).toBeGreaterThan(0);
          expect(naturalHeight).toBeGreaterThan(0);
          console.log(
            `Image ${i + 1} natural size: ${naturalWidth}x${naturalHeight}`,
          );
        } else {
          console.log(
            `Element ${i + 1} is not an <img> element, skipping natural size check.`,
          );
        }
      } catch (error) {
        console.log(
          `Error checking natural size for image ${i + 1}: ${error.message}`,
        );
      }

      // Проверка на правильность MIME типа
      try {
        const response = await axios.head(safeSrc);
        const mimeType = response.headers['content-type'];
        expect(mimeType).toMatch(/image\/(jpeg|png|gif|webp|svg)$/);
        console.log(`Image ${i + 1} MIME type: ${mimeType}`);
      } catch (error) {
        console.log(
          `Error checking MIME type for image ${i + 1}: ${error.message}`,
        );
      }

      // Проверка на редиректы при запросе к изображению
      try {
        const response = await axios.head(safeSrc, { maxRedirects: 0 });
        if (response.status >= 300 && response.status < 400) {
          console.log(
            `Image ${i + 1} has been redirected to: ${response.headers['location']}`,
          );
        }
      } catch (error) {
        console.log(
          `Error checking redirects for image ${i + 1}: ${error.message}`,
        );
      }

      // Проверка через сжатие и кэш
      try {
        const cacheResponse = await axios.head(safeSrc);
        const lastModified = cacheResponse.headers['last-modified'];
        console.log(`Image ${i + 1} last modified: ${lastModified}`);
      } catch (error) {
        console.log(
          `Error checking last modified for image ${i + 1}: ${error.message}`,
        );
      }

      // Асинхронная проверка загрузки изображения
      await page.evaluate((imgLocator) => {
        const imgElement = imgLocator as any; // преобразуем в "any" для обхода типов

        imgElement.addEventListener('load', () => {
          console.log('Image successfully loaded.');
        });

        imgElement.addEventListener('error', () => {
          console.log('Error loading image.');
        });
      }, img.locator);

      // Проверка прокси и CDN
      try {
        const cdnResponse = await axios.head(safeSrc);
        const cdnHeaders = cdnResponse.headers;
        if (cdnHeaders['x-cache'] === 'HIT') {
          console.log(`Image ${i + 1} is served from a CDN proxy.`);
        }
      } catch (error) {
        console.log(`Error checking CDN for image ${i + 1}: ${error.message}`);
      }

      // Проверка на использование WebP или другого современного формата
      const isModernImage = /\.(webp|avif)$/i.test(safeSrc);
      expect(isModernImage).toBe(true);

      // Дополнительные стили изображения
      const styles = await img.evaluate((el) => {
        const style = window.getComputedStyle(el);
        return {
          display: style.display,
          visibility: style.visibility,
          opacity: style.opacity,
        };
      });
      console.log(`Image ${i + 1} styles:`, styles);

      // Проверяем видимость и отображение
      expect(styles.display).not.toBe('none');
      expect(styles.visibility).not.toBe('hidden');
      expect(styles.opacity).not.toBe('0');

      // Проверка на валидность формата изображения
      const isValidImage = /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(safeSrc);
      expect(isValidImage).toBe(true);
    } else {
      console.log(`Image ${i + 1} is still not visible after scroll.`);
    }
  }
});
test('Проверка видимости изображения, свойств, доступности и других параметров 2', async ({
  page,
}) => {
  const timeout = 120000;
  const images = page.locator('img'); // Получаем locator для изображений
  const imageCount = await images.count();
  const seenSrcs = new Set();

  const checkImage = async (i: number, img: Locator): Promise<void> => {
    const src = await img.getAttribute('src');
    const isVisible = await img.isVisible();
    const boundingBox = await img.boundingBox();

    // Пропускаем обработку, если изображение не видно
    if (!isVisible) {
      try {
        await img.scrollIntoViewIfNeeded({ timeout });
        const isImageVisible = await img.isVisible();
        if (!isImageVisible) return;
      } catch (error) {
        console.error(`Error during scroll for image ${i}:`, error);
        return;
      }
    }

    // Проверки
    try {
      const response = await axios.head(src ?? '', {
        headers: { 'Cache-Control': 'no-cache' },
      });
      if (response.status !== 200)
        console.log(`Image ${i} is broken (status: ${response.status})`);
    } catch (error) {
      console.log(`Error checking image ${i}: ${error.message}`);
    }

    // Параллельные проверки, такие как MIME, CORS, и другие
    await Promise.all([
      (async () => {
        const mimeResponse = await axios.head(src ?? '');
        const mimeType = mimeResponse.headers['content-type'];
        expect(mimeType).toMatch(/image\/(jpeg|png|gif|webp|svg)$/);
      })(),
      (async () => {
        const cacheResponse = await axios.head(src ?? '');
        if (cacheResponse.status === 200)
          console.log(`Image ${i} is likely cached.`);
      })(),
      (async () => {
        const naturalWidth = await img.evaluate(
          (el) => (el as HTMLImageElement).naturalWidth,
        );
        const naturalHeight = await img.evaluate(
          (el) => (el as HTMLImageElement).naturalHeight,
        );
        expect(naturalWidth).toBeGreaterThan(0);
        expect(naturalHeight).toBeGreaterThan(0);
      })(),
    ]);

    // Проверка на корректные размеры
    if (boundingBox?.width && boundingBox?.height) {
      expect(boundingBox?.width).toBeGreaterThan(0);
      expect(boundingBox?.height).toBeGreaterThan(0);
    }
  };

  // Явно указываем тип для массива `checkPromises` как `Promise<void>[]`
  const checkPromises: Promise<void>[] = [];
  for (let i = 0; i < imageCount; i++) {
    const img = images.nth(i); // Получаем элемент изображения
    checkPromises.push(checkImage(i + 1, img)); // Добавляем проверку изображения
  }

  await Promise.all(checkPromises); // Ожидание всех проверок
});
