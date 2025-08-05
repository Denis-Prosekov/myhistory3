const isProduction = process?.env?.NODE_ENV === 'production';
import gulp, { src, dest } from 'gulp';
import path from 'path';
import newer from 'gulp-newer';

import { fileURLToPath } from 'url';
import { dirname } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import fs from 'fs';
import { promises as fsPromises } from 'fs';

// Пути до папок
const paths = {
  watch: {
    html: 'src/**/*.html',
    pages: 'src/html/pages/**/*.html',
    templates: 'src/html/templates/**/*.html',
    css: 'src/scss/**/*.scss',
    scss: 'src/scss/**/*.scss',
    sass: 'src/sass/**/*.sass',
    js: 'src/js/**/*.js',
    ts: 'src/ts/**/*.ts',
    images: 'src/images/**/*.{jpg,png,svg,jpeg}',
    webp: 'src/images/webp/**/*.{jpg,jpeg,png}',
    imgMin: 'src/images/img-min/**/*.{jpg,jpeg,png}',
    svg: 'src/images/svg/*.svg',
    fonts: 'src/fonts/**/*.{ttf,woff,woff2,otf}',
  },
  src: {
    pages: 'src/html/pages/**/*.html',
    templates: 'src/html/templates/**/*.html',
    html: 'src/*.html',
    css: 'src/scss/**/*.scss',
    js: 'src/js/**/*.js',
    ts: 'src/ts/**/*.ts',
    images: 'src/images/**/*.{jpg,png,svg,jpeg}',
    webp: 'src/images/webp/**/*.{jpg,jpeg,png}',
    imgMin: 'src/images/img-min/**/*.{jpg,jpeg,png}',
    svg: 'src/images/svg/*.svg',
    fonts: 'src/fonts/**/*.{ttf,woff,woff2,otf}',
  },
  dist: {
    base: 'dist',
    html: 'dist',
    pages: 'dist/html/pages',
    templates: 'dist/html/templates',
    css: 'dist/css',
    js: 'dist/js',
    ts: 'dist/ts',
    images: 'dist/images',
    originals: 'dist/images/originals',
    webp: 'dist/images/webp',
    imgMin: 'dist/images/img-min',
    svg: 'dist/images/svg',
    fonts: 'dist/fonts',
  },
};
// Создание папок
export async function create_dirs(done) {
  const dirs = [
    paths.dist.images,
    paths.dist.originals,
    paths.dist.webp,
    paths.dist.svg,
    paths.dist.fonts,
    paths.dist.css,
    paths.dist.js,
    paths.dist.ts,
    paths.dist.html,
    paths.dist.pages,
    paths.dist.templates,
    paths.dist.imgMin,
  ];

  try {
    for (const dir of dirs) {
      if (!fs.existsSync(dir)) {
        await fsPromises.mkdir(dir, { recursive: true });
        console.log(`Папка ${dir} успешно создана.`);
      } else {
        console.log(`Папка ${dir} уже существует.`);
      }
    }
    done();
  } catch (err) {
    console.error('Ошибка при создании папок:', err);
    done(err);
  }
}
// Очистка dist
export async function clean() {
  return fs.promises.rm('dist', { recursive: true, force: true });
}

// Удаление всех папок dist в src/dist и dist/dist
import { deleteAsync } from 'del';
export async function clean_nested_dist() {
  const deletedPaths = await deleteAsync(
    ['src/**/dist/**', 'src/**/dist', 'dist/**/dist/**', 'dist/**/dist'],
    { force: true },
  );

  if (deletedPaths.length > 0) {
    console.log('Удалены следующие файлы/папки:');
    deletedPaths.forEach((p) => console.log(' -', p));
  } else {
    console.log(
      'Ничего не удалено. Проверь, существуют ли эти пути и есть ли у Gulp к ним доступ.',
    );
  }

  return Promise.resolve();
}
// Удаление пустых папок
export async function removeEmptyDirs(dir) {
  const files = await fs.promises.readdir(dir);

  if (files.length === 0) {
    await fs.promises.rmdir(dir);
    console.log(`Папка ${dir} удалена.`);
    return;
  }

  await Promise.all(
    files.map(async (file) => {
      const fullPath = path.join(dir, file);
      const stat = await fs.promises.stat(fullPath);
      if (stat.isDirectory()) {
        await removeEmptyDirs(fullPath);
      }
    }),
  );

  const remaining = await fs.promises.readdir(dir);
  if (remaining.length === 0) {
    await fs.promises.rmdir(dir);
    console.log(`Папка ${dir} удалена после рекурсии.`);
  }
}

