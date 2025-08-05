// Находим кнопку в хедере
const headerBtn = document.querySelector('.consultation') as HTMLButtonElement;

// Вешаем обработчик клика
if (headerBtn) {
  headerBtn.addEventListener('click', () => {
    // Находим форму по ID
    const form = document.getElementById('form__footer');

    // Плавно скроллим к ней
    if (form) {
      form.scrollIntoView({
        behavior: 'smooth', // Плавная прокрутка
      });
    } else {
      console.error('Форма не найдена!');
    }
  });
}
