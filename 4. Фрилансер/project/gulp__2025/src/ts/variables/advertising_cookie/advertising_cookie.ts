// declare const fbq: (command: string, event: string, params: any) => void;

// class FacebookAdsTracking {
//   private cookiesAccepted: boolean = false; // Флаг принятия cookies

//   constructor() {
//     this.checkCookiesAcceptance(); // Проверка, были ли уже приняты cookies
//     this.init(); // Инициализация
//   }

//   private checkCookiesAcceptance() {
//     // Проверяем, были ли cookies приняты
//     const cookiesAccepted = sessionStorage.getItem('cookiesAccepted');
//     if (cookiesAccepted === 'true') {
//       this.cookiesAccepted = true; // Если cookies уже приняты
//     }
//   }

//   private init() {
//     if (this.cookiesAccepted) {
//       this.setupTracking(); // Если cookies уже приняты, начинаем отслеживание
//     } else {
//       // Если cookies еще не приняты, ждем принятия
//       this.setupCookieBanner(); // Показываем баннер
//     }
//   }

//   private setupCookieBanner() {
//     const banner = document.getElementById('cookie-banner') as HTMLElement;
//     if (!banner) return; // Если баннер не найден, выходим

//     // Показать баннер, если cookies не приняты
//     banner.style.display = 'block';

//     // Обработчик кнопки "Принять"
//     document
//       .getElementById('accept-cookies')
//       ?.addEventListener('click', () => this.acceptCookies());

//     // Обработчик кнопки "Отклонить"
//     document
//       .getElementById('decline-cookies')
//       ?.addEventListener('click', () => this.rejectCookies());
//   }

//   private acceptCookies() {
//     // Сохраняем в sessionStorage, что cookies приняты
//     sessionStorage.setItem('cookiesAccepted', 'true');
//     this.cookiesAccepted = true;

//     // Скрываем баннер
//     const banner = document.getElementById('cookie-banner') as HTMLElement;
//     if (banner) {
//       banner.style.display = 'none';
//     }

//     this.setupTracking(); // После принятия cookies начинаем отслеживание
//   }

//   private rejectCookies() {
//     // Сохраняем в sessionStorage, что cookies отклонены
//     sessionStorage.setItem('cookiesAccepted', 'false');

//     // Скрываем баннер
//     const banner = document.getElementById('cookie-banner') as HTMLElement;
//     if (banner) {
//       banner.style.display = 'none';
//     }
//   }

//   private setupTracking() {
//     // Начинаем отслеживание, если cookies приняты
//     this.setupPageLoadTracking();
//     this.setupClickTracking();
//     this.setupFormSubmissionTracking();
//     this.setupTimeOnPageTracking();
//   }

//   // 1️⃣ Отслеживание загрузки страницы
//   private setupPageLoadTracking() {
//     const trackPageLoad = () => {
//       fbq('track', 'PageView', {
//         content_name: 'Page Load',
//       });
//     };

//     // Отслеживаем событие загрузки страницы
//     window.addEventListener('load', trackPageLoad);
//   }

//   // 2️⃣ Отслеживание кликов по элементам
//   private setupClickTracking() {
//     document.body.addEventListener('click', (event: MouseEvent) => {
//       const target = event.target as HTMLElement;
//       if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
//         this.trackClickEvent(target.id || target.className);
//       }
//     });
//   }

//   private trackClickEvent(elementId: string) {
//     fbq('track', 'Click', {
//       content_name: elementId,
//       content_category: 'Button',
//     });
//   }

//   // 3️⃣ Отслеживание отправки форм
//   private setupFormSubmissionTracking() {
//     document.body.addEventListener(
//       'submit',
//       (event: Event) => {
//         const target = event.target as HTMLFormElement;
//         if (target && target.tagName === 'FORM') {
//           this.trackFormSubmission(target.id);
//         }
//       },
//       true,
//     );
//   }

//   private trackFormSubmission(formId: string) {
//     fbq('track', 'Lead', {
//       content_name: formId,
//       content_category: 'Form Submission',
//     });
//   }

//   // 4️⃣ Отслеживание времени на странице
//   private setupTimeOnPageTracking() {
//     const trackTimeOnPage = () => {
//       const timeSpent = Math.round(
//         (Date.now() - performance.timing.navigationStart) / 1000,
//       );
//       fbq('track', 'TimeOnSite', {
//         time_spent: timeSpent,
//         content_category: window.location.pathname,
//       });
//     };

//     // Отслеживаем время перед уходом с сайта
//     window.addEventListener('beforeunload', trackTimeOnPage);
//   }
// }

// // Создание экземпляра для инициализации отслеживания событий
// new FacebookAdsTracking();