import sharp from 'sharp';
// Проверка на удаление картинок
function getAllImageFiles(dir, exts = /\.(jpe?g|png)$/i, fileList = []) {
  const files = fs.readdirSync(dir);
  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      getAllImageFiles(filePath, exts, fileList);
    } else if (exts.test(file)) {
      fileList.push(filePath);
    }
  });
  return fileList;
}
// Создаём минифицированные изображения в папке min-img
export function minify_images(done) {
  const srcPath = 'src/images/img-min';
  const distPath = 'dist/images/img-min';

  const imageFiles = getAllImageFiles(srcPath);
  if (imageFiles.length === 0) {
    console.warn('Нет изображений для минификации.');
    done();
    return;
  }

  const promises = imageFiles.map((inputPath) => {
    const relativePath = path.relative(srcPath, inputPath);
    const outputPath = path.join(distPath, relativePath);

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    let outputStat;
    try {
      outputStat = fs.statSync(outputPath);
    } catch (_) {
      outputStat = null;
    }
    const inputStat = fs.statSync(inputPath);

    if (outputStat && outputStat.mtime >= inputStat.mtime) {
      console.log(`✅ Пропущено (актуально): ${relativePath}`);
      return Promise.resolve();
    }

    console.log(`🔨 Минификация: ${relativePath}`);

    return sharp(inputPath)
      .resize(800)
      .toBuffer()
      .then((data) => {
        const ext = path.extname(inputPath).toLowerCase();
        let pipeline = sharp(data);
        if (ext === '.jpg' || ext === '.jpeg') {
          pipeline = pipeline.jpeg({ quality: 30 });
        } else if (ext === '.png') {
          pipeline = pipeline.png({ compressionLevel: 9, quality: 50 });
        }
        return pipeline.toFile(outputPath).then(() => {
          console.log(`💾 Сохранено: ${outputPath}`);
        });
      })
      .catch((err) => {
        console.error(`❌ Ошибка с файлом ${relativePath}:`, err.message);
      });
  });

  Promise.all(promises)
    .then(() => done())
    .catch(done);
}
// Очищение неиспользуемых минифицированных изображений
export async function clean_minify_images(done) {
  const srcPath = 'src/images/img-min';
  const distPath = 'dist/images/img-min';

  if (!fs.existsSync(distPath)) {
    done();
    return;
  }

  const srcFiles = new Set(
    getAllImageFiles(srcPath, /\.(jpe?g|png)$/i).map((file) =>
      path.relative(srcPath, file),
    ),
  );
  const distFiles = getAllImageFiles(distPath);

  for (const file of distFiles) {
    const relativePath = path.relative(distPath, file);
    if (!srcFiles.has(relativePath)) {
      try {
        await fs.promises.unlink(file);
        console.log(`🗑️ Удалено из dist: ${file}`);
      } catch (err) {
        console.error(`❌ Ошибка при удалении ${file}:`, err.message);
      }
    }
  }

  await removeEmptyDirs(distPath);
  done();
}

// Задача для конвертации всех изображений в WebP с сохранением оригиналов
export function convert_images(done) {
  const srcPath = 'src/images/webp';
  const distPath = 'dist/images/webp';

  const imageFiles = getAllImageFiles(srcPath);
  if (imageFiles.length === 0) {
    console.warn('Нет изображений для конвертации.');
    done();
    return;
  }

  const promises = imageFiles.map((inputPath) => {
    const relativePath = path.relative(srcPath, inputPath);
    const outputPath = path.join(
      distPath,
      relativePath.replace(/\.(jpg|jpeg|png)$/i, '.webp'),
    );

    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    let outputStat;
    try {
      outputStat = fs.statSync(outputPath);
    } catch (_) {
      outputStat = null;
    }
    const inputStat = fs.statSync(inputPath);

    if (outputStat && outputStat.mtime >= inputStat.mtime) {
      console.log(`✅ Пропущено (актуально): ${relativePath}`);
      return Promise.resolve();
    }

    console.log(`🌐 Конвертация: ${relativePath}`);

    return sharp(inputPath)
      .webp({ quality: 80 })
      .toFile(outputPath)
      .then(() => {
        console.log(`💾 Сохранено: ${outputPath}`);
      })
      .catch((err) => {
        console.error(
          `❌ Ошибка при конвертации ${relativePath}:`,
          err.message,
        );
      });
  });

  Promise.all(promises)
    .then(() => done())
    .catch(done);
}
// Очищение неиспользуемых webp в папке webp
export async function clean_deleted_webp(done) {
  const srcPath = 'src/images/webp';
  const distPath = 'dist/images/webp';

  if (!fs.existsSync(distPath)) {
    done();
    return;
  }

  const srcImageFiles = new Set(
    getAllImageFiles(srcPath, /\.(jpe?g|png)$/i).map((file) =>
      path.relative(srcPath, file).replace(/\.[^.]+$/, '.webp'),
    ),
  );
  const distImageFiles = getAllImageFiles(distPath, /\.webp$/i);

  for (const fullDistPath of distImageFiles) {
    const relativePath = path.relative(distPath, fullDistPath);
    if (!srcImageFiles.has(relativePath)) {
      try {
        await fs.promises.unlink(fullDistPath);
        console.log(`🗑️ Удалено из dist: ${fullDistPath}`);
      } catch (err) {
        console.error(`❌ Ошибка при удалении ${fullDistPath}:`, err.message);
      }
    }
  }

  await removeEmptyDirs(distPath);
  done();
}

