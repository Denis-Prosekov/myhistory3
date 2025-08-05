import { test, expect, devices } from '@playwright/test';

/**
 * 1️⃣ Тесты на поведение UI
 * Проверяют визуальные изменения интерфейса при взаимодействии пользователя с элементами.
 */

// 1. Анимации и состояния элементов
// Hover на ссылки и кнопки – меняется ли цвет, тень, градиент, бордер
test('Анимация псевдоэлемента ::before при наведении на кнопку', async ({
  page,
}) => {
  await page.goto('http://localhost:3000/');
  const btn = await page.$('button.consultation');
  if (btn) {
    const beforeTop = await page.evaluate((button) => {
      return window
        .getComputedStyle(button, '::before')
        .getPropertyValue('top');
    }, btn);
    console.log('До hover:', beforeTop);
    await page.hover('button.consultation');
    await page.waitForTimeout(200);
    const beforeTopAfter = await page.evaluate((button) => {
      return window
        .getComputedStyle(button, '::before')
        .getPropertyValue('top');
    }, btn);
    console.log('После hover:', beforeTopAfter);
    expect(beforeTopAfter.trim()).toBe('0px');
  } else {
    console.error('Кнопка не найдена');
    expect(btn).not.toBeNull(); // Или выбросить исключение
  }
});

// Focus на инпуты и кнопки – не съезжают ли элементы, меняется ли рамка?
test('Фокус на инпуте - проверка рамки', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.focus('input[type="text"]');
  const borderColor = await page.evaluate(() => {
    const activeElement = document.activeElement as HTMLElement | null;
    if (!activeElement) throw new Error('Нет активного элемента');
    return window
      .getComputedStyle(activeElement)
      .getPropertyValue('border-color');
  });
  expect(borderColor).toBe('rgb(0, 123, 255)'); // Пример: цвет рамки при фокусе
});

// Active (нажатие) – у кнопок и ссылок (есть ли эффект «вдавливания»?)
test('Эффект нажатия кнопки (active)', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.click('button.submit', { delay: 100 });
  const boxShadow = await page.evaluate(() => {
    const btn = document.querySelector('button.submit');
    if (!btn) throw new Error('Кнопка не найдена');
    return window.getComputedStyle(btn).getPropertyValue('box-shadow');
  });
  expect(boxShadow).toBe('none'); // Пример: при нажатии тень исчезает
});

// Disabled (неактивные элементы) – соответствуют ли стили иконок и текста?
test('Стили неактивной кнопки', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  const opacity = await page.evaluate(() => {
    const btn = document.querySelector('button.disabled');
    if (!btn) throw new Error('Кнопка не найдена');
    return window.getComputedStyle(btn).getPropertyValue('opacity');
  });
  expect(opacity).toBe('0.5'); // Пример: у disabled кнопки прозрачность 0.5
});

// 2. Псевдоэлементы ::before и ::after
// Анимации появления псевдоэлементов (подсветки, полоски, фоны)
test('Появление ::after при фокусе', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await page.focus('button.special');
  const content = await page.evaluate(() => {
    const btn = document.querySelector('button.special');
    if (!btn) throw new Error('Кнопка не найдена');
    return window.getComputedStyle(btn, '::after').getPropertyValue('content');
  });
  expect(content).not.toBe('none');
});

// Корректное расположение и размер после изменений
test('Корректное расположение и размер кнопки после анимации', async ({
  page,
}) => {
  await page.goto('/');

  await test.step('Проверка расположения и размера кнопки после анимации', async () => {
    // 1. Убеждаемся, что кнопка существует
    const buttonLocator = page.locator('button.resizable-button');
    await expect(buttonLocator).toBeVisible();

    // 2. Кликаем на кнопку
    await buttonLocator.click();

    // 3. Ожидаем завершения анимации (лучше использовать более конкретное условие)
    await page.waitForFunction(async () => {
      const buttonHandle = await page
        .locator('button.resizable-button')
        .elementHandle();
      if (!buttonHandle) return false;
      const offsetWidth = await buttonHandle.evaluate((element) => {
        return (element as HTMLElement).offsetWidth; // Явное приведение типов внутри evaluate
      });
      return offsetWidth > 150;
    });

    // 4. Получаем bounding box кнопки
    const box = await buttonLocator.boundingBox();

    // 5. Проверяем размеры и положение
    expect(box).not.toBeNull();
    if (box) {
      expect(box.width).toBeGreaterThan(100);
      expect(box.x).toBeLessThan(200);
    }
  });
});

// 3. Плавные переходы и анимации
// Правильно ли работают CSS-анимации (например, выпадающие списки)?

