import { test, expect, Response } from '@playwright/test';

test.describe('Performance Testing', () => {
  test('Extended Performance testing', async ({ page }) => {
    await page.goto('http://localhost:3000/');

    await page.waitForLoadState('networkidle');

    const navigationTiming = JSON.parse(
      await page.evaluate(() =>
        JSON.stringify(performance.getEntriesByType('navigation')[0]),
      ),
    );

    const timeToFirstByte =
      navigationTiming.responseStart - navigationTiming.requestStart;
    const timeToFirstContentfulPaint =
      navigationTiming.domContentLoadedEventEnd - navigationTiming.startTime;
    const totalLoadTime =
      navigationTiming.loadEventEnd - navigationTiming.startTime;
    const firstInteractive =
      navigationTiming.domInteractive - navigationTiming.startTime;

    const clsScore = await page.evaluate(() => {
      return new Promise<number>((resolve) => {
        let cls = 0;

        const observer = new PerformanceObserver((entryList) => {
          for (const entry of entryList.getEntries() as unknown as PerformanceEntry[]) {
            if ('value' in entry && 'hadRecentInput' in entry) {
              const shiftEntry = entry as any;
              if (!shiftEntry.hadRecentInput) {
                cls += shiftEntry.value;
              }
            }
          }
        });

        observer.observe({ type: 'layout-shift', buffered: true });

        setTimeout(() => {
          observer.disconnect();
          resolve(cls);
        }, 3000);
      });
    });

    const pageSize = await page.evaluate(
      () => document.documentElement.innerHTML.length,
    );
    const numberOfRequests = await page.evaluate(
      () => performance.getEntriesByType('resource').length,
    );

    const jsExecutionTime = await page.evaluate(() => {
      const start = performance.now();
      for (let i = 0; i < 10000; i++) {
        JSON.parse(JSON.stringify({ test: i }));
      }
      const end = performance.now();
      return end - start;
    });

    console.log('Time to First Byte:', timeToFirstByte, 'ms');
    console.log(
      'Time to First Contentful Paint:',
      timeToFirstContentfulPaint,
      'ms',
    );
    console.log('Total Load Time:', totalLoadTime, 'ms');
    console.log('First Interactive:', firstInteractive, 'ms');
    console.log('Page size:', pageSize, 'bytes');
    console.log('Number of requests:', numberOfRequests);
    console.log('JavaScript execution time:', jsExecutionTime, 'ms');
    console.log('CLS score:', clsScore);
  });
});
