import { assert } from 'chai';
import sinon from 'sinon';
// API используется при вводе и выводе данных, например, получение информации 
// из базы данных, из массивов (ввод), затем отправка данных из формы на сервер, 
// данные о покупке, в основном это всё связано с отправкой данных на сервер

// Пример API для тестирования
const api = {
  // Отправка формы обратной связи
  submitContactForm: (formData) => {
    return Promise.resolve({ success: true, message: 'Form submitted successfully' });
  },

  // Другие функции, которые можно добавить в будущем:
  
  // Получение данных с фильтрами
  // fetchData: (filters) => {
  //   return Promise.resolve({ data: 'filteredData' });
  // },

  // Создание новых данных
  // createData: (data) => {
  //   return Promise.resolve({ success: true, id: 1 });
  // },

  // Обновление существующих данных
  // updateData: (data) => {
  //   return Promise.resolve({ success: true });
  // },

  // Удаление данных
  // deleteData: (id) => {
  //   return Promise.resolve({ success: true });
  // },

  // Вход в систему
  // login: (credentials) => {
  //   return Promise.resolve({ success: true, token: 'abc123' });
  // },

  // Регистрация нового пользователя
  // register: (newUser) => {
  //   return Promise.resolve({ success: true, id: 1 });
  // },

  // Выход из системы
  // logout: () => {
  //   return Promise.resolve({ success: true });
  // },

  // Дополнительные функции для будущего тестирования:
  
  // Получение списка всех товаров
  // getAllProducts: () => {
  //   return Promise.resolve({ data: 'allProducts' });
  // },

  // Получение информации о конкретном товаре
  // getProductById: (id) => {
  //   return Promise.resolve({ data: `product_${id}` });
  // },

  // Добавление нового товара
  // addProduct: (product) => {
  //   return Promise.resolve({ success: true, id: 1 });
  // },

  // Обновление информации о товаре
  // updateProduct: (id, product) => {
  //   return Promise.resolve({ success: true });
  // },

  // Удаление товара
  // deleteProduct: (id) => {
  //   return Promise.resolve({ success: true });
  // },

  // Поиск товаров по ключевому слову
  // searchProducts: (keyword) => {
  //   return Promise.resolve({ data: 'searchResults' });
  // },

  // Получение списка категорий
  // getCategories: () => {
  //   return Promise.resolve({ data: 'categories' });
  // },

  // Фильтрация товаров по категории
  // filterProductsByCategory: (category) => {
  //   return Promise.resolve({ data: 'filteredByCategory' });
  // }
};

describe('API tests', () => {
  // Тест для проверки отправки формы обратной связи
  it('should submit contact form correctly', async () => {
    const formData = {
      name: 'Test User',
      email: 'testuser@example.com',
      message: 'This is a test message'
    };

    const apiCall = sinon.stub(api, 'submitContactForm').resolves({ success: true, message: 'Form submitted successfully' });

    const response = await api.submitContactForm(formData);
    assert.isTrue(apiCall.calledOnce);
    assert.deepEqual(response, { success: true, message: 'Form submitted successfully' });

    apiCall.restore();
  });

  // Другие тесты, которые можно добавить в будущем:

  // Тест для получения данных с фильтрами
  // it('should call API endpoint with filter correctly', async () => {
  //   const apiCall = sinon.stub(api, 'fetchData').resolves({ data: 'filteredData' });

  //   const response = await api.fetchData({ filter: 'category', value: 'news' });
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { data: 'filteredData' });

  //   apiCall.restore();
  // });

  // Тест для создания данных
  // it('should create data correctly', async () => {
  //   const apiCall = sinon.stub(api, 'createData').resolves({ success: true, id: 1 });

  //   const response = await api.createData({ title: 'New Article', content: 'Content of the article' });
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { success: true, id: 1 });

  //   apiCall.restore();
  // });

  // Тест для обновления данных
  // it('should update data correctly', async () => {
  //   const apiCall = sinon.stub(api, 'updateData').resolves({ success: true });

  //   const response = await api.updateData({ id: 1, title: 'Updated Title' });
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { success: true });

  //   apiCall.restore();
  // });

  // Тест для удаления данных
  // it('should delete data correctly', async () => {
  //   const apiCall = sinon.stub(api, 'deleteData').resolves({ success: true });

  //   const response = await api.deleteData(1);
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { success: true });

  //   apiCall.restore();
  // });

  // Тест для входа в систему
  // it('should login correctly', async () => {
  //   const apiCall = sinon.stub(api, 'login').resolves({ success: true, token: 'abc123' });

  //   const response = await api.login({ username: 'user', password: 'pass' });
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { success: true, token: 'abc123' });

  //   apiCall.restore();
  // });

  // Тест для регистрации нового пользователя
  // it('should register correctly', async () => {
  //   const apiCall = sinon.stub(api, 'register').resolves({ success: true, id: 1 });

  //   const response = await api.register({ username: 'newUser', password: 'newPass' });
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { success: true, id: 1 });

  //   apiCall.restore();
  // });

  // Тест для выхода из системы
  // it('should logout correctly', async () => {
  //   const apiCall = sinon.stub(api, 'logout').resolves({ success: true });

  //   const response = await api.logout();
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { success: true });

  //   apiCall.restore();
  // });

  // Тест для получения всех товаров
  // it('should get all products correctly', async () => {
  //   const apiCall = sinon.stub(api, 'getAllProducts').resolves({ data: 'allProducts' });

  //   const response = await api.getAllProducts();
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { data: 'allProducts' });

  //   apiCall.restore();
  // });

  // Тест для получения товара по id
  // it('should get product by id correctly', async () => {
  //   const apiCall = sinon.stub(api, 'getProductById').resolves({ data: 'product_1' });

  //   const response = await api.getProductById(1);
  //   assert.isTrue(apiCall.calledOnce);
  //   assert.deepEqual(response, { data: 'product_1' });

  //   apiCall.restore();
  // });

  // Добавьте другие тесты по аналогии...
});
