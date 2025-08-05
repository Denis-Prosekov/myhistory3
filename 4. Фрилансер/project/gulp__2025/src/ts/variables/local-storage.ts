class SavePage {
  // Получить текущий URL
  static getCurrentUrl(): string {
    return window.location.href;
  }

  // Проверка и редирект (выполняется первой)
  static checkLastVisitedPage(): void {
    const currentUrl = SavePage.getCurrentUrl();
    const lastVisitedPage = localStorage.getItem('lastVisitedPage');
    const alreadyNavigated = sessionStorage.getItem('navigateOnce');

    // Если есть сохранённая страница, она не равна текущей, и мы ещё не редиректнули
    if (
      lastVisitedPage &&
      lastVisitedPage !== currentUrl &&
      !alreadyNavigated
    ) {
      sessionStorage.setItem('navigateOnce', 'true'); // Чтобы не циклилось
      window.location.href = lastVisitedPage; // Редирект
    }
  }

  // Сохранение последней страницы
  static saveLastVisited(url: string): void {
    localStorage.setItem('lastVisitedPage', url);
  }

  // Навешиваем обработчики на все ссылки
  static addLinkEventListeners(): void {
    document.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', (event) => {
        // Сохраняем URL перед переходом
        SavePage.saveLastVisited(link.href);

        // Если хочешь предотвратить переход по ссылке сразу, используй:
        // event.preventDefault();

        // Убираем сохранение в `localStorage` если не нужно мешать переходу
        // event.preventDefault(); // Раскомментировать если хочешь контролировать переход
      });
    });
  }
}
// Порядок ВАЖЕН:
window.addEventListener('DOMContentLoaded', () => {
  SavePage.checkLastVisitedPage(); // 1. Проверяем и редиректим, если нужно
  SavePage.saveLastVisited(SavePage.getCurrentUrl()); // 2. Только потом сохраняем текущую
  SavePage.addLinkEventListeners(); // 3. Ставим обработчики
});

export class LocalStorageCookies {
  static setItem(key: string, value: any): void {
    const stringValue =
      typeof value === 'string' ? value : JSON.stringify(value);
    localStorage.setItem(key, stringValue);
  }

  static getItem<T>(key: string): T | null {
    const item = localStorage.getItem(key);
    if (!item) return null;
    try {
      return JSON.parse(item);
    } catch {
      return item as T;
    }
  }

  static removeItem(key: string): void {
    localStorage.removeItem(key);
  }
}
