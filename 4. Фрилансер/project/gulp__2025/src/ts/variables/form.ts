// Функция debounce
function debounce<T extends (...args: any[]) => void>(
  func: T,
  delay: number,
): T {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return function (this: any, ...args: Parameters<T>) {
    clearTimeout(timer);
    timer = setTimeout(() => func.apply(this, args), delay);
  } as T;
}

// Декораторы debounce для полей
const debouncedValidateUsername = debounce(validateUsername, 300);
const debouncedValidatePhone = debounce(validatePhone, 300);

// Навешиваем делегирование событий на всю форму
const mainFormElement = document.querySelector('.form__footer');
if (mainFormElement) {
  mainFormElement.addEventListener('input', function (event: Event) {
    const target = event.target;

    if (
      target instanceof HTMLInputElement &&
      target.matches('#foot__username')
    ) {
      debouncedValidateUsername(target);
    } else if (
      target instanceof HTMLInputElement &&
      target.matches('#foot__phone')
    ) {
      debouncedValidatePhone(target);
    }
  });
}

// Код для проверки заполнения формы
const footerForm = document.getElementById('form__footer') as HTMLFormElement;
const submitButton = footerForm.querySelector(
  'button[type="submit"]',
) as HTMLButtonElement;

// Функция для проверки валидности всех полей
const checkFormValidity = () => {
  submitButton.disabled = !footerForm.checkValidity(); // Кнопка активна, только если форма валидна
};

// Отслеживаем ввод в полях
footerForm.addEventListener('input', checkFormValidity);
// Вызываем при загрузке, чтобы кнопка была отключена, если форма не заполнена
checkFormValidity();

// Функция для валидации username (оставляем только буквы, пробелы и дефисы)
function validateUsername(input: HTMLInputElement) {
  let value = input.value;

  // Оставляем только буквы, пробелы и дефис
  value = value.replace(/[^a-zA-Zа-яА-ЯёЁ\s-]/g, '');

  // Убираем двойные пробелы и дефисы
  value = value
    .replace(/\s{2,}/g, ' ') // Запрещаем двойные пробелы
    .replace(/-{2,}/g, '-') // Запрещаем двойные дефисы
    .trim(); // Убираем пробелы по краям

  // Первая буква заглавная (если есть хотя бы 1 символ)
  if (value.length > 0) {
    value = value.charAt(0).toUpperCase() + value.slice(1);
  }

  // Обновляем поле, если значение изменилось
  input.value = value;

  // Проверяем длину имени
  const isValidLength = value.length >= 2 && value.length <= 35;

  // Получаем элемент с сообщением об ошибке
  const errorMessage = input.parentElement?.querySelector('.error-message');
  if (errorMessage) {
    errorMessage.textContent = isValidLength
      ? ''
      : 'Введите имя от 2 до 35 символов';
  }

  // Возвращаем результат валидации
  return isValidLength;
}
// Функция для предотвращения ввода цифр в поле username
function preventNumbersInUsername(input: HTMLInputElement) {
  input.addEventListener('keydown', (e: KeyboardEvent) => {
    // Если нажатие клавиши - это цифра, отменяем его
    if (/\d/.test(e.key)) {
      e.preventDefault();
    }
  });
}
// Добавляем обработчик для поля username
const usernameInput = document.getElementById(
  'foot__username',
) as HTMLInputElement;
if (usernameInput) {
  preventNumbersInUsername(usernameInput);
  usernameInput.addEventListener('input', () =>
    validateUsername(usernameInput),
  );
}

