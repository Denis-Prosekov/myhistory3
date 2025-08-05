import { test, expect } from '@playwright/test';

test.describe('Simulate geolocation', () => {
  const baseURL = 'https://example.com'; // Используем baseURL

  test.setTimeout(30000); // Увеличиваем таймаут для тестов геолокации

  const testLocations = [
    { latitude: 59.95, longitude: 30.31667 }, // Санкт-Петербург
    { latitude: 40.7128, longitude: -74.006 }, // Нью-Йорк
    { latitude: 48.8566, longitude: 2.3522 }, // Париж
  ];

  interface GeoLocation {
    latitude: number;
    longitude: number;
  }

  for (const { latitude, longitude } of testLocations) {
    test(`should handle geolocation at latitude: ${latitude} and longitude: ${longitude}`, async ({
      page,
    }) => {
      await test.step(`Устанавливаем геолокацию: ${latitude}, ${longitude}`, async () => {
        await page.context().grantPermissions(['geolocation']); // Предоставляем разрешение на геолокацию
        await page.context().setGeolocation({ latitude, longitude }); // Устанавливаем геолокацию
        await page.goto(baseURL); // Используем baseURL

        const location: GeoLocation = await page.evaluate(() => {
          // Явно указываем тип GeoLocation
          return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
              (position) =>
                resolve({
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                }),
              (error) => reject(error),
            );
          });
        });

        expect(location.latitude).toBe(latitude);
        expect(location.longitude).toBe(longitude);
      });
    });
  }

  test('should handle geolocation permission denied', async ({ page }) => {
    await test.step('Симулируем отказ в разрешении геолокации', async () => {
      await page.context().clearPermissions(); // Отзываем все разрешения
      await page.goto(baseURL);

      const errorMessage: string = await page.evaluate(() => {
        // Явно указываем тип string
        return new Promise((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (position) => resolve('success'),
            (error: GeolocationPositionError) => resolve(error.message),
          );
        });
      });
      expect(errorMessage).toBe('User denied Geolocation');
    });
  });
});
