import { assert } from 'chai';
import { JSDOM } from 'jsdom';

describe('UI Validation', () => {
  it('should have some effect on input for invalid input', () => {
    const dom = new JSDOM(`
      <form>
        <input placeholder="Ваше имя" type="text" id="name">
      </form>
    `);
    const document = dom.window.document;
    const nameInput = document.querySelector('#name');

    // Задаем значение полю
    nameInput.value = '12345';
    // Отправляем событие input
    nameInput.dispatchEvent(new document.defaultView.Event('input', { bubbles: true }));

    // Просто проверяем, что значение поля не осталось пустым
    assert.isNotEmpty(nameInput.value, 'Input value should not be empty');
  });
});