import svgmin from 'gulp-svgmin';
import svgstore from 'gulp-svgstore';
import rename from 'gulp-rename';
// Очищение неиспользуемых img в папке originals
export async function clean_deleted_images(done) {
  const srcFiles = getAllImageFiles('src/images', /\.(jpe?g|png)$/i).map(
    (file) => path.relative('src/images', file),
  );
  const srcSet = new Set(srcFiles);

  const distFiles = getAllImageFiles(
    'dist/images/originals',
    /\.(jpe?g|png)$/i,
  );

  for (const filePath of distFiles) {
    const relativePath = path.relative('dist/images/originals', filePath);
    if (!srcSet.has(relativePath)) {
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }

  await removeEmptyDirs('dist/images/originals');
  done();
}
// Копирование svg иконок в папку svg
export function copy_svg(done) {
  // Сначала удаляем старый спрайт асинхронно
  deleteAsync('dist/images/svg/sprite.svg')
    .then(() => {
      // Затем продолжаем сборку спрайта
      return gulp
        .src('src/images/svg/*.svg') // Путь к иконкам
        .pipe(newer('dist/images/svg/sprite.svg')) // Проверка новых файлов, чтобы перезаписывать только при изменении
        .pipe(
          svgmin({
            plugins: [
              {
                name: 'preset-default',
                params: {
                  overrides: {
                    removeTitle: true,
                    cleanupIDs: true,
                    removeAttrs: {
                      attrs: 'data.*', // Удаляем все data-атрибуты
                    },
                  },
                },
              },
            ],
          }),
        )
        .pipe(svgstore({ inlineSvg: true })) // Создаём спрайт
        .pipe(rename('sprite.svg')) // Переименовываем в sprite.svg
        .pipe(gulp.dest('dist/images/svg')); // Сохраняем в нужную папку
    })
    .then(() => done()) // Сигнализируем о завершении задачи
    .catch((err) => {
      console.error('Ошибка при удалении старого спрайта:', err);
      done(err); // В случае ошибки передаем её в done
    });
}
import svgSprite from 'gulp-svg-sprite';
// Копирование оригинальных изображений в папку originals
export function copy_originals() {
  return gulp
    .src(['src/images/**/*.{jpg,jpeg,png,svg}'], {
      base: 'src/images',
    })
    .pipe(newer('dist/images/originals'))
    .pipe(gulp.dest(paths.dist.originals))
    .on('end', () =>
      console.log('Оригинальные изображения скопированы в папку originals!'),
    );
}

import * as dartSass from 'sass';
import gulpSass from 'gulp-sass';
const sassTask = gulpSass(dartSass);
import cleanCSS from 'gulp-clean-css';
import autoprefixer from 'autoprefixer';
import postcss from 'gulp-postcss';
import plumber from 'gulp-plumber';
import purgecss from 'gulp-purgecss';
import postcssNormalize from 'postcss-normalize';
// Обработка SCSS файлов
export function scss() {
  return (
    gulp
      .src('src/scss/**/*.scss')
      // .pipe(newer('dist/css/scss'))
      .pipe(
        plumber({ errorHandler: (err) => console.error('Ошибка SCSS:', err) }),
      )
      .pipe(sassTask({ sourceMap: false }).on('error', sassTask.logError))
      .pipe(postcss([autoprefixer(), postcssNormalize()]))
      .pipe(
        isProduction
          ? purgecss({
              content: ['dist/**/*.html', 'dist/**/*.js'],
              safelist: ['show', 'active', /^swiper/, /^project__/, /^slide$/],
            })
          : plumber(),
      )
      .pipe(cleanCSS({ compatibility: 'ie8', sourceMap: false }))
      .pipe(rename({ suffix: '.min' }))
      .pipe(gulp.dest('dist/css/scss'))
  );
}
// Обработка SASS файлов
export function Sass() {
  return (
    gulp
      .src('src/sass/**/*.sass')
      // .pipe(newer('dist/css/sass'))
      .pipe(
        plumber({ errorHandler: (err) => console.error('Ошибка SASS:', err) }),
      )
      .pipe(sassTask({ sourceMap: false }).on('error', sassTask.logError))
      .pipe(postcss([autoprefixer(), postcssNormalize()]))
      // .pipe(
      //   isProduction
      //     ? purgecss({
      //         content: ['dist/**/*.html', 'dist/**/*.js'],
      //         safelist: ['show', 'active', /^swiper/],
      //       })
      //     : plumber(),
      // )
      .pipe(cleanCSS({ compatibility: 'ie8', sourceMap: false }))
      .pipe(rename({ suffix: '.min' }))
      .pipe(gulp.dest('dist/css/sass'))
  );
}
// Удаление CSS файлов (SCSS)
export function clean_deleted_scss(done) {
  function getAllScssFiles(dir) {
    let results = new Set();
    const list = fs.readdirSync(dir, { withFileTypes: true });

    list.forEach((file) => {
      const filePath = path.join(dir, file.name);
      if (file.isDirectory()) {
        getAllScssFiles(filePath).forEach((subFile) => results.add(subFile));
      } else if (file.isFile() && file.name.endsWith('.scss')) {
        results.add(file.name.replace('.scss', '.min.css'));
      }
    });

    return results;
  }

  const srcCssFiles = getAllScssFiles('src/scss');

  function getDistCssFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir, { withFileTypes: true });

    list.forEach((file) => {
      const filePath = path.join(dir, file.name);
      if (file.isDirectory()) {
        results = results.concat(getDistCssFiles(filePath));
      } else if (file.isFile() && file.name.endsWith('.min.css')) {
        results.push(filePath);
      }
    });

    return results;
  }

  const distCssFiles = getDistCssFiles('dist/css/scss');

  const deletePromises = distCssFiles
    .filter((filePath) => !srcCssFiles.has(path.basename(filePath)))
    .map((filePath) => {
      // Добавляем проверку через newer
      return gulp
        .src(filePath)
        .pipe(newer({ dest: 'dist/css/scss' })) // указываем, что хотим использовать newer
        .pipe(
          fs.promises
            .unlink(filePath)
            .then(() => console.log(`Файл ${filePath} удален.`))
            .catch((err) =>
              console.error(`Ошибка при удалении ${filePath}:`, err),
            ),
        );
    });

  Promise.all(deletePromises).then(async () => {
    await removeEmptyDirs('dist/css/scss');
    done();
  });
}
// Удаление CSS файлов (SASS)
export function clean_deleted_sass(done) {
  function getAllSassFiles(dir) {
    let results = new Set();
    const list = fs.readdirSync(dir, { withFileTypes: true });

    list.forEach((file) => {
      const filePath = path.join(dir, file.name);
      if (file.isDirectory()) {
        getAllSassFiles(filePath).forEach((subFile) => results.add(subFile));
      } else if (file.isFile() && file.name.endsWith('.sass')) {
        results.add(file.name.replace('.sass', '.min.css'));
      }
    });

    return results;
  }

  const srcCssFiles = getAllSassFiles('src/sass');

  function getDistCssFiles(dir) {
    let results = [];
    const list = fs.readdirSync(dir, { withFileTypes: true });

    list.forEach((file) => {
      const filePath = path.join(dir, file.name);
      if (file.isDirectory()) {
        results = results.concat(getDistCssFiles(filePath));
      } else if (file.isFile() && file.name.endsWith('.min.css')) {
        results.push(filePath);
      }
    });

    return results;
  }

  const distCssFiles = getDistCssFiles('dist/css/sass');

  const deletePromises = distCssFiles
    .filter((filePath) => !srcCssFiles.has(path.basename(filePath)))
    .map((filePath) => {
      // Добавляем проверку через newer
      return gulp
        .src(filePath)
        .pipe(newer({ dest: 'dist/css/sass' })) // указываем, что хотим использовать newer
        .pipe(
          fs.promises
            .unlink(filePath)
            .then(() => console.log(`Файл ${filePath} удален.`))
            .catch((err) =>
              console.error(`Ошибка при удалении ${filePath}:`, err),
            ),
        );
    });

  Promise.all(deletePromises).then(async () => {
    await removeEmptyDirs('dist/css/sass');
    done();
  });
}

