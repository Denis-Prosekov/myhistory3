import { test, expect } from '@playwright/test';

test.describe('Authentication Tests', () => {
  // 🔹 Логин: Успешный вход с корректными данными
  test('Успешный вход с корректными данными', async ({ page }) => {
    await test.step('Мокируем успешный логин', async () => {
      await page.route('**/api/login', async (route) => {
        //  Успешный ответ с данными пользователя
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            success: true,
            user: {
              email: 'test@example.com',
              role: 'user',
            },
          }),
        });
      });
    });

    await test.step('Вводим данные и отправляем форму', async () => {
      await page.fill('input[name="email"]', 'test@example.com');
      await page.fill('input[name="password"]', 'correct-password');
      await page.click('button[type="submit"]');
    });

    await test.step('Проверяем успешный вход и редирект', async () => {
      await expect(page).toHaveURL(`http://localhost:3000/dashboard`);
      // Дополнительная проверка: проверяем наличие имени пользователя на дашборде
      await expect(page.locator('.user-name')).toHaveText('test@example.com');
    });
  });

  // 🔹 Логин: Ошибка при неверном пароле
  test('Ошибка при неверном пароле', async ({ page }) => {
    await test.step('Мокируем ошибку при неверном пароле', async () => {
      await page.route('**/api/login', async (route) => {
        //  Ответ с ошибкой
        await route.fulfill({
          status: 401,
          contentType: 'application/json',
          body: JSON.stringify({
            success: false,
            message: 'Неверный логин или пароль',
          }),
        });
      });
    });
    await test.step('Вводим неверные данные и отправляем форму', async () => {
      await page.fill('input[name="email"]', 'test@example.com');
      await page.fill('input[name="password"]', 'wrong-password');
      await page.click('button[type="submit"]');
    });
    await test.step('Проверяем сообщение об ошибке', async () => {
      await expect(page.locator('.error-message')).toHaveText(
        'Неверный логин или пароль',
      );
    });
  });

  // 🔹 Логин: Ошибка при несуществующем пользователе
  test('Ошибка при несуществующем пользователе', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'unknown@example.com');
    await page.fill('input[name="password"]', 'random-password');
    await page.click('button[type="submit"]');
    // Ожидаем появления сообщения о том, что пользователь не найден
    await expect(page.locator('.error-message')).toHaveText(
      'Пользователь не найден',
    );
  });

  // 🔹 Логаут: Выход из системы
  test('Выход из системы', async ({ page }) => {
    // Предполагается, что пользователь уже авторизован
    await page.goto('http://localhost:3000/dashboard');
    await page.click('button.logout');
    // После логаута ожидается перенаправление на страницу логина
    await expect(page).toHaveURL('http://localhost:3000/login');
  });

  // 🔹 Логаут: Закрытые страницы недоступны после выхода
  test('Закрытые страницы недоступны после выхода', async ({ page }) => {
    // Авторизуемся
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'test@example.com');
    await page.fill('input[name="password"]', 'correct-password');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('http://localhost:3000/dashboard');
    // Выходим из системы
    await page.click('button.logout');
    await expect(page).toHaveURL('http://localhost:3000/login');
    // Пытаемся перейти на закрытую страницу (например, дашборд) и ожидаем перенаправление на логин
    await page.goto('http://localhost:3000/dashboard');
    await expect(page).toHaveURL('http://localhost:3000/login');
  });

  // 🔹 Роли пользователей: Обычный пользователь не видит админ-панель
  test('Обычный пользователь не видит админ-панель', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'user@example.com');
    await page.fill('input[name="password"]', 'user-password');
    await page.click('button[type="submit"]');
    // Проверяем, что элемент админ-панели скрыт
    await expect(page.locator('.admin-panel')).toBeHidden();
  });

  // 🔹 Роли пользователей: Админ видит админ-панель
  test('Админ видит админ-панель', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'admin@example.com');
    await page.fill('input[name="password"]', 'admin-password');
    await page.click('button[type="submit"]');
    // Проверяем, что админ-панель отображается
    await expect(page.locator('.admin-panel')).toBeVisible();
  });

  // 🔹 Роли пользователей: Доступ к админке запрещён без прав
  test('Доступ к админке запрещён без прав', async ({ page }) => {
    await page.goto('http://localhost:3000/login');
    await page.fill('input[name="email"]', 'user@example.com');
    await page.fill('input[name="password"]', 'user-password');
    await page.click('button[type="submit"]');
    // Пытаемся перейти в раздел для админов
    await page.goto('http://localhost:3000/admin');
    // Ожидаем, что нас перенаправят на страницу с ошибкой (например, 403 Forbidden)
    await expect(page).toHaveURL('http://localhost:3000/403');
  });
});