// Проверить задержку анимации (не обрывается ли раньше времени)
test('Проверка задержки анимации', async ({ page }) => {
  await page.goto('/');

  await test.step('Проверка задержки и завершения анимации при наведении на элемент', async () => {
    const animatedElementLocator = page.locator('.animated-element');
    await expect(animatedElementLocator).toBeVisible();

    // Наводим курсор на элемент
    await animatedElementLocator.hover();

    // Ожидаем, что opacity станет равным 1
    await animatedElementLocator.waitFor({ state: 'visible', timeout: 1000 }); // Увеличил timeout

    // Проверяем, что opacity действительно равен 1
    await expect(animatedElementLocator).toHaveCSS('opacity', '1');
  });
});

// Скорость изменения opacity (не слишком резкий или медленный переход?)
test('Скорость изменения opacity (не слишком резкий или медленный переход?)', async ({
  page,
}) => {
  await page.goto('/');

  await test.step('Проверка скорости изменения opacity при наведении на элемент', async () => {
    const animatedElementLocator = page.locator('.animated-element');
    await expect(animatedElementLocator).toBeVisible();

    // Наводим курсор на элемент
    await animatedElementLocator.hover();

    // Записываем время начала анимации
    const startTime = Date.now();

    // Ждем, пока opacity достигнет определенного значения (например, 0.5)
    await page.waitForFunction(
      async () => {
        const elementHandle = await animatedElementLocator.elementHandle();
        if (!elementHandle) return false;
        const opacity = await elementHandle.evaluate((el) => {
          return Number(
            window.getComputedStyle(el).getPropertyValue('opacity'),
          );
        });
        return opacity >= 0.5;
      },
      { timeout: 500 },
    ); // Уменьшил timeout, т.к. проверяем промежуточное значение

    // Записываем время окончания анимации
    const endTime = Date.now();

    // Вычисляем время, затраченное на анимацию
    const duration = endTime - startTime;

    // Проверяем, что время находится в пределах допустимого диапазона
    const minDuration = 100; // Минимальное время (в миллисекундах)
    const maxDuration = 400; // Максимальное время (в миллисекундах)
    expect(duration).toBeGreaterThanOrEqual(minDuration);
    expect(duration).toBeLessThanOrEqual(maxDuration);
  });
});
// 4. Интерфейсные компоненты
// Модальные окна – плавность открытия/закрытия, затемнение фона
test('Открытие и закрытие модального окна', async ({ page }) => {
  await page.goto('/');

  await test.step('Проверка открытия и закрытия модального окна', async () => {
    const openModalButton = page.locator('button.open-modal');
    const modalLocator = page.locator('.modal');
    const closeModalButton = page.locator('.modal .close');
    const modalBackdropLocator = page.locator('.modal-backdrop'); // Селектор для затемнения

    // Открываем модальное окно
    await openModalButton.click();

    // Ждем, пока модальное окно станет видимым
    await expect(modalLocator).toBeVisible();
    await expect(modalBackdropLocator).toBeVisible(); // Проверяем затемнение

    // Закрываем модальное окно
    await closeModalButton.click();

    // Ждем, пока модальное окно станет скрытым
    await expect(modalLocator).toBeHidden();
    await expect(modalBackdropLocator).toBeHidden(); // Проверяем, что затемнение исчезло
  });
});

// Дропдауны – корректное открытие, перекрытие других элементов
test('Дропдаун открывается корректно и перекрывает другие элементы', async ({
  page,
}) => {
  await page.goto('/');

  await test.step('Проверка открытия и перекрытия дропдауна', async () => {
    const dropdownToggle = page.locator('.dropdown-toggle');
    const dropdownMenu = page.locator('.dropdown-menu');
    const otherElement = page.locator('.other-element');

    // Открываем дропдаун
    await dropdownToggle.click();

    // Ждем, пока дропдаун станет видимым
    await expect(dropdownMenu).toBeVisible();

    // Проверяем, что дропдаун перекрывает другой элемент (визуально)
    // Это сложнее сделать автоматически, но можно, например, проверить, что дропдаун находится выше другого элемента на странице.
    const dropdownBox = await dropdownMenu.boundingBox();
    const otherBox = await otherElement.boundingBox();

    expect(dropdownBox).not.toBeNull();
    expect(otherBox).not.toBeNull();

    if (dropdownBox && otherBox) {
      expect(dropdownBox.y).toBeLessThan(otherBox.y + otherBox.height / 2); // Дропдаун должен быть выше середины другого элемента
    }
  });
});