import prettier from 'gulp-prettier';
// Задача для форматирования кода с использованием Prettier
export function prettier_scripts() {
  return gulp
    .src(['**/*.{js,ts,css,scss}', '!node_modules/**', '!dist/**'])

    .pipe(
      prettier({ configFile: 'css__formating/.prettierrc', singleQuote: true }),
    )
    .pipe(gulp.dest((file) => file.base));
}

import babel from 'gulp-babel';
import uglify from 'gulp-uglify';
import concat from 'gulp-concat';
// Рекурсивный обход директории и сбор всех файлов
function walkDir(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      walkDir(filePath, fileList);
    } else {
      fileList.push(filePath);
    }
  }
  return fileList;
}
// Обработка JS
export function js() {
  return gulp
    .src('src/js/**/*.js', { since: gulp.lastRun('js') }) // Считываем все JS файлы из папки src/js
    .pipe(newer('dist/js'))
    .pipe(plumber()) // Защита от ошибок
    .pipe(concat('bundle.js')) // Объединяем все файлы в один
    .pipe(
      babel({
        presets: ['@babel/preset-env'], // Трансформируем код в совместимый с браузерами
      }),
    )
    .pipe(uglify()) // Минифицируем JS код
    .pipe(rename({ extname: '.min.js' })) // Переименовываем в bundle.min.js
    .pipe(gulp.dest(paths.dist.js)); // Выводим файл в папку dist/js
}
// Удаление JS файлов
export async function clean_deleted_js(done) {
  const bundlePath = path.join('dist/js', 'bundle.min.js');

  try {
    await fs.promises.access(bundlePath);
    // Если файл существует — ок
  } catch {
    // Если файла нет — логируем
    console.log('bundle.min.js отсутствует. Нечего удалять.');
  }

  await removeEmptyDirs('dist/js');
  done();
}
import replace from 'gulp-replace';
import gulpTypescript from 'gulp-typescript';
const tsProject = gulpTypescript.createProject('tsconfig.json');

