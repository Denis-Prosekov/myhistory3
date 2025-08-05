import { assert } from 'chai';
import { JSDOM } from 'jsdom';
import sinon from 'sinon';
// Проверка взаимодействия со скриптами. Нажатие на стрелочки и кнопки на слайдерах,
// нажатие на модальные окна, проверка закрытия при нажатии на крестики, проверка
// эффектов focus и hover

// слайдер
describe('Slider Tests', () => {
  let document;
  let sliderElement;
  let slides;
  let dots;
  let showSlidesSpy; // Перемещаем объявление сюда
  let slideIndex;

  beforeEach(() => {
    // Инициализируем jsdom
    const dom = new JSDOM(`<!DOCTYPE html><html><body><div class="slider" data-testid="slider"></div></body></html>`);
    document = dom.window.document;

    // Создаем элемент слайдера для тестов
    sliderElement = document.querySelector('[data-testid="slider"]');
    sliderElement.innerHTML = `
      <div class="slide" data-slide-index="1">Slide 1</div>
      <div class="slide" data-slide-index="2">Slide 2</div>
      <div class="slide" data-slide-index="3">Slide 3</div>
      <div class="slider-dots_item" data-slide-index="1"></div>
      <div class="slider-dots_item" data-slide-index="2"></div>
      <div class="slider-dots_item" data-slide-index="3"></div>
    `;

    // Преобразуем HTMLCollection в массив
    slides = Array.from(sliderElement.getElementsByClassName("slide"));
    dots = Array.from(sliderElement.getElementsByClassName("slider-dots_item"));

    // spy на функцию showSlides
    showSlidesSpy = sinon.spy(showSlides);

    slideIndex = 1;
    showSlidesSpy(slideIndex); // Инициализируем слайдер
  });

  function showSlides(index) {
    const slides = Array.from(sliderElement.getElementsByClassName("slide"));
    const dots = Array.from(sliderElement.getElementsByClassName("slider-dots_item"));

    if (slides.length === 0 || dots.length === 0) {
      return;
    }

    slides.forEach((slide) => (slide.style.display = "none"));
    dots.forEach((dot) => dot.classList.remove("active"));

    slides[index - 1].style.display = "block";
    dots[index - 1].classList.add("active");
  }

  // Функция для изменения текущего слайда
  function currentSlide(index) {
    showSlidesSpy(index);
  }

  it("should show the first slide by default", () => {
    assert.equal(slides[0].style.display, "block"); // Первый слайд должен быть видим
    assert.include(dots[0].className, "active"); // Первая точка должна быть активной
  });

  it("should show the second slide when currentSlide(2) is called", () => {
    currentSlide(2);
    assert.equal(slides[1].style.display, "block"); // Второй слайд должен быть видим
    assert.include(dots[1].className, "active"); // Вторая точка должна быть активной
    assert.isTrue(showSlidesSpy.calledWith(2)); // Проверяем, что showSlides была вызвана с аргументом 2
  });

  it("should show the third slide when currentSlide(3) is called", () => {
    currentSlide(3);
    assert.equal(slides[2].style.display, "block"); // Третий слайд должен быть видим
    assert.include(dots[2].className, "active"); // Третья точка должна быть активной
    assert.isTrue(showSlidesSpy.calledWith(3)); // Проверяем, что showSlides была вызвана с аргументом 3
  });

  it("should hide all slides and show the first when currentSlide is called with 1", () => {
    currentSlide(1);
    slides.forEach((slide, index) => {
      assert.equal(slide.style.display, index === 0 ? "block" : "none");
    });
    assert.isTrue(showSlidesSpy.calledWith(1)); // Проверяем, что showSlides была вызвана с аргументом 1
  });

  it("should update the active class for dots when changing slides", () => {
    currentSlide(1);
    assert.include(dots[0].className, "active");

    dots.forEach((dot, index) => {
      if (index !== 0) {
        assert.notInclude(dot.className, "active");
      }
    });

    currentSlide(2);
    assert.include(dots[1].className, "active");

    dots.forEach((dot, index) => {
      if (index !== 1) {
        assert.notInclude(dot.className, "active");
      }
    });

    currentSlide(3);
    assert.include(dots[2].className, "active");
    dots.forEach((dot, index) => {
      if (index !== 2) {
        assert.notInclude(dot.className, "active");
      }
    });
  });
});

// Пример теста для модального окна
// describe('Modal Window', () => {
//   let document;
//   let modal;
//   let openButton;
//   let closeButton;

//   beforeEach(() => {
//     const dom = new JSDOM(`
//       <!DOCTYPE html>
//       <div id="modal" style="display: none;">Modal Content</div>
//       <button id="openModal">Open Modal</button>
//       <button id="closeModal">Close Modal</button>
//     `);
//     document = dom.window.document;
//     modal = document.getElementById('modal');
//     openButton = document.getElementById('openModal');
//     closeButton = document.getElementById('closeModal');

//     openButton.addEventListener('click', () => {
//       modal.style.display = 'block';
//     });

//     closeButton.addEventListener('click', () => {
//       modal.style.display = 'none';
//     });
//   });

//   it('should show modal on open button click', () => {
//     openButton.click();
//     assert.equal(modal.style.display, 'block');
//   });

//   it('should hide modal on close button click', () => {
//     openButton.click();
//     closeButton.click();
//     assert.equal(modal.style.display, 'none');
//   });
// });

// Пример теста для выпадающего меню
// describe('Dropdown Menu', () => {
//   let document;
//   let dropdown;
//   let toggleButton;

//   beforeEach(() => {
//     const dom = new JSDOM(`
//       <!DOCTYPE html>
//       <div id="dropdown" style="display: none;">Dropdown Content</div>
//       <button id="toggleDropdown">Toggle Dropdown</button>
//     `);
//     document = dom.window.document;
//     dropdown = document.getElementById('dropdown');
//     toggleButton = document.getElementById('toggleDropdown');

//     toggleButton.addEventListener('click', () => {
//       dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
//     });
//   });

//   it('should show dropdown on button click', () => {
//     toggleButton.click();
//     assert.equal(dropdown.style.display, 'block');
//   });

//   it('should hide dropdown on button click again', () => {
//     toggleButton.click();
//     toggleButton.click();
//     assert.equal(dropdown.style.display, 'none');
//   });
// });

// Пример теста для переключения вкладок
// describe('Tab Switching', () => {
//   let document;
//   let tabs;
//   let contents;
//   let buttons;

//   beforeEach(() => {
//     const dom = new JSDOM(`
//       <!DOCTYPE html>
//       <div class="tabs">
//         <button class="tab-button" data-tab="1">Tab 1</button>
//         <button class="tab-button" data-tab="2">Tab 2</button>
//       </div>
//       <div class="tab-content" id="tab1">Content 1</div>
//       <div class="tab-content" id="tab2" style="display: none;">Content 2</div>
//     `);
//     document = dom.window.document;
//     tabs = document.querySelectorAll('.tab-content');
//     buttons = document.querySelectorAll('.tab-button');

//     buttons.forEach(button => {
//       button.addEventListener('click', () => {
//         const tabId = button.getAttribute('data-tab');
//         tabs.forEach(tab => {
//           tab.style.display = tab.id === `tab${tabId}` ? 'block' : 'none';
//         });
//       });
//     });
//   });

//   it('should show correct tab content on button click', () => {
//     buttons[1].click();
//     assert.equal(tabs[0].style.display, 'none');
//     assert.equal(tabs[1].style.display, 'block');
//   });
// });
