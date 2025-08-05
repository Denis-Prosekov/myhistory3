import { assert } from 'chai';
import sinon from 'sinon';
import { fetchData } from './myModule.js'; // Правильный импорт

// Асинхронная функция, которая выбрасывает ошибку
async function asyncFunctionThatThrows() {
    throw new Error('Expected error message');
}

describe('Error Handling', () => {
    let sandbox;
    let fetchMock;

    beforeEach(() => {
        sandbox = sinon.createSandbox();
        fetchMock = sandbox.stub();
    });

    afterEach(() => {
        sandbox.restore();
    });

    // Тест для проверки обработки ошибок
    it('should handle errors correctly', async () => {
        try {
            await asyncFunctionThatThrows();
            assert.fail('Expected error was not thrown');
        } catch (error) {
            assert.equal(error.message, 'Expected error message');
        }
    });

    // Тест для обработки ошибок API (например, 404 или 500)
    it('should handle API errors (mocked)', async () => {
        // Мокаем fetch для возврата ошибки 404
        fetchMock.withArgs('https://nonexistenturl.com/404').rejects(new Error('HTTP Error: 404'));

        // Мокаем fetch для возврата ошибки 500
        fetchMock.withArgs('https://nonexistenturl.com/500').rejects(new Error('HTTP Error: 500'));

        // Проверяем, что при запросе к несуществующему URL выбрасывается ошибка 404
        try {
            await fetchData('https://nonexistenturl.com/404', fetchMock);
            assert.fail('Expected error was not thrown');
        } catch (error) {
            assert.equal(error.message, 'HTTP Error: 404');
        }

        // Проверяем, что при запросе к несуществующему URL выбрасывается ошибка 500
        try {
            await fetchData('https://nonexistenturl.com/500', fetchMock);
            assert.fail('Expected error was not thrown');
        } catch (error) {
            assert.equal(error.message, 'HTTP Error: 500');
        }
    });

    // Тест с использованием реального API (например, fetch)
    it('should handle real API errors (fetch) with mock', async () => {
        // Мокаем fetch для возврата ошибки сети
        fetchMock.returns(Promise.reject(new Error('Network error')));

        try {
            await fetchData('https://nonexistenturl.com', fetchMock);
            assert.fail('Expected error was not thrown');
        } catch (error) {
            assert.equal(error.message, 'Network error');
        }
    });

    // Тест на корректную обработку ошибок с возвратом сообщения
    it('should return a descriptive error message when API fails', async () => {
        const apiResponse = { status: 500, message: 'Internal Server Error' };
        try {
            if (apiResponse.status >= 400) {
                throw new Error(`API Error: ${apiResponse.message}`);
            }
            assert.fail('Expected error was not thrown');
        } catch (error) {
            assert.equal(error.message, 'API Error: Internal Server Error');
        }
    });
});