// Обработка TypeScript
// для продакшена
export function ts() {
  return gulp
    .src(paths.src.ts, { since: gulp.lastRun('ts') })
    .pipe(newer('dist/ts'))
    .pipe(plumber())
    .pipe(tsProject())
    .js
    .pipe(replace(/`([^`]+)`/g, (match, p1) => {
      const minified = p1.replace(/\s+/g, ' ').trim();
      return `\`${minified}\``;
    }))
    .pipe(concat('style.js'))
    .pipe(uglify())
    .pipe(gulp.dest(paths.dist.ts));
}
// для разработки
// export function ts() {
//   return src(paths.src.ts)
//     .pipe(newer(paths.dist.ts))
//     .pipe(plumber())
//     .pipe(tsProject())
//     .pipe(dest(paths.dist.ts));
// }
// Удаление TS файлов
export async function clean_deleted_ts(done) {
  const srcFiles = walkDir('src/ts').map((file) =>
    path.relative('src/ts', file).replace(/\.[^.]+$/, '.js'),
  );

  const distFiles = walkDir('dist/ts').filter((file) => file.endsWith('.js'));

  for (const distFile of distFiles) {
    const relativePath = path.relative('dist/ts', distFile);
    if (!srcFiles.includes(relativePath)) {
      // Здесь мы добавляем проверку через newer
      const isNewer = gulp
        .src(distFile)
        .pipe(newer({ dest: 'dist/ts' })) // Сравниваем с временем изменения в dist/ts
        .pipe(gulp.dest('dist/ts')); // Возвращаем результат через newer

      if (!isNewer) {
        try {
          await fs.promises.unlink(distFile);
          console.log(`Удалён: ${distFile}`);
        } catch (err) {
          console.error(`Ошибка при удалении ${distFile}:`, err);
        }
      }
    }
  }

  await removeEmptyDirs('dist/ts');
  done();
}

