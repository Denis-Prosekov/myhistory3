import { test, expect } from '@playwright/test';

test('Проверка API', async ({ request }) => {
  const apiUrl = 'https://api.example.com/v1/data';

  let response;

  await test.step('Отправка запроса к API', async () => {
    response = await request.get(apiUrl);
    expect(response.status()).toBe(200);
  });

  await test.step('Проверка заголовков ответа', async () => {
    expect(response.headers()['content-type']).toContain('application/json');
  });

  await test.step('Проверка данных ответа', async () => {
    const data = await response.json();
    expect(data).toEqual(
      expect.objectContaining({
        message: expect.any(String),
        id: expect.any(Number),
        status: expect.any(String),
      }),
    );
  });

  await test.step('Проверка времени отклика', async () => {
    const responseTime =
      response.timing().responseEnd - response.timing().requestStart;
    expect(responseTime).toBeLessThan(1000); // Ответ не должен превышать 1 секунду
  });
});