// Функция для валидации номера телефона
function validatePhone(input: HTMLInputElement) {
  // Убираем все символы, кроме цифр и "+"
  let value = input.value.replace(/[^0-9+]/g, '');

  // Если номер не начинается с "+", добавляем его
  if (!value.startsWith('+')) {
    value = '+' + value.replace(/^\+/, '');
  }

  input.value = value;

  const isValid = /^(?:\+7|8)\d{10}$/.test(value); // Упрощенный шаблон

  const errorMessage = input.parentElement?.querySelector('.error-message');
  if (errorMessage) {
    errorMessage.textContent = isValid ? '' : 'Некорректный номер телефона';
  }
  return isValid;
  /* Форматирование для России (+7 XXX XXX XX XX)
    if (target.value.startsWith('+7')) {
      const digits = target.value.replace(/\D/g, '').slice(1); // Все цифры после "+7"
      let formatted = '+7';

      if (digits.length > 0) formatted += ' ' + digits.slice(0, 3);
      if (digits.length > 3) formatted += ' ' + digits.slice(3, 6);
      if (digits.length > 6) formatted += ' ' + digits.slice(6, 8);
      if (digits.length > 8) formatted += ' ' + digits.slice(8, 10);

      target.value = formatted;
    }
    */
}
// Функция для предотвращения удаления "+"
function preventPlusDeletion(input: HTMLInputElement) {
  input.addEventListener('keydown', (e: KeyboardEvent) => {
    if (
      input.selectionStart === 0 &&
      (e.key === 'Backspace' || e.key === 'Delete')
    ) {
      e.preventDefault();
    }
  });
}
// Добавляем обработчик для поля phone
const phoneInput = document.getElementById('foot__phone') as HTMLInputElement;
if (phoneInput) {
  phoneInput.addEventListener('input', () => {
    validatePhone(phoneInput);
  });
}

// Функция для восстановления значения из sessionStorage
function restoreValue(
  key: string,
  element: HTMLInputElement | HTMLSelectElement,
) {
  const savedValue = sessionStorage.getItem(key);
  if (savedValue) {
    element.value = savedValue;
  }
}

// Код для обработки отправки формы и сброса
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById(
    'form__footer',
  ) as HTMLFormElement | null;
  if (!form) return;

  // Добавляем honeypot в форму (в HTML)
  const honeypot = document.createElement('input');
  honeypot.type = 'text';
  honeypot.name = 'secret';
  honeypot.style.display = 'none';
  honeypot.tabIndex = -1;
  honeypot.autocomplete = 'off';
  form.appendChild(honeypot);

  // Переменная для блокировки повторных отправок
  let isSubmitting = false;

  form.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault();

    // Проверка на бота (если заполнено скрытое поле)
    if (honeypot.value) {
      console.log('Обнаружен бот');
      return;
    }

    // Блокируем повторную отправку
    if (isSubmitting) return;
    isSubmitting = true;

    // Получаем основные поля формы
    const usernameInput =
      form.querySelector<HTMLInputElement>('#foot__username');
    const phoneInput = form.querySelector<HTMLInputElement>('#foot__phone');
    const submitBtn = form.querySelector<HTMLButtonElement>(
      'button[type="submit"]',
    );

    // Проверка наличия всех элементов
    if (!usernameInput || !phoneInput || !submitBtn) {
      console.error('Не найдены все элементы формы');
      isSubmitting = false;
      return;
    }

    // Проверка валидации телефона
    if (!phoneInput.checkValidity()) {
      alert('Номер телефона неверен!');
      isSubmitting = false;
      return;
    }

    try {
      // Собираем данные формы
      const formData = {
        username: usernameInput.value,
        phone: phoneInput.value,
      };

      // Имитация отправки на сервер (для портфолио)
      const response = await fetch(
        'https://jsonplaceholder.typicode.com/posts',
        {
          method: 'POST',
          body: JSON.stringify(formData),
          headers: {
            'Content-type': 'application/json; charset=UTF-8',
          },
        },
      );

      if (!response.ok) throw new Error('Ошибка сервера');

      const data = await response.json();
      console.log('Успешная отправка:', data);

      // Сбрасываем форму
      form.reset();

      // Показываем пользователю успешное сообщение
      alert('Форма успешно отправлена! ID: ' + data.id);

      // Возвращаем фокус на кнопку
      submitBtn.focus();
    } catch (error) {
      console.error('Ошибка при отправке:', error);
      alert('Произошла ошибка, попробуйте позже');
    } finally {
      // Разблокируем кнопку через 3 секунды
      setTimeout(() => {
        isSubmitting = false;
      }, 3000);
    }
  });
});