import woff2 from 'woff2';
// Обработка шрифтов (ttf -> woff2)
function walkFilesByExt(dir, ext, fileList = []) {
  if (!fs.existsSync(dir)) return fileList;

  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      walkFilesByExt(fullPath, ext, fileList);
    } else if (file.endsWith(ext)) {
      fileList.push(fullPath);
    }
  }
  return fileList;
}
// Копирование + Конвертация ttf → woff2
export async function fonts() {
  try {
    const fontFiles = walkFilesByExt('src/fonts', '.ttf');

    for (const ttfPath of fontFiles) {
      const relative = path.relative('src/fonts', ttfPath);
      const woff2Path = path.join(
        'dist/fonts',
        relative.replace(/\.ttf$/, '.woff2'),
      );

      await fs.promises.mkdir(path.dirname(woff2Path), { recursive: true });

      // Используем newer для обработки только изменённых файлов
      const isNewer = gulp
        .src(ttfPath)
        .pipe(newer('dist/fonts')) // Проверяем, изменился ли файл
        .pipe(gulp.dest('dist/fonts'));

      if (isNewer) {
        const ttfBuffer = await fs.promises.readFile(ttfPath);
        const woff2Buffer = woff2.encode(ttfBuffer);
        await fs.promises.writeFile(woff2Path, woff2Buffer);

        console.log(`Сконвертирован в woff2: ${relative}`);
      }
    }
  } catch (err) {
    console.error('Ошибка при обработке шрифтов:', err);
  }
}
// Удаление fonts
export async function clean_deleted_fonts(done) {
  try {
    const srcFonts = walkFilesByExt('src/fonts', '.ttf').map((file) =>
      path.relative('src/fonts', file).replace(/\.ttf$/, '.woff2'),
    );

    const distFonts = walkFilesByExt('dist/fonts', '.woff2');

    for (const distFile of distFonts) {
      const relative = path.relative('dist/fonts', distFile);
      if (!srcFonts.includes(relative)) {
        // Добавляем проверку через newer
        const isNewer = gulp
          .src(distFile)
          .pipe(newer('dist/fonts')) // Проверяем, был ли файл изменён
          .pipe(gulp.dest('dist/fonts'));

        if (!isNewer) {
          await fs.promises.unlink(distFile);
          console.log(`Удалён устаревший шрифт: ${relative}`);
        }
      }
    }

    await removeEmptyDirs('dist/fonts');
    done();
  } catch (err) {
    console.error('Ошибка при удалении устаревших шрифтов:', err);
    done();
  }
}

// Копирование HTML
import htmlclean from 'gulp-htmlclean';
import fileInclude from 'gulp-file-include';
import through2 from 'through2';
import { minify } from 'html-minifier-terser';
// Обработка index.html
export function html() {
  return gulp
    .src('src/html/**/*.html', { base: 'src/html' })
    .pipe(newer('dist/html'))
    .pipe(plumber())
    .pipe(
      fileInclude({
        prefix: '@@',
        basepath: '@file',
      }),
    )
    .pipe(
      through2.obj(async (file, _, cb) => {
        if (file.isBuffer()) {
          try {
            const minified = await minify(file.contents.toString(), {
              collapseWhitespace: true,
              removeComments: true,
              removeRedundantAttributes: true,
              removeScriptTypeAttributes: true,
              removeStyleLinkTypeAttributes: true,
              minifyJS: true,
              minifyCSS: true,
            });
            file.contents = Buffer.from(minified);
          } catch (err) {
            console.error('HTML Minify Error:', err);
          }
        }
        cb(null, file);
      }),
    )
    .pipe(gulp.dest('dist/html'));
}
// Обработка html файлов в папке pages
export function copy_pages() {
  return gulp
    .src(paths.src.pages, { base: 'src/html/pages' })
    .pipe(newer('dist/html/pages'))
    .pipe(plumber())
    .pipe(
      fileInclude({
        prefix: '@@',
        basepath: 'src/html/templates',
      }),
    )
    .pipe(htmlclean())
    .pipe(gulp.dest(paths.dist.pages)); // Сохраняет структуру подпапок
}
// Обработка html файлов в папке templates
export function copy_templates() {
  return gulp
    .src(paths.src.templates, { base: 'src/html/templates' })
    .pipe(newer('dist/html/templates'))
    .pipe(plumber())
    .pipe(htmlclean())
    .pipe(gulp.dest(paths.dist.templates));
}
async function cleanDist(dir) {
  const srcHtmlFiles = new Set();
  const distFiles = await fs.promises.readdir(dir); // Ожидаем, что это будет директория

  // Используем walkDir для сбора всех файлов из src/html
  const srcHtmlPaths = walkDir(path.resolve('src/html'));

  // Сохраняем пути файлов из src/html в Set для быстрого поиска
  srcHtmlPaths.forEach((filePath) => {
    const relativePath = path.relative(path.resolve('src/html'), filePath);
    srcHtmlFiles.add(relativePath);
  });

  // Удаляем из dist только те файлы, которых нет в src/html
  for (const file of distFiles) {
    const fullPath = path.join(dir, file);
    const stat = await fs.promises.stat(fullPath);

    if (stat.isDirectory()) {
      await cleanDist(fullPath); // Рекурсивно проверяем папки
    } else if (file.endsWith('.html')) {
      const relativePath = path.relative(path.resolve('dist/html'), fullPath);

      // Проверяем, если файл не существует в src
      if (!srcHtmlFiles.has(relativePath)) {
        await fs.promises.unlink(fullPath); // Удаляем файл
        console.log(`Файл удалён: ${fullPath}`);
      }
    }
  }
}
// Удаление HTML файлов
export function clean_deleted_html(done) {
  const distBase = path.resolve('dist/html');

  cleanDist(distBase)
    .then(() => done()) // Завершаем задачу, вызывая done()
    .catch((err) => {
      console.error('Ошибка при очистке HTML:', err);
      done(); // Даже в случае ошибки, вызываем done
    });
}

