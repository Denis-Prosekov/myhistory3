import { test, expect, devices } from '@playwright/test';

test.describe('UI Interaction Tests', () => {
  // 1. Нажатия и клики:
  // - Проверить, что при клике на кнопку происходит нужное действие (например, отправка формы, открытие меню или переход на другую страницу).
  test('Клик по кнопке отправки формы', async ({ page }) => {
    await page.goto('/form');

    await test.step('Заполнение и отправка формы', async () => {
      // Заполняем форму
      await page.fill('input[name="username"]', 'TestUser');
      await page.fill('input[name="email"]', 'test@example.com');

      // Перехватываем запрос на отправку формы
      await page.route('**/submit-form', async (route) => {
        // Здесь можно проверить данные, которые отправляются на сервер
        const request = route.request();
        const postData = request.postDataJSON();
        expect(postData.username).toBe('TestUser');
        expect(postData.email).toBe('test@example.com');

        // Отвечаем на запрос с успешным статусом
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Form submitted successfully!' }),
        });
      });

      // Нажимаем кнопку отправки
      await page.click('button[type="submit"]');

      // Ожидаем, что после отправки появится сообщение об успехе
      await expect(page.locator('.success-message')).toHaveText(
        'Форма успешно отправлена!',
      );
    });
  });

  // - Если у элемента есть несколько состояний (например, переключатель),
  //   проверить изменение состояния после клика.
  test('Переключение состояния переключателя', async ({ page }) => {
    await page.goto('/toggle');

    await test.step('Проверка переключения состояния переключателя', async () => {
      const toggle = page.locator('.toggle-switch input[type="checkbox"]'); // Находим checkbox внутри .toggle-switch

      // Допустим, переключатель по умолчанию неактивен
      await expect(toggle).not.toBeChecked();

      // Кликаем по переключателю
      await toggle.click();

      // Ожидаем, что переключатель становится активным
      await expect(toggle).toBeChecked();
    });
  });

  // 2. Ввод данных в формы:
  // - Тестирование заполнения полей ввода (ввод текста, выбор из выпадающего списка)
  //   и проверка, что после отправки формы данные обрабатываются правильно.
  test('Заполнение формы корректными данными', async ({ page }) => {
    await page.goto('/register');

    await test.step('Заполнение формы и проверка отправки', async () => {
      // Заполняем форму
      await page.fill('input[name="username"]', 'NewUser');
      await page.fill('input[name="email"]', 'newuser@example.com');
      await page.selectOption('select[name="country"]', 'USA');

      // Перехватываем запрос на отправку формы
      await page.route('**/register', async (route) => {
        // Здесь можно проверить данные, которые отправляются на сервер
        const request = route.request();
        const postData = request.postDataJSON();
        expect(postData.username).toBe('NewUser');
        expect(postData.email).toBe('newuser@example.com');
        expect(postData.country).toBe('USA');

        // Отвечаем на запрос с успешным статусом
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ message: 'Регистрация успешна' }),
        });
      });

      // Нажимаем кнопку отправки
      await page.click('button[type="submit"]');

      // Ожидаем сообщение об успешной регистрации
      await expect(page.locator('.notification')).toHaveText(
        'Регистрация успешна',
      );
    });
  });

  // - Валидация: при вводе некорректных данных отображается сообщение об ошибке,
  //   а при корректных – данные принимаются.
  test('Валидация формы: ввод некорректных данных', async ({ page }) => {
    await page.goto('/register');

    await test.step('Ввод некорректного email и проверка ошибки', async () => {
      // Ввод некорректного email
      await page.fill('input[name="email"]', 'invalid-email');

      // Нажимаем кнопку отправки
      await page.click('button[type="submit"]');

      // Ожидаем, что появится сообщение об ошибке
      await expect(page.locator('.error-message')).toHaveText(
        'Введите корректный email',
      );

      // **Дополнительно:** Проверяем, что форма не отправилась
      await expect(page.locator('.notification')).not.toBeVisible(); // Если есть элемент с сообщением об успехе, проверяем, что он не виден
    });
  });

  // 3. Динамические изменения интерфейса:
  // - Проверка, что при взаимодействии с элементами (например, клике по ссылке или кнопке)
  //   динамически обновляется содержимое страницы (например, появление нового списка, подгрузка данных).
  test('Динамическое обновление содержимого страницы', async ({ page }) => {
    await page.goto('http://localhost:3000/products');
    // Клик по кнопке "Загрузить больше"
    await page.click('button.load-more');
    // Ожидаем, что последний элемент списка становится видимым
    await expect(page.locator('.product-item').last()).toBeVisible();
  });

  // - Проверка, что элементы, скрытые по умолчанию, становятся видимыми после нужного действия
  //   (например, раскрытие секции, открытие модального окна).
  test('Раскрытие скрытой секции', async ({ page }) => {
    await page.goto('http://localhost:3000/faq');
    // Секция с ответами скрыта по умолчанию
    await expect(page.locator('.faq-answer')).toBeHidden();
    // Клик по вопросу для раскрытия ответа
    await page.click('.faq-question');
    // Ожидаем, что ответ стал видимым
    await expect(page.locator('.faq-answer')).toBeVisible();
  });

  // 4. Навигация и маршрутизация:
  // - При клике на навигационные элементы проверять, что URL меняется и загружается нужная страница.
  test('Переход по навигационной ссылке', async ({ page }) => {
    await page.goto('/');

    await test.step('Клик по ссылке "О нас" и проверка перехода', async () => {
      const navLink = page.locator('a.nav-link[data-target="about"]');

      // Кликаем по ссылке "О нас"
      await navLink.click();

      // Ожидаем, что URL изменился
      await expect(page).toHaveURL('/about'); // Используем относительный URL

      // Ожидаем, что на странице присутствует нужный заголовок
      await expect(page.locator('h1')).toHaveText('О нас');

      // Дополнительно: Проверяем, что другие элементы страницы "О нас" отображаются
      await expect(page.locator('.about-us-section')).toBeVisible();
    });
  });

  // - Проверять, что динамические маршруты работают корректно
  //   (например, после клика на элемент списка открывается страница с деталями).
  test('Динамический маршрут: открытие страницы с деталями товара', async ({
    page,
  }) => {
    await page.goto('/products');

    await test.step('Клик по ссылке товара и проверка деталей', async () => {
      const productLink = page.locator(
        '.product-item:first-child a.details-link',
      );

      // Кликаем по ссылке деталей товара у первого элемента
      await productLink.click();

      // Ожидаем, что URL содержит идентификатор товара, например /products/123
      //  Вместо этого лучше дождаться конкретного URL, если это возможно
      await page.waitForURL(/\/products\/\d+/); // Ожидаем загрузки страницы

      const productDetailsLocator = page.locator('.product-details');
      // Проверяем, что на странице присутствует информация о товаре
      await expect(productDetailsLocator).toBeVisible();

      // **Дополнительно:** Проверяем, что отображается название товара
      await expect(productDetailsLocator.locator('.product-name')).toHaveText(
        'Название товара',
      ); // Заменить на актуальное название

      // **Дополнительно:** Проверяем, что URL соответствует ожидаемому (если знаем ID)
      // await expect(page).toHaveURL('/products/123'); // Раскомментировать, если знаем ID товара
    });
  });

  // 5. Проверка drag & drop:
  // - Если есть элементы, которые можно перетаскивать,
  //   проверить, что после перетаскивания элемент оказывается в нужном месте или обновляется порядок элементов.
  test('Перетаскивание элемента (drag & drop)', async ({ page }) => {
    await page.goto('/drag-and-drop');

    await test.step('Перетаскивание элемента в зону сброса и проверка', async () => {
      const draggable = page.locator('.draggable-item');
      const dropZone = page.locator('.drop-zone');

      // Получаем координаты зоны сброса
      const dropZoneBox = await dropZone.boundingBox();
      expect(dropZoneBox).toBeTruthy();

      // Перетаскиваем элемент в центр зоны сброса
      if (dropZoneBox) {
        await draggable.dragTo(dropZone, {
          targetPosition: {
            x: dropZoneBox.width / 2,
            y: dropZoneBox.height / 2,
          },
        });
      }

      // Проверяем, что элемент теперь отображается внутри dropZone
      await expect(dropZone.locator('.draggable-item')).toBeVisible();

      // Дополнительно:  Проверяем, что координаты элемента изменились
      // (Этот шаг требует более сложной реализации и зависит от конкретной реализации drag & drop)
    });
  });
});
