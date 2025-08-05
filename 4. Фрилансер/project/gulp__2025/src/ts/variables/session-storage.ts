interface CarouselItem {
  type: 'image' | 'html';
  content: string;
  alt?: string;
}
// ===== 🎞️ Carousel =====
interface CarouselOptions {
  autoplay?: boolean;
  autoplayInterval?: number;
  showIndicators?: boolean;
  slideWidth?: string;
  loop?: boolean;
  onChange?: (index: number) => void;
}

export class CarouselSession {
  private carouselElement: HTMLElement;
  private imageContainer: HTMLElement;
  private prevButton: HTMLButtonElement;
  private nextButton: HTMLButtonElement;
  private indicatorContainer: HTMLElement | null = null;
  private currentIndex: number = 0;
  private autoplayIntervalId: number | null = null;
  private keydownHandler: (event: KeyboardEvent) => void;
  private slideWidth: string;
  private storageKey: string;

  constructor(
    private items: CarouselItem[],
    private id: string = 'carousel',
    private containerId: string,
    private options: CarouselOptions = {},
  ) {
    this.slideWidth = options.slideWidth || '100%';
    this.storageKey = `carousel_${this.id}_index`;

    const savedIndex = sessionStorage.getItem(this.storageKey);
    if (savedIndex !== null) this.currentIndex = parseInt(savedIndex, 10);

    const container = document.getElementById(containerId);
    if (!container) {
      console.error(`❌ Container with id "${containerId}" not found`);
      return;
    }

    this.carouselElement = this.createCarousel();
    container.appendChild(this.carouselElement);

    this.keydownHandler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') this.prevImage();
      else if (e.key === 'ArrowRight') this.nextImage();
    };

    container.addEventListener('keydown', this.keydownHandler);