import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';
ffmpeg.setFfmpegPath(ffmpegInstaller.path);
const srcDir = 'src/video-gif';
const distDir = 'dist/video-gif';
// Обработка видео и гиф
export function convertVideo() {
  return gulp
    .src(`${srcDir}/**/*.{mp4,gif}`, { base: srcDir })
    .pipe(plumber())
    .pipe(
      through2.obj(function (file, _, cb) {
        const ext = path.extname(file.path).toLowerCase();
        const relativePath = path.relative(file.base, file.path);
        const basename = path.basename(file.path, ext);
        const folder = path.dirname(relativePath);
        const outDir = path.join(distDir, folder);

        const outPath =
          ext === '.mp4'
            ? path.join(outDir, `${basename}.webm`)
            : path.join(outDir, `${basename}.webp`);

        fs.mkdirSync(outDir, { recursive: true });

        if (fs.existsSync(outPath)) {
          return cb(null, file);
        }

        // Добавляем проверку с newer для конвертации только изменённых файлов
        gulp
          .src(file.path)
          .pipe(newer(outDir)) // Проверяем, изменился ли файл
          .pipe(gulp.dest(outDir))
          .on('end', () => {
            ffmpeg(file.path)
              .output(outPath)
              .on('end', () => {
                console.log(
                  `✅ Конвертировано: ${relativePath} → ${path.relative(distDir, outPath)}`,
                );
                cb(null, file);
              })
              .on('error', (err) => {
                console.error(
                  `❌ Ошибка при конвертации ${relativePath}:`,
                  err.message,
                );
                cb(null, file);
              })
              .run();
          });
      }),
    );
}
// Копирование неконвертированных видео и гифок в папку originals
export function copyOriginalVideos() {
  return gulp
    .src(`${srcDir}/**/*.{mp4,gif}`, { base: srcDir })
    .pipe(plumber())
    .pipe(gulp.dest(`${distDir}/originals`)); // структура сохранится
}
// Удаление видео и гиф
export async function clean_deleted_video_gif(done) {
  const srcFiles = new Set();

  function walkDir(dir) {
    const items = fs.readdirSync(dir);
    for (const item of items) {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        walkDir(fullPath);
      } else if (/\.(mp4|gif)$/i.test(fullPath)) {
        const relative = path.relative(srcDir, fullPath).replace(/\\/g, '/');
        srcFiles.add(relative);
      }
    }
  }

  walkDir(srcDir);

  // Удаление оригиналов
  async function cleanOriginals(dir) {
    if (!fs.existsSync(dir)) return;

    const entries = fs.readdirSync(dir);
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        await cleanOriginals(fullPath);
        const remaining = fs.readdirSync(fullPath);
        if (remaining.length === 0) {
          fs.rmdirSync(fullPath);
        }
      } else {
        const relative = path
          .relative(`${distDir}/originals`, fullPath)
          .replace(/\\/g, '/');
        if (!srcFiles.has(relative)) {
          // Используем newer перед удалением
          const isNewer = gulp
            .src(fullPath)
            .pipe(newer(path.join(srcDir, relative)))
            .pipe(gulp.dest(path.join(distDir, 'originals')));

          if (!isNewer) {
            await fs.promises.unlink(fullPath);
            console.log(`🗑️ Удалён оригинал: ${relative}`);
          }
        }
      }
    }
  }

  // Удаление сконвертированных
  async function cleanConverted(dir) {
    if (!fs.existsSync(dir)) return;

    const entries = fs.readdirSync(dir);
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        await cleanConverted(fullPath);
        const remaining = fs.readdirSync(fullPath);
        if (remaining.length === 0) {
          fs.rmdirSync(fullPath);
        }
      } else if (/\.(webm|webp)$/i.test(fullPath)) {
        const relative = path.relative(distDir, fullPath).replace(/\\/g, '/');
        const base = relative.replace(/\.(webm|webp)$/, '');
        const expectedSrc = fullPath.endsWith('.webm')
          ? `${base}.mp4`
          : `${base}.gif`;

        if (!srcFiles.has(expectedSrc)) {
          await fs.promises.unlink(fullPath);
          console.log(`🗑️ Удалён сконвертированный: ${relative}`);
        }
      }
    }
  }

  await cleanOriginals(`${distDir}/originals`);
  await cleanConverted(distDir);
  await removeEmptyDirs(distDir);

  done();
}

