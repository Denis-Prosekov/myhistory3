import { test, expect } from '@playwright/test';
// тест на нагрузку сайта
test('Проверка производительности с несколькими группами запросов', async ({
  page,
}) => {
  const urls = Array(1).fill('http://localhost:3000');
  const maxConcurrentRequests = 1; // Ограничение параллельных запросов
  console.time('Request Duration');

  const requestResults: {
    url: string;
    duration: number;
    status: number;
    firstByteDuration: number;
    error?: string;
  }[] = [];

  // Функция выполнения запроса
  const startRequest = async (url: string, index: number) => {
    console.log(`Starting request ${index + 1}: ${url}`);

    const startTime = Date.now();
    let response;
    let error = '';

    try {
      response = await page.goto(url, { timeout: 60000 });
    } catch (err) {
      error = `Network error: ${err}`;
    }

    const endTime = Date.now();
    const duration = endTime - startTime;
    const status = response ? response.status() : 0;
    const timing = response?.request().timing();
    const firstByteDuration = timing
      ? timing.responseStart - timing.requestStart
      : 0;

    requestResults.push({
      url,
      duration,
      status,
      firstByteDuration,
      error: error || (status >= 400 ? `HTTP error: ${status}` : undefined),
    });

    console.log(
      `Finished request ${index + 1}: ${url}, status: ${status}, duration: ${duration}ms, first byte: ${firstByteDuration}ms`,
    );
  };

  // Группируем запросы по `maxConcurrentRequests`
  const tasks: Promise<void>[] = [];
  for (let i = 0; i < urls.length; i += maxConcurrentRequests) {
    const batch = urls
      .slice(i, i + maxConcurrentRequests)
      .map((url, idx) => startRequest(url, i + idx));
    await Promise.allSettled(batch); // Ждём завершения текущей пачки
  }

  console.timeEnd('Request Duration');

  // Анализ результатов
  const successfulRequests = requestResults.filter((r) => r.status === 200);
  const failedRequests = requestResults.filter((r) => r.status !== 200);
  const avgDuration =
    requestResults.reduce((sum, r) => sum + r.duration, 0) /
    requestResults.length;
  const medianDuration = requestResults
    .map((r) => r.duration)
    .sort((a, b) => a - b)[Math.floor(requestResults.length / 2)];
  const failureRate = (failedRequests.length / requestResults.length) * 100;

  console.log(`✅ Успешные запросы: ${successfulRequests.length}`);
  console.log(
    `❌ Ошибки: ${failedRequests.length} (${failureRate.toFixed(2)}%)`,
  );
  console.log(`⏳ Средняя задержка: ${avgDuration.toFixed(2)}ms`);
  console.log(`📊 Медианная задержка: ${medianDuration.toFixed(2)}ms`);

  // Проверки
  expect(failureRate).toBeLessThan(10); // Не более 10% неудачных запросов
  expect(medianDuration).toBeLessThan(5000); // Медиана должна быть < 5 сек
});

test('Проверка стабильности при нагрузке', async ({ page }) => {
  const urls = Array(1).fill('http://localhost:3000');
  const maxConcurrentRequests = 1; // Ограничиваем количество одновременных запросов
  let index = 0;

  const requestResults: {
    url: string;
    duration: number;
    status: number;
    firstByteDuration: number;
    error?: string;
  }[] = [];

  // Функция для выполнения запроса
  const startRequest = async () => {
    if (index >= urls.length) return;

    const currentIndex = index++;
    const startTime = Date.now();
    let response;
    let error = '';

    try {
      response = await page.goto(urls[currentIndex], { timeout: 120000 });
    } catch (err) {
      error = `Request failed: ${err}`;
    }

    const endTime = Date.now();
    const duration = endTime - startTime;
    const status = response ? response.status() : 0;
    const timing = response?.request().timing();
    const firstByteDuration = timing
      ? timing.responseStart - timing.requestStart
      : 0;

    requestResults.push({
      url: urls[currentIndex],
      duration,
      status,
      firstByteDuration,
      error: error || (status >= 400 ? `HTTP error: ${status}` : undefined),
    });
  };

  // Запускаем запросы с ограничением на количество параллельных
  const tasks: Promise<void>[] = [];
  for (let i = 0; i < maxConcurrentRequests; i++) {
    tasks.push(startRequest());
  }

  await Promise.all(tasks);

  // Анализ результатов
  const successfulRequests = requestResults.filter((r) => r.status === 200);
  const failedRequests = requestResults.filter((r) => r.status !== 200);
  const avgDuration =
    requestResults.reduce((sum, r) => sum + r.duration, 0) /
    requestResults.length;
  const medianDuration = requestResults
    .map((r) => r.duration)
    .sort((a, b) => a - b)[Math.floor(requestResults.length / 2)];
  const failureRate = (failedRequests.length / requestResults.length) * 100;

  console.log(`✅ Успешные запросы: ${successfulRequests.length}`);
  console.log(
    `❌ Ошибки: ${failedRequests.length} (${failureRate.toFixed(2)}%)`,
  );
  console.log(`⏳ Средняя задержка: ${avgDuration.toFixed(2)}ms`);
  console.log(`📊 Медианная задержка: ${medianDuration.toFixed(2)}ms`);

  // Проверки
  expect(failureRate).toBeLessThan(10); // Допускаем не более 10% неудачных запросов
  expect(medianDuration).toBeLessThan(5000); // Проверяем, что медианное время меньше 5 сек
});
