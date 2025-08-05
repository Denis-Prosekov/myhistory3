# gulp сборщик gulp\_\_2025

## Содержание

- [Установка](#установка)
- [Порт-3000](#порт-3000)
- [Структура проекта](#структура-проекта)
- [Запуск тестов](#запуск-тестов)
- [GIT](#git)
- [Зависимости](#зависимости)
- [Известные проблемы](#известные-проблемы)

## Установка

Прежде чем начать, убедитесь, что у вас установлены:

- [Node.js](https://nodejs.org/en/) (версия 16 или выше)
- [npm](https://www.npmjs.com/) (версия 7 или выше) или [yarn](https://yarnpkg.com/)

* Установите зависимости:

  - `npm install` или `yarn install` - устанавливает все необходимые зависимости, указанные в файле `package.json`.

* Запустите проект:

  - `npx gulp` - запускает сборку проекта и локальный сервер для разработки.

* Для очистки папки сборки выполните команду:

  - `npx gulp clean` - удаляет все файлы из папки `dist`, чтобы начать сборку с чистого листа.

* Импорты в SCSS и SASS:

  - В файлах SCSS и SASS используются следующие импорты:
    - `@import 'normalize.css';` - импортирует стили normalize.css для сброса стилей браузера.
    - `@import '../variables/variables';` - импортирует файл с переменными и общими стилями проекта.

* Дополнительные команды:

  - `npm list <название плагина>` - показывает установленную версию указанного плагина.
  - `npm update` или `yarn upgrade` - обновляет зависимости до последних версий, указанных в `package.json`.
  - `npm outdated` или `yarn outdated` - показывает устаревшие зависимости.
  - `npm audit` - проверяет проект на наличие уязвимостей в зависимостях и предлагает способы их устранения.
  - `npm audit fix` или `yarn audit fix` - автоматически исправляет уязвимости в зависимостях (если это возможно).
  - `npx gulp <название задачи>` - запускает конкретную задачу Gulp, определенную в `gulpfile.js`.
  - `npm uninstall <название пакета>` или `yarn remove <название пакета>` - удаляет указанный пакет из проекта.
  - `npm install <название пакета>@<версия>` или `yarn add <название пакета>@<версия>` - устанавливает указанную версию пакета.
  - `npm run list` - показывает список всех доступных npm-скриптов из `package.json`

## Порт-3000

Иногда порт 3000, который использует проект, может быть занят другим приложением. В этом разделе описано, как освободить порт:

- Освободить занятый порт:

  - Открыть cmd, найти процесс, занимающий порт 3000:

    `netstat -ano | findstr :3000`

  - Завершить процесс, занимающий порт 3000:

    `taskkill /PID <номер_процесса> /F`

    - Замените `<номер_процесса>` на номер процесса, который вы нашли с помощью команды `netstat`.

## Структура-проекта

- `git-project` - папка для хранения проекта для git
- `dist/` - здесь лежит собранная версия сайта, готовая к публикации:

  - `css/` - CSS-стили:
    - `css/sass/` - Скомпилированные SASS-стили
    - `css/scss/` - Скомпилированные SCSS-стили
  - `fonts/` - шрифты
  - `html/` - HTML-файлы:
    - `html/pages/` - Скомпилированные HTML-страницы. Дополнительные страницы html
    - `html/templates/` - Скомпилированные HTML-шаблоны. Части кода (header, footer) для инклудов
  - `images/` - Изображения:
    - `images/img-min/` - минифицированные изображения (jpg, png, jpeg)
    - `images/originals/` - Копии исходных изображений (jpg, png, jpeg)
    - `images/svg/` - Копии SVG иконок
       - `sprite.svg` - Сгенерированный спрайт
    - `images/webp/` - WebP версии изображений (jpg, png, jpeg)
  - `js/` - JavaScript-код
  - `ts/` - TypeScript-код
  - `index.html` - Скомпилированный главный HTML-файл

- `src/` - здесь лежат исходные файлы сайта:

  - `fonts/` - шрифты
  - `html/` - HTML-файлы:
    - `html/pages/` - HTML-страницы (например, `about.html`)
    - `html/templates/` - HTML-шаблоны (например, `header.html`, `footer.html`)
    - `index.html` - Главный HTML-файл
  - `images/` - здесь лежат все исходные изображения
  - `js/` - JavaScript-код
  - `sass/` - SASS-стили:
    - `sass/variables/` - переменные и общие стили
      - `sass/_variables.sass` - Переменные SASS
      - `sass/_mixins.sass` - Миксины SASS
      - `sass/_base.sass` - Базовые стили SASS
      - `sass/_header.sass` - Стили для header (SASS)
      - `sass/_footer.sass` - Стили для footer (SASS)
    - `style.sass` - Главный файл стилей SCSS
  - `scss/` - SCSS-стили:
    - `scss/variables/` - переменные и общие стили
        - `/media`- медиа-запросы
        - `/_pages`- основные стили
      - `scss/variables.scss` - Переменные SCSS
      - `scss/mixins_extend.scss` - Миксины и экстенды SCSS
      - `scss/base.scss` - Базовые стили SCSS
    - `style.scss` - Главный файл стилей SCSS
  * `ts/` - TypeScript-код
        * `variables/` - Переменные TypeScript, используемые в проекте
        * `advertising_cookie/` - Код для работы с рекламными cookie
            * `advertising_cookie.ts` - Основной файл для управления рекламными cookie
        * `analytics_cookie/` - Код для работы с аналитическими cookie
            * `analytics_cookie.ts` - Основной файл для управления аналитическими cookie
        * `functional_cookie/` - Код для работы с функциональными cookie
            * `functional_cookie.ts` - Основной файл для управления функциональными cookie
        * `form.ts` - Код для обработки форм
        * `local-storage.ts` - Код для работы с local storage
        * `session-storage.ts` - Код для работы с session storage
        * `style.ts` - Код, связанный со стилями (например, динамическое изменение стилей)

- `test/` - здесь лежат тесты:

  - `mocha/` - тесты, использующие фреймворк Mocha:
    - `auto_test/` - автоматические тесты:
      - `error/` - тесты для обработки ошибок:
        - `error.test.mjs` - основные тесты ошибок
        - `myModule.js` - тест myModule
      - `performance/` - тесты производительности:
        - `dist/` - скомпилированные модули для тестов производительности
        - `fetchDataFromApi.js` - Модуль, для загрузки данных для тестов производительности
        - `performance.test.mjs` - основные тесты производительности
        - `processData.js` - Модуль, для обработки данных для тестов производительности
      - `async.test.mjs` - тест асинхронности
      - `defence.test.mjs` - тест защиты
      - `time.test.mjs` - тест времени
    - `API.test.mjs` - тесты для API
    - `interface.test.mjs` - тесты для интерфейса
    - `state.test.mjs` - тесты для состояний
  - `playwright/` - тесты, использующие фреймворк Playwright:
    - `auto_test/` - автоматические тесты:
      - `cookie.spec.ts` - тесты для cookie
      - `error.spec.ts` - тесты для обработки ошибок
      - `hard.spec.ts` - тесты для сложного функционала
      - `images.spec.ts` - тесты для изображений
      - `link.spec.ts` - тесты для ссылок
      - `localStorage__sessionStorage.spec.ts` - тесты для localStorage и sessionStorage
      - `security.spec.ts` - тесты для безопасности
      - `seo.spec.ts` - тесты для SEO
      - `speed.spec.ts` - тесты для скорости
      - `video.spec.ts` - тесты для видео
    - `backend/` - тесты для backend части:
      - `api.spec.ts` - тесты для API
    - `cross-browser/` - кросс-браузерные тесты:
      - `dist/` - скомпилированные файлы для кросс-браузерных тестов
      - `screenshots/` - скриншоты для разных разрешений экранов:
        - `320x480/` - скриншоты для разрешения 320x480
        - `375x667/` - скриншоты для разрешения 375x667
        - `768x1024/` - скриншоты для разрешения 768x1024
        - `1024x768/` - скриншоты для разрешения 1024x768
        - `1280x800/` - скриншоты для разрешения 1280x800
        - `1366x768/` - скриншоты для разрешения 1366x768
        - `1920x1080/` - скриншоты для разрешения 1920x1080
        - `2560x1440/` - скриншоты для разрешения 2560x1440
        - `3840x2160/` - скриншоты для разрешения 3840x2160
      - `cross-browser.spec.ts` - основные кросс-браузерные тесты
      - `imageComparisonUtils.ts` - вспомогательные тесты
    - `form/` - тесты для форм:
      - `testfile.txt` - тест файл для загрузки
      - `form.spec.ts` - основные тесты для форм
    - `routing/` - тесты для маршрутизации:
      - `dist/` - скомпилированные файлы для тестов маршрутизации
      - `routing.spec.ts` - основные тесты для маршрутизации
    - `ui/` - тесты для пользовательского интерфейса:
      - `behaviorUI.spec.ts` - тесты для поведения UI
      - `interactionUI.spec.ts` - тесты для взаимодействия с UI
    - `accessibility.spec.ts` - тесты для доступности
    - `auth.spec.ts` - тесты для аутентификации
    - `geo.spec.ts` - тесты для геолокации

- `.gitignore` - Файл, указывающий, что игнорировать в Git
- `.npmrc` - Файл конфигурации npm (если есть)
- `.prettierrc` - Настройки форматирования Prettier
- `eslint.config.js` — Конфигурация ESLint (новый формат для v9+)
- `gulpfile.mjs` - Настройки сборки Gulp
- `package-lock.json` - Информация о версиях пакетов
- `package.json` - Информация о проекте и зависимостях
- `project.babelrc` - Настройки Babel
- `README.md` - Этот файл
- `tsconfig.json` - Настройки TypeScript компилятора

## Запуск тестов

Для запуска тестов используйте следующие команды:

### Mocha Tests

`npx mocha test test/mocha/auto__test/error/error.test.mjs`
`npx mocha test test/mocha/auto__test/performance/performance.test.mjs`
`npx mocha test test/mocha/auto__test/async.test.mjs`
`npx mocha test test/mocha/auto__test/defence.test.mjs`
`npx mocha test test/mocha/auto__test/time.test.mjs`

`npx mocha test test/mocha/API.test.mjs`
`npx mocha test test/mocha/interface.test.mjs`
`npx mocha test test/mocha/state.test.mjs`

### Playwright Tests

`npx playwright test test/playwright/auto__test/cookie.spec.ts`
`npx playwright test test/playwright/auto__test/error.spec.ts`
`npx playwright test test/playwright/auto__test/hard.spec.ts`
`npx playwright test test/playwright/auto__test/images.spec.ts`
`npx playwright test test/playwright/auto__test/link.spec.ts`
`npx playwright test test/playwright/auto__test/localStorage__sessionStorage.spec.ts`
`npx playwright test test/playwright/auto__test/security.spec.ts`
`npx playwright test test/playwright/auto__test/seo.spec.ts`
`npx playwright test test/playwright/auto__test/speed.spec.ts`
`npx playwright test test/playwright/auto__test/video.spec.ts`

`npx playwright test test/playwright/backend/api.spec.ts`

`npx playwright test test/playwright/cross-browser/cross-browser.spec.ts`

`npx playwright test test/playwright/form/form.spec.ts`

`npx playwright test test/playwright/routing/routing.spec.ts`

`npx playwright test test/playwright/ui/behaviorUI.spec.ts`
`npx playwright test test/playwright/ui/interactionUI.spec.ts`

`npx playwright test test/playwright/accessibility.spec.ts`
`npx playwright test test/playwright/auth.spec.ts`
`npx playwright test test/playwright/geo.spec.ts`

## GIT

### Создание нового репозитория и отправки на git

- Создание нового репозитория на GitHub:

  - Перейдите на GitHub и создайте новый репозиторий.

- Скопируй URL репозитория:

  - https://github.com/ТвойНик/ТвойРепозиторий.git. Зайди в свой репозиторий и скопируй URL страницы

- Открой терминал cmd:

  - Открой терминал и перейди в папку, где ты хочешь хранить свой проект.

- Введи команду: В терминале введи команду git clone и вставь скопированный URL:

  - git clone https://github.com/ТвойНик/ТвойРепозиторий.git

Эта команда скачает все файлы из репозитория на твой компьютер.

### Добавление и изменение файлов в репозиторий

- Добавь файлы в репозиторий

  - Перейди в папку проекта: В терминале перейди в папку своего проекта:

- Добавь файлы:

  - Введи команду git add ., чтобы добавить все файлы в индекс:

- Создай коммит:

  - Введи команду git commit -m "Первоначальный коммит" с описанием изменений:

- Отправь изменения на удаленный репозиторий:

  - Введи команду git push: git push origin main

Эта команда отправит все твои коммиты на удаленный репозиторий.

### Обновление репозитория и отправка изменений

- **Перед началом работы:**

  - Всегда получайте последние изменения из репозитория, чтобы избежать конфликтов.
    - `git pull origin main` - Эта команда обновит ваш локальный репозиторий.

- **Проверка изменений:**

  - Перед отправкой изменений проверьте, какие файлы были изменены.
    - `git status` - Эта команда покажет статус файлов, есть ли изменения.

- **После внесения изменений:**
  - Подготовьте измененные файлы к отправке.
    - `git add .` - Эта команда добавит все изменения в индекс.
  - Опишите внесенные изменения.
    - `git commit -m "Описание изменений"` - Создайте коммит с описанием.
    - Пример: `git commit -m "Исправил баг с отображением кнопки"`
  - Отправьте изменения в репозиторий.
    - `git push origin main` - Эта команда отправит ваши изменения в удаленный репозиторий.

**Важно:** Регулярно обновляйте свой локальный репозиторий (git pull origin main), чтобы избежать конфликтов с изменениями других участников проекта.

### Удаление коммитов (Осторожно!)

**Внимание:** Операции по удалению коммитов могут привести к потере данных и нарушению истории проекта. Используйте их с осторожностью!

- **Отмена последнего коммита (оставив изменения в файлах):**

  - Эта команда отменит последний коммит, но оставит все изменения в ваших файлах. Вы сможете снова закоммитить их.
    - `git reset --soft HEAD~1`

- **Удаление последнего коммита и изменений в файлах:**

  - **ОСТОРОЖНО!** Эта команда удалит последний коммит и все изменения, внесенные в файлы. Файлы будут откатятся к предыдущему состоянию.
    - `git reset --hard HEAD~1`

- **Удаление нескольких коммитов (например, последних 3):**

  - **ОСТОРОЖНО!** Эта команда вернет репозиторий в состояние на 3 коммита назад. Все последующие коммиты будут удалены.
    - `git reset --hard HEAD~3`

- **Удаление коммита с GitHub (после отправки):**
  - **ОЧЕНЬ ОПАСНО!** Эта команда принудительно перезапишет историю коммитов на сервере GitHub. Это может вызвать серьезные проблемы для других участников проекта. Используйте только в крайнем случае и с пониманием последствий!
    - `git push origin main --force`

**Рекомендация:** Прежде чем удалять коммиты, особенно те, которые уже отправлены на GitHub, убедитесь, что вы понимаете, что делаете, и создайте резервную копию своих файлов.

## Зависимости

Этот проект использует следующие основные зависимости:

### DevDependencies (используются только для разработки):

- **@axe-core/playwright и axe-core:** Инструменты для автоматического тестирования доступности веб-сайтов (проверка на соответствие стандартам WCAG).
- **@babel/cli, @babel/core, @babel/preset-env:** Babel используется для транспиляции (преобразования) современного JavaScript (ES6+) в код, который будет работать в старых браузерах.
- **@playwright/test и playwright:** Playwright - это фреймворк для автоматизированного тестирования веб-приложений, позволяющий писать тесты для разных браузеров.
- **chai:** Библиотека для написания тестов, предоставляет различные методы для проверки результатов (assertions).
- **gulp:** Сборщик задач (task runner) для автоматизации рутинных операций, таких как минификация, объединение файлов, обработка изображений и т.д.
- **gulp-autoprefixer:** Добавляет vendor prefixes к CSS-правилам для обеспечения совместимости с разными браузерами.
- **gulp-babel:** Интегрирует Babel в Gulp для транспиляции JavaScript.
- **gulp-clean-css:** Минифицирует CSS-файлы.
- **gulp-dart-sass:** Компилирует SASS/SCSS файлы в CSS.
- **gulp-file-include:** Позволяет включать фрагменты HTML-кода в другие HTML-файлы.
- **gulp-htmlclean:** Минифицирует HTML-файлы.
- **gulp-plumber:** Обрабатывает ошибки в Gulp-задачах, чтобы сборка не прерывалась.
- **gulp-postcss:** Использует PostCSS для обработки CSS (например, добавление vendor prefixes).
- **gulp-prettier:** Форматирует код с помощью Prettier.
- **gulp-rename:** Переименовывает файлы.
- **gulp-typescript:** Транспилирует TypeScript код в JavaScript.
- **gulp-uglify:** Минифицирует JavaScript-файлы.
- **jsdom:** Реализация DOM на JavaScript, используется для запуска тестов в Node.js окружении.
- **mocha:** Фреймворк для тестирования JavaScript.
- **prettier:** Инструмент для автоматического форматирования кода.
- **sass:** Препроцессор CSS, расширяющий возможности CSS (переменные, функции, миксины и т.д.).
- **typescript:** Язык программирования, добавляющий строгую типизацию в JavaScript.

### Dependencies (используются в production и development):

- **axios:** HTTP-клиент для выполнения запросов к API.
- **node-fetch:** Библиотека для выполнения HTTP-запросов (используется, если среда выполнения не предоставляет `fetch` API).
- **normalize.css:** CSS-файл, который делает стили различных браузеров более единообразными.

## Известные проблемы

- **Проблема с очисткой шрифтов и изображений:**
  - При удалении файлов шрифтов или изображений из папки `src` (исходные файлы), они могут оставаться в папке `dist` (собранная версия).
  - Чтобы полностью очистить папку `dist` от удаленных файлов, необходимо остановить процесс `npx gulp` (если он запущен в режиме наблюдения) и запустить его заново.
  - Чтобы сервер работал корректно, нужно запустить `npx gulp` и запустить live server. go live справа внизу, если его нету то нужно установить это расширение,
    для запуска нужно перейти на src - index.html