import browserSync from 'browser-sync';
const bs = browserSync.create();
// Функция для перезагрузки браузера
function reload_browser(done) {
  bs.reload();
  done();
}
// Сервер с browser-sync
export function serve(done) {
  bs.init({
    server: {
      baseDir: 'dist',
    },
    port: 3000,
    startPath: 'html/index.html',
    notify: false,
    open: true,
  });
  done();
}

// Ватчи
export function watch_scss() {
  gulp.watch(
    paths.watch.scss,
    gulp.series(scss, clean_deleted_scss, reload_browser),
  );
}
export function watch_sass() {
  gulp.watch(
    paths.watch.sass,
    gulp.series(Sass, clean_deleted_sass, reload_browser),
  );
}
export function watch_html() {
  gulp.watch(
    paths.watch.html,
    gulp.series(html, clean_deleted_html, reload_browser),
  );
}
export function watch_pages_html() {
  gulp.watch(
    paths.watch.pages,
    gulp.series(copy_pages, clean_deleted_html, reload_browser),
  );
}
export function watch_templates_html() {
  gulp.watch(
    paths.watch.templates,
    gulp.series(copy_templates, clean_deleted_html, reload_browser),
  );
}
export function watch_js_files() {
  gulp.watch(paths.watch.js, gulp.series(js, clean_deleted_js, reload_browser));
}
export function watch_ts_files() {
  gulp.watch(paths.watch.ts, gulp.series(ts, clean_deleted_ts, reload_browser));
}
export function watch_fonts() {
  gulp.watch(
    paths.watch.fonts,
    gulp.series(fonts, clean_deleted_fonts, reload_browser),
  );
}
export const watch_images_ = () => {
  gulp.watch(
    'src/images/**/*.{jpg,jpeg,png}',
    gulp.series(
      convert_images,
      minify_images,
      copy_originals,
      clean_deleted_images,
      clean_deleted_webp,
      clean_minify_images,
      reload_browser,
    ),
  );

  // SVG иконки — в отдельной папке и логике
  gulp.watch('src/images/svg/*.svg', gulp.series(copy_svg, reload_browser));
};
export const video_gif = series(
  copyOriginalVideos,
  convertVideo,
  clean_deleted_video_gif,
  reload_browser,
);
export function watch_video_gif() {
  watch('src/video-gif/*.{mp4,gif}', series(video_gif));
}
export function clean_dist() {
  const paths = [
    'src/**/dist/**',
    'src/**/dist',
    'dist/**/dist/**',
    'dist/**/dist',
  ];
  watch(paths, series(clean_nested_dist, reload_browser));
}

import { series, parallel, watch } from 'gulp';
// Задачи для сборки
export const build = series(
  clean,
  create_dirs,
  parallel(
    html,
    copy_pages,
    copy_templates,
    copy_svg,
    scss,
    // Sass,
    // fonts,
    // video_gif,
    js,
    ts,
  ),
  minify_images,
  convert_images,
  copy_originals,
  prettier_scripts,
  // clean_deleted_video_gif,
  clean_deleted_scss,
  // clean_deleted_sass,
  clean_deleted_html,
  clean_deleted_js,
  clean_deleted_ts,
  clean_deleted_images,
  clean_deleted_webp,
  clean_minify_images,
  // clean_deleted_fonts,
  clean_nested_dist,
);

// Главная задача (сборка, сервер и отслеживание изменений)
export default series(
  build,
  serve,
  parallel(
    watch_html,
    watch_images_,
    watch_scss,
    // watch_sass,
    watch_pages_html,
    watch_templates_html,
    watch_js_files,
    watch_ts_files,
    // watch_fonts,
    // watch_video_gif,
    clean_dist,
  ),
);
