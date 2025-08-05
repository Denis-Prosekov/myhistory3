import { assert } from 'chai';
import { performance } from 'perf_hooks';

async function asyncFunction() {
  return new Promise((resolve) => {
    setTimeout(resolve, 500);
  });
}

async function measureExecutionTime(func, timeout = 1000) {
  const start = performance.now();
  await func();
  const end = performance.now();
  const executionTime = end - start;
  return { executionTime, timeout };
}

it('should execute within a reasonable time', async function() {
  const { executionTime, timeout } = await measureExecutionTime(asyncFunction, this.timeout()); // Получаем таймаут из mocha

  assert.isBelow(executionTime, timeout, `Function took ${executionTime.toFixed(2)}ms to execute, which exceeds the timeout of ${timeout}ms`);
});