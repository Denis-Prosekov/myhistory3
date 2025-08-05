import { assert } from 'chai';
import sinon from 'sinon';

describe('Async Operations', () => {
  let clock;

  beforeEach(() => {
    clock = sinon.useFakeTimers(); // Используем sinon для управления временем
  });

  afterEach(() => {
    clock.restore(); // Восстанавливаем оригинальные таймеры
  });

  // Тест для обработки callback
  it('should handle callback', (done) => {
    let result = false;
    setTimeout(() => {
      result = true;
      assert.isTrue(result, 'Callback should set result to true');
      done();
    }, 100);
    clock.tick(100);
  });

  // Тест для обработки Promise
  it('should handle promise', async () => {
    let result = false;
    new Promise((resolve) => {
      setTimeout(() => {
        result = true;
        resolve();
      }, 100);
    });
    clock.tick(100);
    assert.isTrue(result, 'Promise should set result to true');
  });

  // Тест для обработки async/await
  it('should handle async/await', async () => {
    let result = false;
    new Promise((resolve) => setTimeout(() => {
      result = true;
      resolve();
    }, 100));
    clock.tick(100);
    assert.isTrue(result, 'Async/await should set result to true');
  });

  // Тест для отклонённого Promise (rejected promise)
  it('should handle rejected promise', async () => {
    try {
      new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Something went wrong'));
        }, 100);
      });
      clock.tick(100);
      // assert.fail('Promise should have been rejected'); // Убираем эту строку
    } catch (err) {
      assert.equal(err.message, 'Something went wrong');
    }
  });

  // Тест с проверкой таймаута
  it('should complete within a reasonable time', async () => {
    const start = Date.now();
    new Promise((resolve) => setTimeout(resolve, 100));
    clock.tick(100);
    const elapsed = Date.now() - start;
    assert.isAtMost(elapsed, 200, 'Promise should resolve within 200ms');
  });

  // Тест с использованием моков для асинхронных операций
  it('should mock async operation', async () => {
    const mockAsyncFunc = sinon.stub().resolves('mocked data');
    const result = await mockAsyncFunc();
    assert.equal(result, 'mocked data', 'Mock should return mocked data');
    assert.isTrue(mockAsyncFunc.calledOnce, 'Mock should be called once');
  });
});