    this.updateImages();
    this.startAutoplay();
  }

  private createCarousel(): HTMLElement {
    const carousel = document.createElement('div');
    carousel.classList.add('carousel');
    carousel.setAttribute('tabindex', '0');

    this.imageContainer = document.createElement('div');
    this.imageContainer.classList.add('carousel-images');

    this.items.forEach((item) => {
      const slide = document.createElement('div');
      slide.classList.add('carousel-slide');
      slide.style.width = this.slideWidth;

      if (item.type === 'image') {
        const img = document.createElement('img');
        img.src = item.content;
        img.alt = item.alt || 'Изображение';
        img.loading = 'lazy';
        img.classList.add('carousel-image');
        slide.appendChild(img);
      } else if (item.type === 'html') {
        slide.innerHTML = item.content;
      }

      this.imageContainer.appendChild(slide);
    });

    // Buttons
    this.prevButton = document.createElement('button');
    this.prevButton.className = 'carousel-button prev none';
    this.prevButton.setAttribute('aria-label', 'Previous slide');
    this.prevButton.textContent = '←';
    this.prevButton.onclick = () => this.prevImage();

    this.nextButton = document.createElement('button');
    this.nextButton.className = 'carousel-button next none';
    this.nextButton.setAttribute('aria-label', 'Next slide');
    this.nextButton.textContent = '→';
    this.nextButton.onclick = () => this.nextImage();

    carousel.append(this.prevButton, this.imageContainer, this.nextButton);

    // Indicators
    if (this.options.showIndicators) {
      this.indicatorContainer = document.createElement('div');
      this.indicatorContainer.className = 'carousel-indicators';

      this.items.forEach((_, index) => {
        const indicator = document.createElement('button');
        indicator.className = 'carousel-indicator';
        indicator.setAttribute('aria-label', `Slide ${index + 1}`);
        indicator.dataset.slideTo = index.toString();
        indicator.onclick = () => this.goToImage(index);
        this.indicatorContainer!.appendChild(indicator);
      });

      carousel.appendChild(this.indicatorContainer);
    }

    return carousel;
  }

  private updateImages(): void {
    const offset = -this.currentIndex * 100;
    this.imageContainer.style.transform = `translateX(${offset}%)`;
    this.updateButtons();
    this.updateIndicators();
    sessionStorage.setItem(this.storageKey, this.currentIndex.toString());
  }

  private updateButtons(): void {
    this.prevButton.disabled = this.currentIndex === 0;
    this.nextButton.disabled = this.currentIndex === this.items.length - 1;
    this.prevButton.classList.toggle('disabled', this.prevButton.disabled);
    this.nextButton.classList.toggle('disabled', this.nextButton.disabled);
  }

  private updateIndicators(): void {
    if (!this.indicatorContainer) return;

    Array.from(this.indicatorContainer.children).forEach((child, index) => {
      child.classList.toggle('active', index === this.currentIndex);
    });
  }

  private goToImage(index: number): void {
    if (index >= 0 && index < this.items.length) {
      this.currentIndex = index;
      this.updateImages();
    }
  }

  private nextImage(): void {
    if (this.currentIndex < this.items.length - 1) {
      this.currentIndex++;
      this.updateImages();
    }
  }

  private prevImage(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.updateImages();
    }
  }

  private startAutoplay(): void {
    if (this.options.autoplay) {
      this.autoplayIntervalId = window.setInterval(() => {
        if (this.currentIndex < this.items.length - 1) {
          this.nextImage();
        } else {
          this.goToImage(0);
        }
      }, this.options.autoplayInterval || 3000);
    }
  }

  private stopAutoplay(): void {
    if (this.autoplayIntervalId !== null) {
      clearInterval(this.autoplayIntervalId);
      this.autoplayIntervalId = null;
    }
  }

  public destroy(): void {
    document.removeEventListener('keydown', this.keydownHandler);
    this.stopAutoplay();
  }

  public getCarouselElement(): HTMLElement {
    return this.carouselElement;
  }
}
document.addEventListener('DOMContentLoaded', () => {
  const items: CarouselItem[] = [
    {
      type: 'html',
      content: `<div class="slide">
      <div class="flex_space">
          <img class="project__img" loading="lazy" src="../images/webp/project-img.webp" alt="фото проекта">
          <div class="project__txt">
              <h3>1. Сайт строительной фирмы “Велстрой”</h3>
              <div class="project__txt-work">
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="31.91" aria-label="иконка времени">
                          <use href="../images/svg/sprite.svg#time-icon"></use>
                      </svg>
                      <div>
                          <h4>Сроки</h4>
                          <span>4 рабочих дня</span>
                      </div>
                  </div>
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="30" aria-label="иконка стоимости">
                          <use href="../images/svg/sprite.svg#Group"></use>
                      </svg>
                      <div>
                          <h4>Стоимость</h4>
                          <span>14 000 рублей</span>
                      </div>
                  </div>
              </div>
              <div class="project__txt-review flex_space">
                  <div>
                      <svg width="30" height="25.11" aria-label="иконка отзыва">
                          <use href="../images/svg/sprite.svg#feedback-icon"></use>
                      </svg>
                  </div>
                  <div>
                      <h4>Отзыв клиента</h4>
                      <p>
                          Мне понравилось работать с Артемом, потому что он все
          время был на связи и предлагал свои решения, когда мы
          заходили в тупик с дизайном. Мне нужны были
          закрывающие документы для бухгалтерии, и Артем — тот
          редкий фрилансер, у которого с документами все в
          порядке
                      </p>
                  </div>
              </div>
          </div>
      </div>
  </div>`,
    },
    {
      type: 'html',
      content: `
      <div class="slide">
      <div class="flex_space">
          <img class="project__img" loading="lazy" src="../images/webp/project-img.webp" alt="фото проекта">
          <div class="project__txt">
              <h3>2. Сайт строительной фирмы “Велстрой”</h3>
              <div class="project__txt-work">
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="31.91" aria-label="иконка времени">
                          <use href="../images/svg/sprite.svg#time-icon"></use>
                      </svg>
                      <div>
                          <h4>Сроки</h4>
                          <span>4 рабочих дня</span>
                      </div>
                  </div>
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="30" aria-label="иконка стоимости">
                          <use href="../images/svg/sprite.svg#Group"></use>
                      </svg>
                      <div>
                          <h4>Стоимость</h4>
                          <span>14 000 рублей</span>
                      </div>
                  </div>
              </div>
              <div class="project__txt-review flex_space">
                  <div>
                      <svg width="30" height="25.11" aria-label="иконка отзыва">
                          <use href="../images/svg/sprite.svg#feedback-icon"></use>
                      </svg>
                  </div>
                  <div>
                      <h4>Отзыв клиента</h4>
                      <p>
                          Мне понравилось работать с Артемом, потому что он все
          время был на связи и предлагал свои решения, когда мы
          заходили в тупик с дизайном. Мне нужны были
          закрывающие документы для бухгалтерии, и Артем — тот
          редкий фрилансер, у которого с документами все в
          порядке
                      </p>
                  </div>
              </div>
          </div>
      </div>
  </div>
  <style>
  .project__img {
    height: 268px;
    width: 338px;
    border-radius: 6px;
    margin: 8px 11px 0 0;
}
  .slide > div {
  width: 927px;
  }
  .slide svg {
    margin-right: 16px;
  }
  .project__btn {
    display: flex;
  justify-content: space-between;
  }
  .project__slider {
    display: flex;
  justify-content: space-between;
  }
  .slide {
    display: flex;
  justify-content: space-between;
  width: 927px;
  }
  .project__txt-work {
    display: flex;
  justify-content: space-between;
  max-width: 370px;
  margin: 42px 0;
  }
.flex_space {
  display: flex;
  justify-content: space-between;
}
.project__bg {
  background: linear-gradient(0deg, #000 0.1%, rgba(32, 32, 45, 0.999) 100.44%);
  transform: matrix(1, 0, 0, -1, 0, 0);
}
.container__project {
  display: grid;
  grid-template-columns: minmax(32px, 2fr) minmax(255px, 927px) minmax(
      32px,
      2.1fr
    );
  grid-template-areas: 'left project right';
}
.project {
  grid-area: project;
  padding: 135px 0 108px 0;
  transform: matrix(1, 0, 0, -1, 0, 0);
}
.project h2 {
  margin-bottom: 76px;
}
.project h4 {
  font-size: 18px;
  font-weight: 700;
  line-height: 21px;
  margin-bottom: 7px;
}
.project__slider .slide h3 {
  margin-bottom: 41px;
}
.slide p {
  line-height: 150%;
  max-width: 481px;
}
.project__slider .slide > div > img {
  height: 268px;
  width: 338px;
  border-radius: 6px;
  margin: 8px 11px 0 0;
}
.project__slider .slide .project__txt-work {
  width: 369px;
  margin-bottom: 43px;
}
.project__slider .slide .project__txt-work__item {
  display: flex;
  align-items: start;
}
.project__slider .slide .project__txt-work__item span {
  font-size: 16px;
  font-weight: 400;
  line-height: 19px;
}
.project__slider .slide .project__txt-work__item > img {
  margin-right: 16px;
}
.project__slider .slide .project__txt-review {
  display: flex;
}
.project__slider .slide .project__txt-review img {
  margin-right: 16px;
}
.project__btn {
  width: 110px;
  margin: 0 auto;
  padding: 44px 0 0 0;
}
.project__btn li {
  height: 10px;
}
.project__btn .slider__dots {
  border: 2px solid #ffbb01;
  background: rgba(255, 187, 1, 0);
  width: 12px;
  height: 12px;
  padding: 0;
  border-radius: 50px;
  box-shadow: none;
}
@media screen and (max-width: 1003px) {
  .slide > div {
    width: 100%;
  }
}
@media (max-width: 1003px) and (min-width: 651px) {
  .project__txt-work .project__txt-work__item:nth-child(1) {
    margin-bottom: 20px;
  }
}
@media (max-width: 852px) and (min-width: 651px) {
  .project__img {
    width: 53%;
    height: 60%;
  }
}
@media screen and (max-width: 852px) {
  .slide > div {
    width: 100%;
}

.project__txt-work {
  flex-wrap: wrap;
}
    }
@media screen and (max-width: 650px) {
  .slide > .flex_space {
    flex-direction: column;
  }
}
@media (max-width: 650px) and (min-width: 461px) {
  .project__img {
    margin-bottom: 20px;
  }
  .project__txt-review {
    justify-content: start;
  }
}
@media screen and (max-width: 460px) {
  .project__img {
    margin: 0;
    width: 250px;
    height: 198px;
  }
  .project h3 {
    font-size: 18px;
    font-weight: 700;
    line-height: 150%;
    margin: 46px 0 0 0;
  }
  .project__txt-work {
    flex-direction: column;
    margin: 40px 0 33px 0;
  }
  .project__txt-work__item {
    justify-content: start;
  }
  .project__txt-work .project__txt-work__item:nth-child(1) {
    margin: 0 0 33px 0;
  }
  .project .carousel-indicators {
    margin: 37px auto 0 auto;
  }
  .project .carousel-indicators .carousel-indicator {
    width: 12px;
    height: 12px;
  }
}
  </style>
      `,
    },
    {
      type: 'html',
      content: `
      <div class="slide">
      <div class="flex_space">
          <img class="project__img" loading="lazy" src="../images/webp/project-img.webp" alt="фото проекта">
          <div class="project__txt">
              <h3>3. Сайт строительной фирмы “Велстрой”</h3>
              <div class="project__txt-work">
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="31.91" aria-label="иконка времени">
                          <use href="../images/svg/sprite.svg#time-icon"></use>
                      </svg>
                      <div>
                          <h4>Сроки</h4>
                          <span>4 рабочих дня</span>
                      </div>
                  </div>
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="30" aria-label="иконка стоимости">
                          <use href="../images/svg/sprite.svg#Group"></use>
                      </svg>
                      <div>
                          <h4>Стоимость</h4>
                          <span>14 000 рублей</span>
                      </div>
                  </div>
              </div>
              <div class="project__txt-review flex_space">
                  <div>
                      <svg width="30" height="25.11" aria-label="иконка отзыва">
                          <use href="../images/svg/sprite.svg#feedback-icon"></use>
                      </svg>
                  </div>
                  <div>
                      <h4>Отзыв клиента</h4>
                      <p>
                          Мне понравилось работать с Артемом, потому что он все
          время был на связи и предлагал свои решения, когда мы
          заходили в тупик с дизайном. Мне нужны были
          закрывающие документы для бухгалтерии, и Артем — тот
          редкий фрилансер, у которого с документами все в
          порядке
                      </p>
                  </div>
              </div>
          </div>
      </div>
  </div>
      `,
    },
    {
      type: 'html',
      content: `
      <div class="slide">
      <div class="flex_space">
          <img class="project__img" loading="lazy" src="../images/webp/project-img.webp" alt="фото проекта">
          <div class="project__txt">
              <h3>4. Сайт строительной фирмы “Велстрой”</h3>
              <div class="project__txt-work">
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="31.91" aria-label="иконка времени">
                          <use href="../images/svg/sprite.svg#time-icon"></use>
                      </svg>
                      <div>
                          <h4>Сроки</h4>
                          <span>4 рабочих дня</span>
                      </div>
                  </div>
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="30" aria-label="иконка стоимости">
                          <use href="../images/svg/sprite.svg#Group"></use>
                      </svg>
                      <div>
                          <h4>Стоимость</h4>
                          <span>14 000 рублей</span>
                      </div>
                  </div>
              </div>
              <div class="project__txt-review flex_space">
                  <div>
                      <svg width="30" height="25.11" aria-label="иконка отзыва">
                          <use href="../images/svg/sprite.svg#feedback-icon"></use>
                      </svg>
                  </div>
                  <div>
                      <h4>Отзыв клиента</h4>
                      <p>
                          Мне понравилось работать с Артемом, потому что он все
          время был на связи и предлагал свои решения, когда мы
          заходили в тупик с дизайном. Мне нужны были
          закрывающие документы для бухгалтерии, и Артем — тот
          редкий фрилансер, у которого с документами все в
          порядке
                      </p>
                  </div>
              </div>
          </div>
      </div>
  </div>
      `,
    },
    {
      type: 'html',
      content: `
      <div class="slide">
      <div class="flex_space">
          <img class="project__img" loading="lazy" src="../images/webp/project-img.webp" alt="фото проекта">
          <div class="project__txt">
              <h3>5. Сайт строительной фирмы “Велстрой”</h3>
              <div class="project__txt-work">
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="31.91" aria-label="иконка времени">
                          <use href="../images/svg/sprite.svg#time-icon"></use>
                      </svg>
                      <div>
                          <h4>Сроки</h4>
                          <span>4 рабочих дня</span>
                      </div>
                  </div>
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="30" aria-label="иконка стоимости">
                          <use href="../images/svg/sprite.svg#Group"></use>
                      </svg>
                      <div>
                          <h4>Стоимость</h4>
                          <span>14 000 рублей</span>
                      </div>
                  </div>
              </div>
              <div class="project__txt-review flex_space">
                  <div>
                      <svg width="30" height="25.11" aria-label="иконка отзыва">
                          <use href="../images/svg/sprite.svg#feedback-icon"></use>
                      </svg>
                  </div>
                  <div>
                      <h4>Отзыв клиента</h4>
                      <p>
                          Мне понравилось работать с Артемом, потому что он все
          время был на связи и предлагал свои решения, когда мы
          заходили в тупик с дизайном. Мне нужны были
          закрывающие документы для бухгалтерии, и Артем — тот
          редкий фрилансер, у которого с документами все в
          порядке
                      </p>
                  </div>
              </div>
          </div>
      </div>
  </div>
      `,
    },
    {
      type: 'html',
      content: `
      <div class="slide">
      <div class="flex_space">
          <img class="project__img" loading="lazy" src="../images/webp/project-img.webp" alt="фото проекта">
          <div class="project__txt">
              <h3>6. Сайт строительной фирмы “Велстрой”</h3>
              <div class="project__txt-work">
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="31.91" aria-label="facebook иконка">
                          <use href="../images/svg/sprite.svg#time-icon"></use>
                      </svg>
                      <div>
                          <h4>Сроки</h4>
                          <span>4 рабочих дня</span>
                      </div>
                  </div>
                  <div class="project__txt-work__item flex_space">
                      <svg width="30" height="30" aria-label="facebook иконка">
                          <use href="../images/svg/sprite.svg#Group"></use>
                      </svg>
                      <div>
                          <h4>Стоимость</h4>
                          <span>14 000 рублей</span>
                      </div>
                  </div>
              </div>
              <div class="project__txt-review flex_space">
                  <div>
                      <svg width="30" height="25.11" aria-label="facebook иконка">
                          <use href="../images/svg/sprite.svg#feedback-icon"></use>
                      </svg>
                  </div>
                  <div>
                      <h4>Отзыв клиента</h4>
                      <p>
                          Мне понравилось работать с Артемом, потому что он все
          время был на связи и предлагал свои решения, когда мы
          заходили в тупик с дизайном. Мне нужны были
          закрывающие документы для бухгалтерии, и Артем — тот
          редкий фрилансер, у которого с документами все в
          порядке
                      </p>
                  </div>
              </div>
          </div>
      </div>
  </div>
      `,
    },
  ];

  new CarouselSession(items, 'main-carousel', 'project__carousel', {
    // autoplay: true,
    autoplayInterval: 4000,
    showIndicators: true,
    // loop: true,
    slideWidth: '100%',
    onChange: (index) => console.log('Текущий слайд:', index),
  });
});

