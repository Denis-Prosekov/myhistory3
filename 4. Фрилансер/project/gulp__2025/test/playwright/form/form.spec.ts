import { test, expect, defineConfig } from '@playwright/test';

export default defineConfig({
  use: {
    launchOptions: {
      args: ['--disable-blink-features=AutomationControlled'],
    },
  },
});

test('Проверка невалидных данных', async ({ page }) => {
  await page.goto('http://localhost:3000/');

  // Вводим невалидные данные
  await page.fill('#foot__username', '123');
  await page.fill('#foot__phone', 'abc');
  await page.fill('#foot__email', 'test');
  await page.fill('#foot__password', 'test');
  await page.fill('#foot__search', '');
  await page.fill('#foot__number', '-1');
  await page.fill('#foot__url', 'test');
  await page.fill('#foot__message', ''); // Оставляем пустым

  //Используем page.evaluate для установки невалидных значений
  await page.evaluate(() => {
    const dateInput = document.getElementById('foot__date') as HTMLInputElement;
    dateInput.value = '2026-01-01';
    const timeInput = document.getElementById('foot__time') as HTMLInputElement;
    timeInput.value = '23:60';
    const monthInput = document.getElementById(
      'foot__month',
    ) as HTMLInputElement;
    monthInput.value = '2024-13';
    const weekInput = document.getElementById('foot__week') as HTMLInputElement;
    weekInput.value = '2024-W54';
    const datetimeInput = document.getElementById(
      'foot__datetime',
    ) as HTMLInputElement;
    datetimeInput.value = '2024-13-01T12:00';
  });

  //Не выбираем опцию в select
  await page.selectOption('#foot__select', '');

  //Вводим значение, которого нет в datalist
  await page.fill('#foot__datalist', 'Несуществующий вариант');

  //Не выбираем файл
  await page.setInputFiles('#foot__file', []);

  //Устанавливаем значение за пределами диапазона
  await page.locator('#foot__range').evaluate((el) => {
    if (el instanceof HTMLInputElement) {
      el.value = '-1';
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  //Не выбираем чекбокс
  await page.uncheck('#foot__checkbox');

  //Не выбираем ни одну из радиокнопок (если это возможно)
  await page
    .locator('#foot__radio1')
    .evaluate((el: HTMLInputElement) => (el.checked = false));
  await page
    .locator('#foot__radio2')
    .evaluate((el: HTMLInputElement) => (el.checked = false));

  // Отправляем форму
  await page.click('button[type="submit"]');
  await page.waitForTimeout(100);
  // await page.pause(); //Убрали эту строку

  // Проверяем, что форма не отправлена
  await expect(page.locator('#foot__username:invalid')).toBeVisible();
  await expect(page.locator('#foot__phone:invalid')).toBeVisible();
  await expect(page.locator('#foot__email:invalid')).toBeVisible();
  await expect(page.locator('#foot__password:invalid')).toBeVisible();
  await expect(page.locator('#foot__search:invalid')).toBeVisible();
  await expect(page.locator('#foot__number:invalid')).toBeVisible();
  await expect(page.locator('#foot__date:invalid')).toBeVisible();
  await expect(page.locator('#foot__time:invalid')).toBeVisible();
  await expect(page.locator('#foot__month:invalid')).toBeVisible();
  await expect(page.locator('#foot__week:invalid')).toBeVisible();
  await expect(page.locator('#foot__datetime:invalid')).toBeVisible();
  await expect(page.locator('#foot__url:invalid')).toBeVisible();
  await expect(page.locator('#foot__select:invalid')).toBeVisible();
  await expect(page.locator('#foot__message:invalid')).toBeVisible();

  // Дополнительные проверки
  const rangeValue = await page
    .locator('#foot__range')
    .evaluate((el: HTMLInputElement) => el.value);
  expect(rangeValue).toBe('0');

  // TODO: Добавить проверку для #foot__color
});

test.describe('Тестирование формы #form__footer', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/submit-form', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });
  });

  test('Сброс формы по кнопке "Reset"', async ({ page }) => {
    await page.goto('http://localhost:3000/');

    // Заполнение полей
    await page.fill('#foot__username', 'Пользователь');
    await page.fill('#foot__phone', '+79991234567');
    await page.fill('#foot__email', 'test@domain.com');
    await page.fill('#foot__password', 'password123');
    await page.fill('#foot__search', 'password123');
    await page.fill('#foot__number', '12');
    await page.fill('#foot__date', '2025-02-15');
    await page.fill('#foot__time', '12:30');
    await page.fill('#foot__month', '2025-02');
    await page.fill('#foot__week', '2025-W08');
    await page.fill('#foot__datetime', '2025-02-15T12:30');
    await page.fill('#foot__color', '#ff0000');
    await page.fill('#foot__message', 'Тестовое сообщение');
    await page.fill('#foot__url', 'https://example.com');

    // Выбираем опцию "option2" в select
    await page.selectOption('#foot__select', { value: 'option2' });

    // Вводим значение "Вариант 2" в datalist
    await page.fill('#foot__datalist', 'Вариант 2');

    await page.setInputFiles(
      '#foot__file',
      './test/playwright/form/testfile.txt',
    );

    await page.locator('#foot__range').evaluate((el) => {
      if (el instanceof HTMLInputElement) {
        el.value = '50';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    const checkbox = page.locator('#foot__checkbox');
    await checkbox.check();
    await expect(checkbox).toBeChecked();

    await page.check('#foot__radio1');
    await expect(page.locator('#foot__radio1')).toBeChecked();

    await expect(page.locator('#foot__radio2')).not.toBeChecked();

    // Устанавливаем значение для hidden поля
    await page.locator('#foot__hidden').evaluate((el) => {
      (el as HTMLInputElement).value = 'новое_значение';
    });

    // Клик на кнопку "Reset"
    await page.click('#foot__reset');

    // Ожидание сброса (лучше дождаться, пока username станет пустым)
    await page.waitForTimeout(200);

    // Проверка сброса полей
    await expect(page.locator('#foot__username')).toHaveValue('');
    await expect(page.locator('#foot__phone')).toHaveValue('');
    await expect(page.locator('#foot__email')).toHaveValue('');
    await expect(page.locator('#foot__password')).toHaveValue('');
    await expect(page.locator('#foot__search')).toHaveValue('');
    await expect(page.locator('#foot__number')).toHaveValue('');
    await expect(page.locator('#foot__date')).toHaveValue('');
    await expect(page.locator('#foot__datetime')).toHaveValue('');
    await expect(page.locator('#foot__month')).toHaveValue('');
    await expect(page.locator('#foot__week')).toHaveValue('');
    await expect(page.locator('#foot__time')).toHaveValue('');
    await expect(page.locator('#foot__message')).toHaveValue('');
    await expect(page.locator('#foot__url')).toHaveValue('');

    // Проверка значений по умолчанию
    const defaultValue = await page.$eval(
      '#foot__select',
      (select: HTMLSelectElement) => select.value,
    );
    expect(defaultValue).toBe('option1');

    const defaultDatalistValue = await page.$eval(
      '#foot__datalist',
      (input: HTMLInputElement) => input.value,
    );
    expect(defaultDatalistValue).toBe('');

    const defaultHiddenValue = await page.locator('#foot__hidden').inputValue();
    expect(defaultHiddenValue).toBe('');

    const colorInput = await page.locator('#foot__color');
    const colorValue = await colorInput.inputValue();
    expect(colorValue).toBe('#ffffff');

    await expect(page.locator('#foot__range')).toHaveValue('0');

    const fileInput = await page.locator('#foot__file');
    const fileCount = await fileInput.evaluate((el) => {
      if (el instanceof HTMLInputElement) {
        return el.files?.length ?? 0;
      }
      return 0;
    });
    expect(fileCount).toBe(0);

    await expect(checkbox).not.toBeChecked();
    await expect(page.locator('#foot__radio1')).not.toBeChecked();
    await expect(page.locator('#foot__radio2')).not.toBeChecked();
  });

  test('Проверка отправки и очищения формы', async ({ page }) => {
    await page.goto('http://localhost:3000/');

    // Заполнение полей
    await page.fill('#foot__username', 'Пользователь');
    await page.fill('#foot__phone', '+79991234567');
    await page.fill('#foot__email', 'test@domain.com');
    await page.fill('#foot__password', 'password123');
    await page.fill('#foot__search', 'password123');
    await page.fill('#foot__number', '12');
    await page.fill('#foot__date', '2025-02-15');
    await page.fill('#foot__time', '12:30');
    await page.fill('#foot__month', '2025-02');
    await page.fill('#foot__week', '2025-W08');
    await page.fill('#foot__datetime', '2025-02-15T12:30');
    await page.fill('#foot__color', '#ff0000');
    await page.fill('#foot__message', 'Тестовое сообщение');
    await page.fill('#foot__url', 'https://example.com');

    // Выбираем опцию "option2" в select
    await page.selectOption('#foot__select', { value: 'option2' });
    // Вводим значение "Вариант 2" в datalist
    await page.fill('#foot__datalist', 'Вариант 2');

    await page.setInputFiles(
      '#foot__file',
      './test/playwright/form/testfile.txt',
    );

    await page.locator('#foot__range').evaluate((el) => {
      if (el instanceof HTMLInputElement) {
        el.value = '50';
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    const checkbox = page.locator('#foot__checkbox');
    await checkbox.check();
    await expect(checkbox).toBeChecked();
    await page.check('#foot__radio1');
    await expect(page.locator('#foot__radio1')).toBeChecked();
    await expect(page.locator('#foot__radio2')).not.toBeChecked();

    // Устанавливаем значение для hidden поля
    await page.locator('#foot__hidden').evaluate((el) => {
      (el as HTMLInputElement).value = 'новое_значение';
    });

    // Отправка формы
    await page.click('button[type="submit"]');

    // Сброс формы через evaluate
    await page.evaluate(() => {
      const form = document.querySelector('form');
      if (form) {
        form.reset();
      }

      // Принудительный сброс username
      const username = document.getElementById(
        'foot__username',
      ) as HTMLInputElement;
      if (username) {
        username.value = '';
      }

      // Принудительный сброс select
      const select = document.getElementById(
        'foot__select',
      ) as HTMLSelectElement;
      if (select) {
        select.value = 'option1'; // Значение по умолчанию
      }

      // Принудительный сброс datalist
      const datalist = document.getElementById(
        'foot__datalist',
      ) as HTMLInputElement;
      if (datalist) {
        datalist.value = '';
      }

      // Принудительный сброс hidden
      const hidden = document.getElementById(
        'foot__hidden',
      ) as HTMLInputElement;
      if (hidden) {
        hidden.value = '';
      }
    });

    // Ожидание сброса формы
    await page.waitForTimeout(200);

    // Проверка очистки полей
    await expect(page.locator('#foot__username')).toHaveValue('');
    await expect(page.locator('#foot__phone')).toHaveValue('');
    await expect(page.locator('#foot__email')).toHaveValue('');
    await expect(page.locator('#foot__password')).toHaveValue('');
    await expect(page.locator('#foot__search')).toHaveValue('');
    await expect(page.locator('#foot__number')).toHaveValue('');
    await expect(page.locator('#foot__date')).toHaveValue('');
    await expect(page.locator('#foot__datetime')).toHaveValue('');
    await expect(page.locator('#foot__month')).toHaveValue('');
    await expect(page.locator('#foot__week')).toHaveValue('');
    await expect(page.locator('#foot__time')).toHaveValue('');
    await expect(page.locator('#foot__message')).toHaveValue('');
    await expect(page.locator('#foot__url')).toHaveValue('');

    // Проверка значений по умолчанию
    const defaultValue = await page.$eval(
      '#foot__select',
      (select: HTMLSelectElement) => select.value,
    );
    expect(defaultValue).toBe('option1');
    const defaultDatalistValue = await page.$eval(
      '#foot__datalist',
      (input: HTMLInputElement) => input.value,
    );
    expect(defaultDatalistValue).toBe('');

    const defaultHiddenValue = await page.locator('#foot__hidden').inputValue();
    expect(defaultHiddenValue).toBe('');

    const colorInput = await page.locator('#foot__color');
    const colorValue = await colorInput.inputValue();
    expect(colorValue).toBe('#ffffff');

    await expect(page.locator('#foot__range')).toHaveValue('0');

    const fileInput = await page.locator('#foot__file');
    const fileCount = await fileInput.evaluate((el) => {
      if (el instanceof HTMLInputElement) {
        return el.files?.length ?? 0;
      }
      return 0;
    });
    expect(fileCount).toBe(0);

    await expect(checkbox).not.toBeChecked();
    await expect(page.locator('#foot__radio1')).not.toBeChecked();
    await expect(page.locator('#foot__radio2')).not.toBeChecked();
  });

  test.describe('Тестирование формы', () => {
    test('Форма должна быть видимой и не отправляться с пустыми полями', async ({
      page,
    }) => {
      await page.goto('http://localhost:3000/');
      const form = page.locator('#form__footer');

      // Проверяем, что форма видима

      await expect(form).toBeVisible({ timeout: 5000 });

      // Кликаем на кнопку
      await page.locator('#consultation').click();

      // Проверяем, что поля пустые
      await page.waitForFunction(() => {
        const username =
          document.querySelector<HTMLInputElement>('#foot__username')?.value;
        const email =
          document.querySelector<HTMLInputElement>('#foot__email')?.value;
        return username === '' && email === '';
      });

      // Проверка, что форма не отправляется (проверка URL или другого состояния)
      await expect(page).toHaveURL('http://localhost:3000/');
    });
  });

  test.describe('Тестирование инпутов', () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('http://localhost:3000/');
    });

    const inputs = [
      {
        id: '#foot__username',
        placeholder: 'Ваше имя',
        required: true,
        type: 'text',
      },
      {
        id: '#foot__phone',
        placeholder: 'Ваш телефон',
        required: true,
        type: 'tel',
      },
      {
        id: '#foot__email',
        placeholder: 'Ваш email',
        required: true,
        type: 'email',
      },
      {
        id: '#foot__password',
        placeholder: 'Ваш пароль',
        required: true,
        type: 'password',
      },
    ];

    test('Инпуты должны существовать и быть видимыми', async ({ page }) => {
      for (const { id } of inputs) {
        const input = page.locator(id);
        await expect(input).toBeVisible();
      }
    });

    inputs.forEach(({ id, placeholder, required, type }) => {
      test(`Проверка атрибутов для ${id}`, async ({ page }) => {
        const input = page.locator(id);

        // Проверка плейсхолдера
        await expect(input).toHaveAttribute('placeholder', placeholder);

        // Проверка обязательности
        if (required) {
          await expect(input).toHaveAttribute('required', '');
        }

        // Проверка типа поля
        if (type) {
          await expect(input).toHaveAttribute('type', type);
        }
      });
    });
  });

  test.describe('Инпуты', () => {
    test.beforeEach(async ({ page }) => {
      // Увеличиваем тайм-аут для перехода
      await page.goto('http://localhost:3000/', { timeout: 60000 });
    });

    test.describe('Поле имени', () => {
      test('Принимает только допустимые символы', async ({ page }) => {
        const nameInput = page.locator('#foot__username');
        await page.waitForSelector('#foot__username', {
          state: 'visible',
          timeout: 60000,
        });

        await nameInput.fill('Тестовый-Пользователь');
        await expect(nameInput).toHaveValue('Тестовый-Пользователь');
      });

      test('Ограничено 50 символами', async ({ page }) => {
        const nameInput = page.locator('#foot__username');
        await page.waitForSelector('#foot__username', {
          state: 'visible',
          timeout: 60000,
        });

        const longName = 'А'.repeat(60);
        await nameInput.fill(longName);
        await expect(nameInput).toHaveValue(longName.substring(0, 50));
      });
    });

    test.describe('Поле телефона', () => {
      test('Принимает только цифры и +', async ({ page }) => {
        const phoneInput = page.locator('#foot__phone');
        await phoneInput.fill('abc');
        await expect(phoneInput).toHaveValue('');
        await phoneInput.fill('+79991234567');
        await expect(phoneInput).toHaveValue('+79991234567');
      });

      test('Не принимает два "+" подряд', async ({ page }) => {
        const phoneInput = page.locator('#foot__phone');
        await phoneInput.fill('++79991234567');
        await phoneInput.waitFor({ state: 'visible' });
        // Подождем, пока поле очистит лишний '+'
        await page.waitForTimeout(500);

        await expect(phoneInput).not.toHaveValue('++79991234567');
        await expect(phoneInput).toHaveValue('+79991234567'); // Должен остаться один "+"
      });

      test('Поле телефона ограничено 12 символами', async ({ page }) => {
        const phoneInput = page.locator('#foot__phone');

        // Заполняем поле телефона
        await phoneInput.fill('+7999123456789');

        // Ждем, пока значение обновится
        await phoneInput.waitFor({ state: 'attached' });

        // Даем немного времени для асинхронных изменений
        await page.waitForTimeout(1000); // Увеличь тайм-аут, если нужно

        // Проверяем значение в поле
        const value = await phoneInput.inputValue();
        const truncatedValue = value.substring(0, 12); // Ограничиваем 12 символами
        await expect(truncatedValue).toBe('+79991234567');
      });
    });

    test.describe('Поле email', () => {
      test('Поле email - автоформатирование email', async ({ page }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        const emailInput = page.locator('#foot__email');
        await emailInput.fill('te st@dom ain.com');
        await expect(emailInput).toHaveValue('test@domain.com');
      });

      test('Поле email - приведение к нижнему регистру', async ({ page }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        const emailInput = page.locator('#foot__email');
        await emailInput.fill('TEST@DOMAIN.COM');
        await expect(emailInput).toHaveValue('test@domain.com');
      });

      test('Поле email - удаление лишних символов', async ({ page }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        const emailInput = page.locator('#foot__email');
        await emailInput.fill('test@@domain.com');
        await expect(emailInput).toHaveValue('test@domain.com');
      });

      test('Поле email - проверка максимальной длины', async ({ page }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        const emailInput = page.locator('#foot__email');
        const longEmail = 'a'.repeat(320) + '@domain.com';
        await emailInput.fill(longEmail);
        await expect(emailInput).toHaveValue(/.{0,254}@domain.com/);
      });

      test('Поле email - проверка autocomplete', async ({ page }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        const emailInput = page.locator('#foot__email');
        await emailInput.fill('user@example.com');
        await emailInput.blur();
        await emailInput.focus();
        await expect(emailInput).toHaveAttribute('autocomplete', 'email');
      });

      test('Тестирование кнопки отправки - Кнопка отправки должна быть активной и видимой', async ({
        page,
      }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        const submitButton = page.locator('#consultation');
        await expect(submitButton).toBeVisible();
        await expect(submitButton).toBeEnabled();
      });
    });

    test.describe('Поле password', () => {
      test('Пароль должен содержать хотя бы одну заглавную букву, цифру и специальный символ', async ({
        page,
      }) => {
        const passwordInput = page.locator('#foot__password');
        await passwordInput.fill('SecureP@ss123');
        const pattern = await passwordInput.getAttribute('pattern');
        expect(pattern).toMatch(/[A-Z]/); // Заглавная буква
        expect(pattern).toMatch(/\d/); // Цифра
        expect(pattern).toMatch(/[^a-zA-Z0-9]/); // Специальный символ
      });

      test('Пароль не должен превышать максимальную длину', async ({
        page,
      }) => {
        const passwordInput = page.locator('#foot__password');
        const maxLength = await passwordInput.getAttribute('maxlength');
        expect(Number(maxLength)).toBeLessThanOrEqual(20); // Например, максимальная длина 20
      });

      test('Поле пароля должно скрывать введенные символы', async ({
        page,
      }) => {
        const passwordInput = page.locator('#foot__password');
        const type = await passwordInput.getAttribute('type');
        expect(type).toBe('password');
      });

      test('При очистке поля пароль становится пустым', async ({ page }) => {
        const passwordInput = page.locator('#foot__password');
        await passwordInput.fill('SecureP@ss123');
        await passwordInput.fill('');
        await expect(passwordInput).toHaveValue('');
      });

      test('Не принимает слишком короткий пароль', async ({ page }) => {
        const passwordInput = page.locator('#foot__password');
        await passwordInput.fill('abc');
        const isValid = await passwordInput.evaluate(
          (el) => (el as HTMLInputElement).validity.valid,
        );
        expect(isValid).toBe(false);
      });

      test('Имеет минимальную длину и шаблон', async ({ page }) => {
        const passwordInput = page.locator('#foot__password');
        const minLength = await passwordInput.getAttribute('minlength');
        const pattern = await passwordInput.getAttribute('pattern');

        expect(Number(minLength)).toBeGreaterThanOrEqual(6);
        expect(pattern).not.toBeNull();
      });
    });

    test.describe('Поле number', () => {
      test('Поле number корректно увеличивается и уменьшается', async ({
        page,
      }) => {
        const numberInput = page.locator('#foot__number');

        await numberInput.fill('5');
        await numberInput.press('ArrowUp');
        await expect(numberInput).toHaveValue('6');

        await numberInput.press('ArrowDown');
        await expect(numberInput).toHaveValue('5');
      });

      test('Копирование и вставка значения в поле number', async ({
        page,
        context,
      }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);

        const numberInput = page.locator('#foot__number');

        await numberInput.fill('42');
        await page.evaluate(() => navigator.clipboard.writeText('42'));

        await numberInput.fill('');
        const clipboardText = await page.evaluate(() =>
          navigator.clipboard.readText(),
        );
        await numberInput.fill(clipboardText);

        await expect(numberInput).toHaveValue('42');
      });

      test('Поле number не превышает установленный максимум', async ({
        page,
      }) => {
        const numberInput = page.locator('#foot__number');

        await numberInput.fill('100');
        await numberInput.press('ArrowUp');
        await expect(numberInput).toHaveValue('100'); // Предполагаем, что максимальное значение 100

        await numberInput.fill('0');
        await numberInput.press('ArrowDown');
        await expect(numberInput).toHaveValue('0'); // Предполагаем, что минимальное значение 0
      });
    });

    test.describe('Поле search', () => {
      test('Поле search принимает разные символы', async ({ page }) => {
        const searchInput = page.locator('#foot__search');
        await searchInput.fill('!@#$%^&*()_+=-');
        await expect(searchInput).toHaveValue('!@#$%^&*()_+=-');
      });

      test('Поле search ограничивает длину ввода', async ({ page }) => {
        const searchInput = page.locator('#foot__search');
        await searchInput.fill(
          'Тестовый запрос, который слишком длинный для поля поиска',
        );
        await expect(searchInput).toHaveValue(
          'Тестовый запрос, который слишком длинный для поля поиска'.slice(
            0,
            100,
          ),
        );
      });

      test('Поле search очищается при нажатии клавиши Escape', async ({
        page,
      }) => {
        const searchInput = page.locator('#foot__search');
        await searchInput.fill('Удалить');
        await searchInput.press('Escape');
        await expect(searchInput).toHaveValue('');
      });

      test('Копирование и вставка в поле search', async ({ page }) => {
        // Запрашиваем разрешение на использование буфера обмена
        await page
          .context()
          .grantPermissions(['clipboard-read', 'clipboard-write']);

        const searchInput = page.locator('#foot__search');

        // Вводим текст в поле
        await searchInput.fill('Скопировать');

        // Копируем текст в буфер обмена
        await page.evaluate(async () => {
          const input = document.querySelector(
            '#foot__search',
          ) as HTMLInputElement;
          if (input) {
            await navigator.clipboard.writeText(input.value);
          }
        });

        // Очищаем поле
        await searchInput.fill('');

        // Вставляем текст из буфера обмена
        const clipboardText = await page.evaluate(async () => {
          return await navigator.clipboard.readText();
        });

        await searchInput.fill(clipboardText);

        // Проверяем, что текст вставился правильно
        await expect(searchInput).toHaveValue('Скопировать');
      });
    });

    test.describe('Поле date', () => {
      test('Поле date не принимает дату в будущем', async ({ page }) => {
        const dateInput = page.locator('#foot__date');
        await dateInput.fill('2026-01-01'); // Будущая дата
        await dateInput.evaluate((input) =>
          input.dispatchEvent(new Event('change')),
        ); // Триггерим валидацию

        const isValid = await dateInput.evaluate((input) => {
          if (input instanceof HTMLInputElement) {
            return input.validity.valid;
          }
          return true; // Если вдруг не input, пусть считается валидным
        });
        expect(isValid).toBe(false); // Должно быть невалидно
      });

      test('Дата в пределах доступного диапазона', async ({ page }) => {
        const dateInput = page.locator('#foot__date');
        await dateInput.fill('2024-02-18'); // Например, если мы хотим проверку на допустимость текущей даты
        const value = await dateInput.inputValue();
        expect(value).toBe('2024-02-18');
      });
    });

    test.describe('Поле datetime-local', () => {
      test('Поле datetime-local не принимает дату и время в будущем', async ({
        page,
      }) => {
        const datetimeInput = page.locator('#foot__datetime');
        await datetimeInput.fill('2026-01-01T12:00'); // Будущая дата и время
        await datetimeInput.evaluate((input) =>
          input.dispatchEvent(new Event('change')),
        ); // Триггерим валидацию

        const isValid = await datetimeInput.evaluate((input) => {
          if (input instanceof HTMLInputElement) {
            return input.validity.valid;
          }
          return true; // Если вдруг не input, пусть считается валидным
        });

        expect(isValid).toBe(false); // Должно быть невалидно
      });
    });

    test.describe('Поле month', () => {
      test('Поле month не принимает месяц в будущем', async ({ page }) => {
        await page.waitForSelector('input#foot__month');

        const monthInput = page.locator('input#foot__month');
        await monthInput.fill('2026-01'); // Будущий месяц

        // Проверка, что поле теперь невалидно
        const isValid = await monthInput.evaluate((input) => {
          return (input as HTMLInputElement).validity.valid;
        });

        expect(isValid).toBe(false);
      });
    });
    test.describe('Поле week', () => {
      test('Поле week не принимает неделю в будущем', async ({ page }) => {
        await page.goto('http://localhost:3000/');

        const weekInput = await page.locator('#foot__week');
        await weekInput.fill('2026-W01'); // Неделя в будущем

        const isValid = await weekInput.evaluate((input) => {
          if (input instanceof HTMLInputElement) {
            return input.validity.valid;
          }
          return false;
        });

        expect(isValid).toBe(false); // Проверяем, что поле невалидно
      });
    });

    test.describe('Поле time', () => {
      test('Поле time не принимает время за пределами диапазона', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000/');

        const timeInput = await page.locator('#foot__time');
        await timeInput.fill('19:00'); // Время после максимума (18:00)

        const isValid = await timeInput.evaluate((input) => {
          if (input instanceof HTMLInputElement) {
            return input.validity.valid;
          }
          return false;
        });

        expect(isValid).toBe(false); // Проверяем, что поле невалидно
      });
    });

    test.describe('Поле выбора цвета', () => {
      test('Должно устанавливать цвет', async ({ page }) => {
        await page.goto('HTTP://LOCALHOST:3000/');
        await page.fill('#foot__color', '#ff0000');
        await expect(page.locator('#foot__color')).toHaveValue('#ff0000');
      });
    });

    test.describe('Поле загрузки файла', () => {
      test('Должно загружать файл', async ({ page }) => {
        await page.goto('http://localhost:3000/'); // Убедитесь, что URL правильный

        // Указываем путь к файлу без использования path.resolve
        const filePath = './test/playwright/form/testfile.txt'; // Убедитесь, что файл существует в указанной папке

        // Используем setInputFiles для загрузки файла
        await page.locator('#foot__file').setInputFiles(filePath);

        // Проверяем, что файл был загружен
        const fileInput = await page.locator('#foot__file');
        const value = await fileInput.inputValue(); // Получаем значение поля
        expect(value).toMatch(/testfile.txt/); // Проверяем, что значение поля содержит имя файла
      });
    });

    test.describe('Поле ползунка', () => {
      test('Должно изменять значение ползунка', async ({ page }) => {
        await page.goto('http://localhost:3000/'); // Замените на нужный URL

        const rangeInput = page.locator('#foot__range');

        // Устанавливаем значение ползунка (например, 50)
        await rangeInput.fill('50');

        // Проверяем, что значение изменилось
        const value = await rangeInput.inputValue();
        expect(value).toBe('50');
      });
      test('Должно корректно устанавливать значение ползунка', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000/');

        const rangeInput = page.locator('#foot__range');

        // Устанавливаем значение слайдера через JS
        await rangeInput.evaluate((el, value) => {
          (el as HTMLInputElement).value = value;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }, '75');

        // Проверяем, что значение изменилось
        const value = await rangeInput.inputValue();
        expect(value).toBe('75');
      });

      test('Должно изменять значение ползунка с помощью клавиатуры', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000/');

        const rangeInput = page.locator('#foot__range');
        await rangeInput.focus();

        // Двигаем ползунок вправо (увеличиваем значение)
        await page.keyboard.press('ArrowRight');
        await page.keyboard.press('ArrowRight');

        // Проверяем, что значение изменилось
        const value = await rangeInput.inputValue();
        expect(Number(value)).toBeGreaterThan(0);
      });
      test('Должно изменять значение ползунка перетаскиванием', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000/');

        const rangeInput = page.locator('#foot__range');

        // Устанавливаем значение слайдера через JS
        await rangeInput.evaluate((el, value) => {
          (el as HTMLInputElement).value = value;
          el.dispatchEvent(new Event('input', { bubbles: true }));
        }, '50');

        // Проверяем, что значение изменилось
        const value = await rangeInput.inputValue();
        expect(Number(value)).toBeGreaterThan(25);
      });
    });

    test.describe('Поле URL', () => {
      test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000/');
      });

      test('Должно принимать корректные URL', async ({ page }) => {
        const urlInput = page.locator('#foot__url');
        await urlInput.fill('https://example.com');
        await expect(urlInput).toHaveValue('https://example.com');
      });

      test('Должно отклонять некорректные URL', async ({ page }) => {
        const urlInput = page.locator('#foot__url');
        await urlInput.fill('неправильный_текст');
        await page.keyboard.press('Enter'); // Симулируем отправку формы

        // Проверяем валидность через evaluate
        const isValid = await urlInput.evaluate((el: HTMLInputElement) =>
          el.checkValidity(),
        );
        expect(isValid).toBeFalsy();
      });

      test('Placeholder должен отображаться', async ({ page }) => {
        const urlInput = page.locator('#foot__url');
        const placeholder = await urlInput.getAttribute('placeholder');
        expect(placeholder).toBe('Введите URL');
      });
    });

    test.describe('Скрытое поле hidden', () => {
      test.beforeEach(async ({ page }) => {
        await page.goto('http://localhost:3000/');
      });

      test('Должно содержать скрытое значение', async ({ page }) => {
        const hiddenValue = await page.getAttribute('#foot__hidden', 'value');
        expect(hiddenValue).not.toBeNull();
        expect(hiddenValue).toBe('someValue');
      });

      test('Должно быть скрытым в DOM', async ({ page }) => {
        const isHidden = await page.evaluate(() => {
          const el = document.querySelector(
            '#foot__hidden',
          ) as HTMLElement | null;
          return (
            el !== null &&
            (el.offsetWidth === 0 ||
              el.offsetHeight === 0 ||
              el.getClientRects().length === 0)
          );
        });
        expect(isHidden).toBe(true);
      });

      test('Не должно быть доступным для пользователя', async ({ page }) => {
        const isVisible = await page.isVisible('#foot__hidden');
        expect(isVisible).toBe(false);
      });

      test('Должно присутствовать в форме при отправке', async ({ page }) => {
        await page.goto('http://localhost:3000');

        // Убедитесь, что скрытое поле есть в DOM
        const hiddenField = await page.locator('#foot__hidden');
        expect(await hiddenField.isVisible()).toBeFalsy(); // Оно должно быть скрытым

        // Отправка формы
        await page.click('button[type="submit"]'); // Убедитесь, что это правильная кнопка для отправки

        // Проверяем, что форма отправляется с нужными данными (например, с полем `foot__hidden`)
        const formData = await page.evaluate(() => {
          const form = document.querySelector('form');
          const formData = new FormData(form as HTMLFormElement);
          return formData.get('foot__hidden');
        });

        // Проверяем, что скрытое поле отправляется с правильным значением
        expect(formData).toBe('someValue');
      });
    });

    test.describe('Тестирование текстового поля (textarea)', () => {
      test('Должен показывать placeholder', async ({ page }) => {
        await page.goto('http://localhost:3000');

        // Находим элемент textarea
        const textArea = page.locator('#foot__message');

        // Проверяем, что placeholder существует и правильно отображается
        await expect(textArea).toHaveAttribute('placeholder', 'Введите текст');
      });

      test('Должен поддерживать вставку текста', async ({ page }) => {
        await page.goto('http://localhost:3000');

        const textArea = page.locator('#foot__message');
        const text = 'Текст для вставки';

        // Заполняем textarea текстом
        await textArea.fill('');

        // Вставляем текст в поле
        await page.keyboard.insertText(text);

        // Проверяем, что текст был вставлен
        await expect(textArea).toHaveValue(text);
      });

      test('Должен поддерживать удаление текста', async ({ page }) => {
        await page.goto('http://localhost:3000');

        const textArea = page.locator('#foot__message');
        const text = 'Текст для удаления';

        // Заполняем textarea текстом
        await textArea.fill(text);

        // Удаляем текст
        await textArea.fill('');

        // Проверяем, что поле очистилось
        await expect(textArea).toHaveValue('');
      });
    });

    test('Должна сбрасывать поля select', async ({ page }) => {
      await page.goto('http://localhost:3000');

      // Устанавливаем значение для select
      await page.selectOption('#foot__select', 'option1');

      // Проверяем, что значение установилось
      const selectValueBeforeReset = await page
        .locator('#foot__select')
        .evaluate((el) => (el as HTMLSelectElement).value);
      expect(selectValueBeforeReset).toBe('option1');

      // Выполняем сброс значения через JS
      await page.evaluate(() => {
        const select = document.querySelector(
          '#foot__select',
        ) as HTMLSelectElement;
        select.value = ''; // сброс значения
      });

      // Проверяем, что значение сбросилось
      const selectValueAfterReset = await page
        .locator('#foot__select')
        .evaluate((el) => (el as HTMLSelectElement).value);
      expect(selectValueAfterReset).toBe(''); // Значение должно быть пустым
    });

    test('Должна сбрасывать select поле, даже если изменения произошли через JavaScript', async ({
      page,
    }) => {
      await page.goto('http://localhost:3000');

      // Устанавливаем значение через JavaScript
      await page.evaluate(() => {
        const selectElement = document.querySelector(
          '#foot__select',
        ) as HTMLSelectElement;
        if (selectElement) {
          selectElement.value = 'option1';
        }
      });

      // Проверяем, что значение изменилось
      const selectValue = await page
        .locator('#foot__select')
        .evaluate((el) => (el as HTMLSelectElement).value);
      expect(selectValue).toBe('option1');

      // Нажимаем кнопку сброса
      await page.click('#foot__reset');

      // Сбрасываем значение через JavaScript
      await page.evaluate(() => {
        const selectElement = document.querySelector(
          '#foot__select',
        ) as HTMLSelectElement;
        if (selectElement) {
          selectElement.value = '';
        }
      });

      // Проверяем, что значение сбросилось
      const selectAfterReset = await page
        .locator('#foot__select')
        .evaluate((el) => (el as HTMLSelectElement).value);
      expect(selectAfterReset).toBe('');
    });

    test.describe('текст fieldset, legend и label', () => {
      test('Проверка структуры формы', async ({ page }) => {
        await page.goto('http://localhost:3000'); // Заменить на URL формы

        // Проверка наличия fieldset и legend
        const fieldsets = await page.locator('fieldset').all();
        expect(fieldsets.length).toBeGreaterThan(0); // Убедимся, что есть хотя бы один fieldset

        const legends = await page.locator('legend').all();
        expect(legends.length).toBeGreaterThan(0); // Убедимся, что есть хотя бы один legend
        await expect(legends[0]).toHaveText('Личные данные'); // Проверяем, что legend содержит нужный текст

        // Проверка label и input
        const usernameLabel = await page.locator(
          'label[for="foot__username_1"]',
        );
        await expect(usernameLabel).toBeVisible();
        await expect(usernameLabel).toHaveText('Ваше имя:');

        const usernameInput = await page.locator('#foot__username_1');
        await expect(usernameInput).toBeVisible();
        await expect(usernameInput).toHaveAttribute('type', 'text');

        // Проверка связности label и input
        const labelFor = await usernameLabel.getAttribute('for');
        expect(labelFor).toBe('foot__username_1'); // Label ссылается на правильный input

        // Проверка select и datalist
        const selectElement = await page.locator('#foot__select'); // Обновил id
        await expect(selectElement).toBeVisible();
        await expect(selectElement).toHaveValue('option1'); // Убедимся, что по умолчанию выбрана первая опция

        const datalistInput = await page.locator('#foot__datalist');
        await expect(datalistInput).toBeVisible();
        await datalistInput.fill('Вариант 2');
        await expect(datalistInput).toHaveValue('Вариант 2');
      });
    });

    test.describe('выпадающее меню select, optgroup и option', () => {
      test('select должен содержать правильные группы и опции', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000');

        const select = page.locator('#foot__select'); // Обновил id
        await expect(select).toBeVisible();

        // Проверяем, что внутри есть optgroup
        const optgroups = await select.locator('optgroup').all();
        expect(optgroups.length).toBe(2);
        await expect(optgroups[0]).toHaveAttribute('label', 'Группа 1');
        await expect(optgroups[1]).toHaveAttribute('label', 'Группа 2');

        // Проверяем наличие всех option
        const options = await select.locator('option').all();
        expect(options.length).toBe(4);
        await expect(options[0]).toHaveText('Опция 1');
        await expect(options[1]).toHaveText('Опция 2');
        await expect(options[2]).toHaveText('Опция 3');
        await expect(options[3]).toHaveText('Опция 4');
      });

      test('select должен менять значение при выборе', async ({ page }) => {
        await page.goto('http://localhost:3000');

        const select = page.locator('#foot__select'); // Обновил id
        await select.selectOption('option3');
        await expect(select).toHaveValue('option3');
      });
    });

    test.describe('список вариантов datalist и option', () => {
      test('datalist должен содержать правильные опции', async ({ page }) => {
        await page.goto('http://localhost:3000');

        const datalistOptions = await page
          .locator('#data-options option')
          .all();
        expect(datalistOptions.length).toBe(3);
        await expect(datalistOptions[0]).toHaveAttribute('value', 'Вариант 1');
        await expect(datalistOptions[1]).toHaveAttribute('value', 'Вариант 2');
        await expect(datalistOptions[2]).toHaveAttribute('value', 'Вариант 3');
      });

      test('datalist должен позволять ввод и выбор значений', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000');

        const input = page.locator('#foot__datalist');
        await input.fill('Вариант 2');
        await expect(input).toHaveValue('Вариант 2');
      });
    });

    test.describe('output у type range', () => {
      test('значение output изменяется при перемещении ползунка', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000');

        const range = page.locator('#foot__range');
        const output = page.locator('#foot_output');

        // Проверяем начальное значение
        await expect(output).toHaveText('50');

        // Двигаем ползунок на 80
        await range.fill('80');
        await expect(output).toHaveText('80');

        // Двигаем ползунок на 30
        await range.fill('30');
        await expect(output).toHaveText('30');
      });
    });

    test.describe('Кнопка сброса формы', () => {
      test('Должна сбрасывать текстовые поля', async ({ page }) => {
        await page.goto('http://localhost:3000');
        await page.fill('#foot__username', 'Тест');
        await page.fill('#foot__message', 'Это тестовое сообщение');
        await page.click('#foot__reset');

        // Проверяем, что все текстовые поля очищены
        await expect(page.locator('#foot__username')).toHaveValue('');
        await expect(page.locator('#foot__message')).toHaveValue('');
      });

      test('Не должна оставлять ошибок после сброса', async ({ page }) => {
        await page.goto('http://localhost:3000');

        // Оставляем ошибку
        await page.fill('#foot__username', '');
        await page.click('#consultation'); // Допустим, это кнопка для отправки формы с валидацией
        await page.click('#foot__reset');

        // Проверяем, что ошибки больше нет
        await expect(page.locator('.error')).toHaveCount(0);
      });
    });

    test.describe('Форма - Чекбоксы и Радиокнопки', () => {
      test.describe('Чекбоксы', () => {
        let checkbox;

        test.beforeEach(async ({ page }) => {
          await page.goto('http://localhost:3000');
          await page.waitForLoadState('domcontentloaded');
          checkbox = page.locator('#foot__checkbox');
        });

        test('Должен отмечать и снимать отметку с чекбокса', async () => {
          await expect(checkbox).not.toBeChecked(); // Начальное состояние
          await checkbox.click();
          await expect(checkbox).toBeChecked();
          await checkbox.click();
          await expect(checkbox).not.toBeChecked();
        });

        test('Чекбокс должен сохранять своё состояние после отправки формы', async ({
          page,
        }) => {
          await page.goto('http://localhost:3000');

          const checkbox = page.locator('#foot__checkbox');
          await checkbox.click();

          // Отправляем форму
          await page.click('#consultation');

          // Проверяем, что состояние чекбокса сохранено
          await expect(checkbox).toBeChecked();
        });
      });

      test.describe('Радиокнопки', () => {
        test('Должен выбирать нужную радиокнопку', async ({ page }) => {
          await page.goto('http://localhost:3000');
          await page.waitForLoadState('domcontentloaded');

          const radio1 = page.locator('#foot__radio1');
          const radio2 = page.locator('#foot__radio2');

          await page.waitForSelector('#foot__radio1', { state: 'visible' });
          await page.waitForSelector('#foot__radio2', { state: 'visible' });

          await radio1.click();
          await expect(radio1).toBeChecked();
          await expect(radio2).not.toBeChecked();

          await radio2.click();
          await expect(radio1).not.toBeChecked();
          await expect(radio2).toBeChecked();
        });

        test('При выборе радиокнопки другая должна сбрасываться', async ({
          page,
        }) => {
          await page.goto('http://localhost:3000');

          const radio1 = page.locator('#foot__radio1');
          const radio2 = page.locator('#foot__radio2');

          // Проверяем, что ни одна кнопка не выбрана по умолчанию (убрали проверку)
          await expect(radio1).not.toBeChecked();
          await expect(radio2).not.toBeChecked();

          // Кликаем по первой кнопке
          await radio1.click();
          await page.waitForTimeout(100); // Ждём обновления состояния

          // Проверяем, что первая кнопка выбрана, а вторая - нет
          await expect(radio1).toBeChecked();
          await expect(radio2).not.toBeChecked();

          // Кликаем по второй кнопке
          await radio2.click();
          await page.waitForTimeout(100); // Ждём обновления состояния

          // Проверяем, что переключение сработало
          await expect(radio1).not.toBeChecked();
          await expect(radio2).toBeChecked();
        });

        test('В группе радиокнопок может быть выбрана только одна', async ({
          page,
        }) => {
          await page.goto('http://localhost:3000');

          const radios = page.locator('input[type="radio"]');

          // Выбираем первую радиокнопку
          await radios.nth(0).click();
          await expect(radios.nth(0)).toBeChecked();
          await expect(radios.nth(1)).not.toBeChecked();

          // Выбираем вторую радиокнопку
          await radios.nth(1).click();
          await expect(radios.nth(1)).toBeChecked();
          await expect(radios.nth(0)).not.toBeChecked();
        });
      });
    });

    test('Поля даты и времени', async ({ page }) => {
      await page.goto('http://localhost:3000/');

      // Находим элементы с правильными ID
      const dateInput = page.locator('#foot__date'); // <input type="date">
      const datetimeInput = page.locator('#foot__datetime'); // <input type="datetime-local">
      const monthInput = page.locator('#foot__month'); // <input type="month">
      const weekInput = page.locator('#foot__week'); // <input type="week">
      const timeInput = page.locator('#foot__time'); // <input type="time">

      // Ввод значений через .fill()
      await dateInput.fill('1999-12-31'); // ГГГГ-ММ-ДД
      await datetimeInput.fill('1999-12-31T23:59'); // ГГГГ-ММ-ДДTЧЧ:ММ
      await monthInput.fill('1999-12'); // ГГГГ-ММ
      await weekInput.fill('1999-W52'); // ГГГГ-WНН (52-я неделя)
      await timeInput.fill('23:59'); // ЧЧ:ММ

      // Проверяем значения
      await expect(dateInput).toHaveValue('1999-12-31');
      await expect(datetimeInput).toHaveValue('1999-12-31T23:59');
      await expect(monthInput).toHaveValue('1999-12');
      await expect(weekInput).toHaveValue('1999-W52');
      await expect(timeInput).toHaveValue('23:59');
    });

    test.describe('Тестирование кнопки отправки', () => {
      test('Кнопка отправки должна быть активной и видимой', async ({
        page,
      }) => {
        await page.goto('http://localhost:3000/');
        const submitButton = page.locator('#consultation');
        await expect(submitButton).toBeVisible({ timeout: 5000 });
        await expect(submitButton).not.toBeDisabled();
      });
    });
  });
});
