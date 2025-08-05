import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-playwright';

const baseUrl = 'http://localhost:3000'; // Базовый URL
const routes = ['/', '/about', '/contact']; // Список маршрутов

routes.forEach((route) => {
  test(`Accessibility Testing for ${route}`, async ({ page }) => {
    await page.goto(`${baseUrl}${route}`);

    await test.step(`Inject Axe and analyze accessibility for ${route}`, async () => {
      // Инжектируем Axe для проверки доступности
      await injectAxe(page);

      // Обрабатываем скрытые элементы (например, показываем модальные окна)
      await page.evaluate(() => {
        const modals = document.querySelectorAll('[data-test="modal"]');
        modals.forEach((modal) => {
          modal.classList.add('force-show'); // Добавляем класс force-show
        });
      });

      // Запускаем проверку доступности и проверяем, что нет нарушений
      await checkA11y(page, {
        runOnly: {
          type: 'tag',
          values: ['wcag2a', 'wcag2aa'], // Проверяем WCAG 2.0 уровня A и AA
        },
        // Отключаем правило, которое не нужно проверять (пример)
        // disabledRules: ['color-contrast'],
        reportViolations: true, //  Выводим подробности в консоль
        axeOptions: {
          // Добавляем селектор, чтобы axe анализировал только видимые элементы (пример)
          //   selectors: ['.main-content']
        },
      });
    });
  });
});