// ====================================
// ====================================

// Тип для поддерживаемых элементов формы
type InputField = HTMLInputElement;
type TextField = HTMLTextAreaElement;
type SelectField = HTMLSelectElement;
type FormField = InputField | TextField | SelectField;
// Расширяем интерфейс Window для debug-функции
declare global {
  interface Window {
    debugClearFormStorage: () => void;
  }
}
// Конфигурация
const FORM_SELECTORS = [
  // '#login-form',
  // '#register-form',
  '#form__footer',
] as const;
const DEBOUNCE_DELAY = 300;
const STORAGE_PREFIX = 'form-auto-save::';

document.addEventListener('DOMContentLoaded', () => {
  // Дебаунс-функция с правильной типизацией
  const debounce = <T extends (...args: any[]) => void>(
    fn: T,
    delay: number,
  ) => {
    let timeoutId: number;
    return (...args: Parameters<T>) => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => fn(...args), delay);
    };
  };

  // Тип-гард для проверки input[type="checkbox|radio"]
  const isCheckableInput = (field: FormField): field is InputField => {
    return (
      field instanceof HTMLInputElement &&
      (field.type === 'checkbox' || field.type === 'radio')
    );
  };

  // Сохранение поля с правильной типизацией
  const saveField = (field: FormField, key: string) => {
    try {
      const value = isCheckableInput(field)
        ? field.checked.toString()
        : field.value;

      sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, value);
    } catch (e) {
      console.error('Ошибка сохранения данных:', e);
    }
  };

  // Восстановление состояния поля с проверкой типов
  const restoreField = (field: FormField, key: string) => {
    const savedValue = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (savedValue === null) return;

    if (isCheckableInput(field)) {
      field.checked = savedValue === 'true';
    } else {
      field.value = savedValue;
    }

    field.dispatchEvent(new Event('change', { bubbles: true }));
  };

  // Инициализация формы
  const initForm = (selector: string) => {
    const form = document.querySelector<HTMLElement>(selector);
    if (!form) return null;

    // Фильтрация полей с правильной типизацией
    const fields = Array.from(
      form.querySelectorAll<HTMLElement>(
        'input:not([type="submit"]):not([type="button"]), textarea, select',
      ),
    ).filter((el): el is FormField => {
      return (
        el instanceof HTMLInputElement ||
        el instanceof HTMLTextAreaElement ||
        el instanceof HTMLSelectElement
      );
    });

    // Обработка полей формы
    fields.forEach((field) => {
      const fieldKey = `${selector}::${field.name || field.id}`;
      restoreField(field, fieldKey);

      const debouncedSave = debounce(
        () => saveField(field, fieldKey),
        DEBOUNCE_DELAY,
      );
      field.addEventListener('input', debouncedSave);
      field.addEventListener('change', debouncedSave);
    });

    // Обработка сброса формы
    form
      .querySelector<HTMLButtonElement>('[type="reset"]')
      ?.addEventListener('click', () => {
        fields.forEach((field) => {
          const fieldKey = `${selector}::${field.name || field.id}`;
          sessionStorage.removeItem(`${STORAGE_PREFIX}${fieldKey}`);
        });
      });

    // Наблюдатель для динамических полей
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (
            node instanceof HTMLElement &&
            node.matches('input, textarea, select')
          ) {
            const field = node as FormField;
            if (!['submit', 'button'].includes(field.type)) {
              const fieldKey = `${selector}::${field.name || field.id}`;
              restoreField(field, fieldKey);

              const debouncedSave = debounce(
                () => saveField(field, fieldKey),
                DEBOUNCE_DELAY,
              );
              field.addEventListener('input', debouncedSave);
              field.addEventListener('change', debouncedSave);
            }
          }
        });
      });
    });

    observer.observe(form, { childList: true, subtree: true });

    return {
      destroy: () => observer.disconnect(),
    };
  };

  // Инициализация всех форм
  FORM_SELECTORS.forEach((selector) => initForm(selector));

  // Debug-функция
  window.debugClearFormStorage = () => {
    Object.keys(sessionStorage)
      .filter((key) => key.startsWith(STORAGE_PREFIX))
      .forEach((key) => sessionStorage.removeItem(key));
    console.log('Все сохраненные данные форм очищены');
  };
});

