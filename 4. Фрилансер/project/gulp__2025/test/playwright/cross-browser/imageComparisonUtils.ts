import fs from 'fs';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import * as path from 'path';

// Функция для сравнения изображений с использованием pixelmatch
export const compareImages = async (
  imgPath1: string,
  imgPath2: string,
  outputDiffPath: string,
  threshold: number = 0.1, // Настроиваемый порог для различий
) => {
  try {
    // Чтение изображений
    const img1 = PNG.sync.read(fs.readFileSync(imgPath1));
    const img2 = PNG.sync.read(fs.readFileSync(imgPath2));

    // Проверка на совпадение размеров
    if (img1.width !== img2.width || img1.height !== img2.height) {
      throw new Error(
        `Размеры изображений не совпадают: ${img1.width}x${img1.height} vs ${img2.width}x${img2.height}`,
      );
    }

    // Логирование размеров изображений
    console.log(`Image 1 size: ${img1.width}x${img1.height}`);
    console.log(`Image 2 size: ${img2.width}x${img2.height}`);

    // Создание объекта для хранения диффа
    const { width, height } = img1;
    const diff = new PNG({ width, height });

    // Сравнение изображений с использованием pixelmatch
    const numDiffPixels = pixelmatch(
      img1.data,
      img2.data,
      diff.data,
      width,
      height,
      { threshold },
    );

    // Логирование результата сравнения
    const diffPercentage = (numDiffPixels / (width * height)) * 100;
    console.log(`Number of different pixels: ${numDiffPixels}`);
    console.log(`Difference: ${diffPercentage.toFixed(2)}%`);

    // Запись диффа в файл
    const dir = path.dirname(outputDiffPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(outputDiffPath, PNG.sync.write(diff));
    console.log(`Diff screenshot created at ${outputDiffPath}`);

    // Возврат количества различных пикселей
    return numDiffPixels;
  } catch (error) {
    console.error(`Error comparing images: ${error.message}`);
    return 0; // Если произошла ошибка, возвращаем 0
  }
};

// Функция для удаления старых диффов в указанной директории
const deleteOldDiffs = (diffDir: string) => {
  fs.readdirSync(diffDir).forEach((file) => {
    const filePath = path.join(diffDir, file);
    if (fs.lstatSync(filePath).isFile()) {
      fs.unlinkSync(filePath);
    }
  });
};
