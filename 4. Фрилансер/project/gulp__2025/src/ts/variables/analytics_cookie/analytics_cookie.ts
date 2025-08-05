// declare const _paq: any; // Объявляем _paq, чтобы TypeScript не ругался

// class CookieBanner {
//   private banner: HTMLElement | null;

//   constructor() {
//     this.banner = document.getElementById('cookie-banner');
//     this.init();
//   }

//   private init() {
//     if (!this.banner) return;

//     // Проверка, принят ли куки с помощью localStorage
//     const cookiesAccepted = localStorage.getItem('cookiesAccepted');
//     if (cookiesAccepted === 'true') {
//       this.hideBanner(); // Баннер сразу скрывается, если cookies уже приняты
//       return;
//     }

//     // Отображаем баннер, если cookies не приняты
//     this.banner.style.display = 'block';

//     // Обработчики кликов на кнопки
//     this.addCookieButtons();

//     // Отслеживаем действия пользователя
//     this.trackUserActions();
//   }

//   private addCookieButtons() {
//     document
//       .getElementById('accept-cookies')
//       ?.addEventListener('click', () => this.acceptCookies());
//     document
//       .getElementById('reject-cookies')
//       ?.addEventListener('click', () => this.rejectCookies());
//   }

//   private trackUserActions() {
//     // Массив элементов для отслеживания кликов
//     const clickableElements = [
//       'button',
//       'a',
//       'input[type="submit"]',
//       'div.clickable',
//       '#specific-element-id', // Идентификатор для специфических элементов
//     ];

//     clickableElements.forEach((selector) => {
//       document.querySelectorAll(selector).forEach((element) => {
//         // Указываем тип события как MouseEvent
//         element.addEventListener('click', (event: MouseEvent) =>
//           this.handleClick(event),
//         );
//       });
//     });

//     // Отслеживание движения мыши
//     document.addEventListener('mousemove', (event: MouseEvent) =>
//       this.handleMouseMove(event),
//     );

//     // Отслеживание прокрутки страницы
//     window.addEventListener('scroll', () => this.handleScroll());

//     // Отслеживание времени на странице
//     window.addEventListener('beforeunload', () => this.handleUnload());

//     // Отслеживание отправки форм
//     const forms = document.querySelectorAll('form');
//     forms.forEach((form) =>
//       form.addEventListener('submit', () => this.handleFormSubmit(form)),
//     );

//     // Отслеживание загрузки страницы
//     window.addEventListener('load', () => this.handlePageLoad());
//   }

//   private handleClick(event: MouseEvent) {
//     const target = event.target as HTMLElement;
//     if (target) {
//       const tagName = target.tagName;
//       const id = target.id || 'No ID';
//       const className = target.className || 'No Class';

//       // Отправляем данные о клике в Matomo
//       _paq.push([
//         'trackEvent',
//         'Click',
//         'Element Clicked',
//         `${tagName} | ID: ${id} | Class: ${className}`,
//       ]);
//     }
//   }

//   private handleMouseMove(event: MouseEvent) {
//     _paq.push([
//       'trackEvent',
//       'Mouse',
//       'Move',
//       `X:${event.clientX} Y:${event.clientY}`,
//     ]);
//   }

//   private handleScroll() {
//     const scrollPosition = window.scrollY;
//     _paq.push(['trackEvent', 'Scroll', 'Position', `Y:${scrollPosition}`]);
//   }

//   private handleUnload() {
//     const timeSpent = Math.round(
//       (Date.now() - performance.timing.navigationStart) / 1000,
//     );
//     _paq.push([
//       'trackEvent',
//       'Engagement',
//       'Time on page',
//       timeSpent.toString(),
//     ]);
//   }

//   private handleFormSubmit(form: HTMLFormElement) {
//     _paq.push(['trackEvent', 'Form', 'Submitted', form.tagName]);
//   }

//   private handlePageLoad() {
//     _paq.push(['trackEvent', 'Page', 'Loaded', window.location.pathname]);
//   }

//   private acceptCookies() {
//     localStorage.setItem('cookiesAccepted', 'true');
//     this.hideBanner();
//     _paq.push(['trackEvent', 'Cookies', 'Accepted']);
//   }

//   private rejectCookies() {
//     localStorage.setItem('cookiesAccepted', 'false');
//     this.hideBanner();
//     _paq.push(['trackEvent', 'Cookies', 'Rejected']);
//   }

//   private hideBanner() {
//     if (this.banner && this.banner.style.display !== 'none') {
//       // Скрыть баннер только в случае, если он ещё виден
//       this.banner.style.display = 'none';
//       _paq.push(['trackEvent', 'Cookies', 'Banner Hidden']);
//     }
//   }
// }

// // Инициализация баннера
// new CookieBanner();
