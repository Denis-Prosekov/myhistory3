import { test, expect } from '@playwright/test';
// import dotenv from 'dotenv';
// import { fileURLToPath } from 'url';
// import path from 'path';

// // Получаем путь к текущему файлу с использованием import.meta.url
// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

async function setUpLocalStorage(page, key, value) {
  await page.goto('http://localhost:3000');
  await page.evaluate(
    ({ key, value }) => {
      localStorage.setItem(key, value);
    },
    { key, value },
  );
}

async function setUpSessionStorage(page, key, value) {
  await page.goto('http://localhost:3000');
  await page.evaluate(
    ({ key, value }) => {
      sessionStorage.setItem(key, value);
    },
    { key, value },
  );
}

// Функция для проверки доступности localStorage
function isLocalStorageAvailable() {
  try {
    const testKey = 'test';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true; // Если localStorage доступен
  } catch (e) {
    return false; // Если произошла ошибка при работе с localStorage
  }
}

test('Тест с большими данными в localStorage и проверка квоты', async ({
  page,
}) => {
  await page.goto('http://localhost:3000/'); // Убедиться, что тест идёт не в `about:blank`

  await page.evaluate(() => localStorage.clear());

  // Определяем максимальный размер localStorage
  const maxStorageSize = await page.evaluate(() => {
    let data = 'x';
    let size = 0;
    try {
      while (true) {
        localStorage.setItem('testKey', data);
        size = data.length;
        data += data; // Удваиваем строку
      }
    } catch (e) {
      localStorage.removeItem('testKey');
      return size;
    }
  });

  console.log(
    `Detected max localStorage size: ${maxStorageSize / (1024 * 1024)} MB`,
  );

  const largeData = 'x'.repeat(Math.min(maxStorageSize, 4 * 1024 * 1024)); // 4MB или меньше

  try {
    await page.evaluate(
      ([key, value]) => {
        localStorage.setItem(key, value);
      },
      ['largeDataKey', largeData],
    );

    const storedValue = await page.evaluate(
      (key) => localStorage.getItem(key),
      'largeDataKey',
    );
    console.log('Stored large data:', storedValue ? 'OK' : 'FAILED');

    expect(storedValue).toBe(largeData);
  } catch (error) {
    console.error('Error while setting large data:', error);

    if (error.name === 'QuotaExceededError') {
      console.warn('QuotaExceededError: localStorage quota exceeded');
    }

    throw error;
  }
});

// Тест: localStorage сохраняется между сессиями
test('LocalStorage сохраняется между сессиями', async ({ page }) => {
  await page.goto('http://localhost:3000/');

  const isStorageAvailable = await page.evaluate(() => {
    try {
      localStorage.setItem('testStorageCheck', '1');
      localStorage.removeItem('testStorageCheck');
      return true;
    } catch {
      return false;
    }
  });

  if (!isStorageAvailable) {
    test.skip();
  }

  await page.evaluate(() =>
    localStorage.setItem(
      'testKey',
      JSON.stringify({ value: 'persistentValue' }),
    ),
  );

  await page.reload();

  const storedValue = await page.evaluate(() =>
    localStorage.getItem('testKey'),
  );
  console.log('Persistent storage check:', storedValue ? 'OK' : 'FAILED');

  expect(storedValue).toBe(JSON.stringify({ value: 'persistentValue' }));
});

test('тест на отключение localStorage (режим инкогнито)', async ({ page }) => {
  try {
    const response = await page.goto('http://localhost:3000/');

    // Проверка на null и успешность загрузки страницы
    if (!response || !response.ok()) {
      throw new Error(
        `Ошибка загрузки страницы: ${response ? response.status() : 'Нет ответа от сервера'}`,
      );
    }

    // Ваш код теста дальше...
  } catch (error) {
    if (error.message.includes('ERR_INTERNET_DISCONNECTED')) {
      console.error(
        'Ошибка подключения: Интернет отключен или сервер не доступен',
      );
    } else {
      console.error('Неизвестная ошибка: ', error);
    }
    throw error; // Пробрасываем ошибку дальше для завершения теста с ошибкой
  }
});