// Табы – переключение без скачков, правильные классы
test('Табы переключаются без скачков, активный таб имеет правильный класс', async ({
  page,
}) => {
  await page.goto('/');

  await test.step('Проверка переключения табов и активности', async () => {
    const tab2Locator = page.locator('.tab:nth-child(2)');
    const tabContent2Locator = page.locator('.tab-content:nth-child(2)');

    // Кликаем на второй таб
    await tab2Locator.click();

    // Проверяем, что контент второго таба виден
    await expect(tabContent2Locator).toBeVisible();

    // Проверяем, что второй таб имеет класс "active"
    await expect(tab2Locator).toHaveClass(/active/);

    // **Дополнительно:** Проверяем содержимое таба
    await expect(tabContent2Locator).toContainText('Содержимое второго таба'); // Заменить на реальный текст
  });
});

// Аккордеоны – плавность раскрытия
test('Аккордеон раскрывается плавно', async ({ page }) => {
  await page.goto('/');

  await test.step('Проверка раскрытия аккордеона', async () => {
    const accordionHeader = page.locator('.accordion-header');
    const accordionContent = page.locator('.accordion-content');

    // Кликаем на заголовок аккордеона
    await accordionHeader.click();

    // Ждем, пока аккордеон раскроется (например, пока высота контента не станет больше 0)
    await page.waitForFunction(async () => {
      const contentHandle = await accordionContent.elementHandle();
      if (!contentHandle) return false;
      const height = await contentHandle.evaluate((el) => {
        return (el as HTMLElement).offsetHeight;
      });
      return height > 0;
    });

    // Проверяем, что контент аккордеона виден
    await expect(accordionContent).toBeVisible();
  });
});

// 5. Адаптивность и размеры

// Как ведёт себя интерфейс при изменении ширины окна?
test('Изменение ширины экрана', async ({ page }) => {
  await test.step('Проверка адаптивности при изменении ширины экрана', async () => {
    // Устанавливаем размер экрана для мобильного устройства
    await page.setViewportSize({
      width: devices['iPhone 12'].viewport.width,
      height: devices['iPhone 12'].viewport.height,
    });

    // Проверяем, что отображается мобильное меню
    await expect(page.locator('.mobile-menu')).toBeVisible();

    // **Дополнительно:** Проверяем, что скрыты элементы десктопной версии
    await expect(page.locator('.desktop-menu')).toBeHidden();

    // **Дополнительно:** Проверяем, что другие элементы адаптировались под мобильный размер
    // (например, изменился размер шрифта, изменилось расположение элементов, и т.д.)
  });
});

// При увеличении масштаба в браузере (не расползаются ли элементы?)
test('При увеличении масштаба элементы не расползаются', async ({ page }) => {
  await test.step('Проверка масштабирования элементов', async () => {
    // Устанавливаем большое разрешение экрана
    await page.setViewportSize({ width: 1920, height: 1080 });

    // Получаем размер видимой области экрана
    const viewportSize = page.viewportSize();
    expect(viewportSize).not.toBeNull();

    // Проверяем, что основной контейнер находится в пределах видимой области экрана
    const box = await page.locator('.main-container').boundingBox();
    expect(box).not.toBeNull();

    if (box && viewportSize) {
      expect(box.x).toBeGreaterThanOrEqual(0); // Левый край контейнера не выходит за левый край экрана
      expect(box.y).toBeGreaterThanOrEqual(0); // Верхний край контейнера не выходит за верхний край экрана
      expect(box.x + box.width).toBeLessThanOrEqual(viewportSize.width); // Правый край контейнера не выходит за правый край экрана
      expect(box.y + box.height).toBeLessThanOrEqual(viewportSize.height); // Нижний край контейнера не выходит за нижний край экрана
    }
  });
});

// Работает ли hover на мобильных устройствах (если есть стили)?
test.describe('Mobile Hover Tests', () => {
  test.use({ ...devices['iPhone 12'] });

  test('Проверка hover-эффекта на мобильном устройстве', async ({ page }) => {
    await test.step('Проверка hover-эффекта на мобильном устройстве', async () => {
      await page.goto('/');

      const consultationButton = page.locator('button.consultation');

      // На мобильных устройствах hover может работать иначе, если реализован специальный эффект
      await consultationButton.hover();

      // Проверяем, что какой-то визуальный эффект произошел при "hover"
      // Например, изменился цвет текста, изменился фон, появилась тень, и т.д.
      await expect(consultationButton).not.toHaveCSS(
        'background-color',
        'rgba(0, 0, 0, 0)',
      ); // Пример: background не прозрачный
      // Или другой пример:
      // await expect(consultationButton).toHaveCSS('transform', 'scale(1.1)'); // Кнопка немного увеличилась
    });
  });
});