function saveField(
  field: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement,
  key: string,
) {
  if (
    field instanceof HTMLInputElement &&
    (field.type === 'checkbox' || field.type === 'radio')
  ) {
    sessionStorage.setItem(key, field.checked.toString());
  } else {
    sessionStorage.setItem(key, field.value);
  }
}

// ===== 🧷 Прокрутка =====

class ScrollManager {
  private static SCROLL_KEY = 'scrollPosition';
  private static DEBOUNCE_DELAY = 200;
  private debounceTimer: number | null = null;

  constructor() {
    console.log('ScrollManager инициализирован');
    this.initScrollSaving();
    this.restoreScroll();
  }

  private initScrollSaving(): void {
    window.addEventListener('scroll', () => {
      console.log('Скролл произошёл');
      if (this.debounceTimer) {
        clearTimeout(this.debounceTimer);
      }

      this.debounceTimer = window.setTimeout(() => {
        console.log('Сохраняем позицию скролла');
        sessionStorage.setItem(
          ScrollManager.SCROLL_KEY,
          window.scrollY.toString(),
        );
      }, ScrollManager.DEBOUNCE_DELAY);
    });
  }

  private restoreScroll(): void {
    const savedScroll = sessionStorage.getItem(ScrollManager.SCROLL_KEY);
    console.log('savedScroll:', savedScroll);
    if (savedScroll) {
      setTimeout(() => {
        console.log('Восстанавливаем позицию скролла:', savedScroll);
        window.scrollTo(0, parseFloat(savedScroll));
      }, 50);
    }
  }

  public clearScrollPosition(): void {
    sessionStorage.removeItem(ScrollManager.SCROLL_KEY);
  }
}
document.addEventListener('DOMContentLoaded', () => {
  const scrollManager = new ScrollManager();
});