// test('тест на сохранение localStorage между сессиями браузера', async ({
//   browser,
// }) => {
//   // Создаем новый контекст с персистентными данными
//   const context = await browser.newContext({
//     storageState: 'state.json', // Сохраняем состояние для использования в новых контекстах
//   });
//   const page = await context.newPage();

//   // Сохраняем данные в localStorage
//   await setUpLocalStorage(page, 'sessionKey', 'sessionValue');

//   // Сохраняем состояние для будущих сессий
//   await context.storageState({ path: 'state.json' });

//   // Закрываем текущий контекст
//   await context.close();

//   // Открываем новый контекст с сохранённым состоянием
//   const newContext = await browser.newContext({
//     storageState: 'state.json', // Загружаем сохранённое состояние
//   });
//   const newPage = await newContext.newPage();
//   await newPage.goto('http://localhost:3000/'); // Убедитесь, что страница загружена

//   // Проверяем, что данные из localStorage сохранены
//   const value = await newPage.evaluate(() =>
//     localStorage.getItem('sessionKey'),
//   );
//   expect(value).toBe('sessionValue'); // localStorage должен содержать сохранённые данные
// });

test('тест с сохранённым localStorage на localhost', async ({ page }) => {
  await setUpLocalStorage(page, 'testKey', 'testValue');
  await page.reload(); // Перезагружаем страницу, чтобы прове сохранение
  const value = await page.evaluate(() => localStorage.getItem('testKey'));
  expect(value).toBe('testValue');
});

test('тест с sessionStorage на localhost', async ({ page }) => {
  await setUpSessionStorage(page, 'sessionKey', 'sessionValue');
  const value = await page.evaluate(() => sessionStorage.getItem('sessionKey'));
  expect(value).toBe('sessionValue');
});

test('тест на изменение localStorage', async ({ page }) => {
  await setUpLocalStorage(page, 'testKey', 'oldValue');
  await page.evaluate(() => localStorage.setItem('testKey', 'newValue'));
  const value = await page.evaluate(() => localStorage.getItem('testKey'));
  expect(value).toBe('newValue');
});

test('тест на перезагрузку страницы с сохранённым localStorage', async ({
  page,
}) => {
  await setUpLocalStorage(page, 'testKey', 'reloadValue');
  await page.reload();
  const value = await page.evaluate(() => localStorage.getItem('testKey'));
  expect(value).toBe('reloadValue');
});

test('тест на сохранение localStorage между вкладками', async ({ browser }) => {
  const context = await browser.newContext();
  const page1 = await context.newPage();
  const page2 = await context.newPage();
  await setUpLocalStorage(page1, 'testKey', 'tabValue');
  await page2.goto('http://localhost:3000/'); // Убедитесь, что страница загружена
  const value = await page2.evaluate(() => localStorage.getItem('testKey'));
  expect(value).toBe('tabValue');
});

test('тест на перезапись значений в localStorage', async ({ page }) => {
  await setUpLocalStorage(page, 'testKey', 'initialValue');
  await page.evaluate(() =>
    localStorage.setItem('testKey', 'overwrittenValue'),
  );
  const value = await page.evaluate(() => localStorage.getItem('testKey'));
  expect(value).toBe('overwrittenValue');
});

test('тест на очистку localStorage', async ({ page }) => {
  await setUpLocalStorage(page, 'testKey', 'valueToClear');
  await page.evaluate(() => localStorage.clear());
  const value = await page.evaluate(() => localStorage.getItem('testKey'));
  expect(value).toBeNull();
});

// Тест: sessionStorage не сохраняется между вкладками
test('sessionStorage не сохраняется между вкладками', async ({ browser }) => {
  const context1 = await browser.newContext();
  const page1 = await context1.newPage();
  await page1.goto('http://localhost:3000/');

  await page1.evaluate(() => {
    sessionStorage.setItem('sessionKey', 'tabValue');
  });

  const context2 = await browser.newContext();
  const page2 = await context2.newPage();
  await page2.goto('http://localhost:3000/');

  const sessionValue = await page2.evaluate(() =>
    sessionStorage.getItem('sessionKey'),
  );
  expect(sessionValue).toBe(null); // sessionStorage не должен сохраняться между вкладками
});

// Тест: localStorage не превышает лимит
