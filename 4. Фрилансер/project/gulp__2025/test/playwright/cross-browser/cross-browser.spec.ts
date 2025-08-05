import { test, expect, devices } from '@playwright/test';
import fs from 'fs-extra';
import path from 'path';
import { compareImages } from './imageComparisonUtils'; // Импортируем функцию для сравнения
// кроссбраузерное сравнение на разных разрешениях
const screenSizes = [
  { width: 320, height: 480, label: '320x480' }, // мобильные устройства
  { width: 375, height: 667, label: '375x667' }, // iPhone 6/7/8
  { width: 768, height: 1024, label: '768x1024' }, // планшеты
  { width: 1024, height: 768, label: '1024x768' }, // обычный ноутбук
  { width: 1280, height: 800, label: '1280x800' }, // стандартный экран ноутбука
  { width: 1366, height: 768, label: '1366x768' }, // ноутбуки с разрешением 1366x768
  { width: 1920, height: 1080, label: '1920x1080' }, // Full HD
  { width: 2560, height: 1440, label: '2560x1440' }, // 2K
  { width: 3840, height: 2160, label: '3840x2160' }, // 4K
];

const browsersToTest = ['chrome', 'firefox', 'edge', 'safari', 'opera', 'ie'];

async function ensureDirectoryExists(dirPath: string) {
  if (!(await fs.pathExists(dirPath))) {
    await fs.mkdirp(dirPath);
  }
}

async function deleteOldScreenshots(directory: string) {
  try {
    const files = await fs.readdir(directory);
    for (const file of files) {
      const filePath = path.join(directory, file);
      await fs.remove(filePath); // Удаляем старые изображения
    }
  } catch (error) {
    console.error(`Failed to delete old screenshots in ${directory}:`, error);
  }
}

for (const screen of screenSizes) {
  for (const browserType of browsersToTest) {
    test.describe.parallel(`Test ${screen.label} on ${browserType}`, () => {
      test(`${screen.label} - ${browserType}`, async ({ browser }) => {
        const context = await browser.newContext({
          viewport: { width: screen.width, height: screen.height },
        });
        const page = await context.newPage();

        const deviceDir = `test/playwright/cross-browser/screenshots/${screen.label}`;
        const expectedScreenshotDir = `test/playwright/cross-browser/screenshots/${screen.label}/expected`;
        const diffScreenshotDir = `test/playwright/cross-browser/screenshots/${screen.label}/diff`;

        await ensureDirectoryExists(deviceDir);
        await ensureDirectoryExists(expectedScreenshotDir);
        await ensureDirectoryExists(diffScreenshotDir);

        const actualScreenshotPath = path.join(
          deviceDir,
          `${browserType}-actual.png`,
        );
        const expectedScreenshotPath = path.join(
          expectedScreenshotDir,
          `${browserType}-expected.png`,
        );
        const diffScreenshotPath = path.join(
          diffScreenshotDir,
          `${browserType}-diff.png`,
        );

        try {
          await deleteOldScreenshots(deviceDir); // Удаляем старые скриншоты перед запуском нового теста

          await page.goto('http://localhost:3000');
          console.log(
            `Navigated to http://localhost:3000 on ${screen.label} - ${browserType}`,
          );

          await page.screenshot({ path: actualScreenshotPath, fullPage: true });
          console.log(
            `Actual screenshot taken for ${screen.label} - ${browserType}`,
          );

          if (!(await fs.pathExists(expectedScreenshotPath))) {
            await fs.copy(actualScreenshotPath, expectedScreenshotPath);
            console.log(
              `Expected screenshot saved for ${screen.label} - ${browserType}`,
            );
          }

          const numDiffs = await compareImages(
            actualScreenshotPath,
            expectedScreenshotPath,
            diffScreenshotPath,
          );

          if (numDiffs > 0) {
            console.log(
              `Differences found for ${screen.label} - ${browserType}`,
            );
          } else {
            console.log(
              `No differences found for ${screen.label} - ${browserType}`,
            );
          }
        } catch (error) {
          console.error(
            `Error during test on ${screen.label} - ${browserType}:`,
            error,
          );
        } finally {
          await page.close();
          await context.close();
        }
      });
    });
  }
}
