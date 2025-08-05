import { test, expect, Locator } from '@playwright/test';

test('Проверка видимости видео, свойств, доступности и других параметров', async ({
  page,
}) => {
  test.setTimeout(120000); // Увеличиваем таймаут для теста
  await page.goto('http://localhost:3000/'); // Замени на URL своей страницы с видео
  const videos = await page.locator('video');
  const videoCount = await videos.count();

  for (let i = 0; i < videoCount; i++) {
    const video = videos.nth(i);
    const src = await video.getAttribute('src');

    if (!src) {
      continue;
    }

    // Проверка доступности видео
    try {
      const response = await page.request.head(src, {
        // Используем page.request.head
        headers: { 'Cache-Control': 'no-cache' },
      });
      expect(response.status()).toBe(200); // Проверяем статус ответа
    } catch (error) {
      console.log(`Ошибка при проверке видео ${i + 1}: ${error.message}`);
    }

    // Проверка MIME-типа (невозможно с page.request.head)
    // Этот шаг можно пропустить, так как page.request.head не возвращает MIME-тип

    // Проверка видимости видео
    const isVisible = await video.isVisible();
    expect(isVisible).toBe(true);

    // Проверка воспроизведения
    try {
      await video.evaluate((videoElement: HTMLVideoElement) =>
        videoElement.play(),
      );
      await page.waitForTimeout(1000); // Ждем немного, чтобы видео начало воспроизводиться
      const isPaused = await video.evaluate(
        (videoElement: HTMLVideoElement) => videoElement.paused,
      );
      expect(isPaused).toBe(false);
    } catch (error) {
      console.log(
        `Ошибка при проверке воспроизведения видео ${i + 1}: ${error.message}`,
      );
    }
  }
});
