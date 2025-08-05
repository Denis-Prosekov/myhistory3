import gulp from "gulp";
import sharp from "sharp";
import path from "path";
import gulpSass from "gulp-dart-sass";
import cleanCSS from "gulp-clean-css";
import gulpIf from "gulp-if";
import browserSync from "browser-sync";
import plumber from "gulp-plumber";
import babel from "gulp-babel";
import rename from "gulp-rename";
import fs from "fs";
import woff2 from "woff2";
import htmlclean from "gulp-htmlclean";
import { fileURLToPath } from "url";
import { dirname } from "path";
import postcss from "gulp-postcss";
import autoprefixer from "autoprefixer";
import { exec } from "child_process";

import * as sassCompiler from "sass";
const sass = gulpSass(sassCompiler);

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
import gulpTypescript from "gulp-typescript";
const tsProject = gulpTypescript.createProject("tsconfig.json");

const paths = {
  watch: {
    html: "src/**/*.html",
    css: "src/scss/**/*.scss",  // Уже правильный шаблон
    js: "src/js/**/*.js",
    ts: "src/ts/**/*.ts",
    images: "src/images/**/*.{jpg,png,svg}",
  },
  src: {
    html: "src/*.html",
    css: "src/scss/**/*.scss",  // Аналогично здесь
    js: "src/js/**/*.js",
    ts: "src/ts/**/*.ts",
    images: "src/images/**/*.{jpg,png,svg}",
    fonts: "src/fonts/*.ttf",
  },
  dist: {
    base: "dist",
    html: "dist",
    css: "dist/css",
    js: "dist/js",
    ts: "dist/js/ts",
    images: "dist/images",
    originals: "dist/images/originals",
    webp: "dist/images/webp",
    svg: "dist/images/svg",
    fonts: "dist/fonts",
  },
};

import { promises as fsPromises } from "fs";

gulp.task("create-dirs", (done) => {
  const dirs = [
    paths.dist.images,
    paths.dist.originals,
    paths.dist.webp,
    paths.dist.svg,
    paths.dist.fonts,
    paths.dist.css,
    paths.dist.js,
    paths.dist.ts,  // Создание директории для TypeScript
    paths.dist.html,
  ];

  const createDirPromises = dirs.map((dir) => fsPromises.mkdir(dir, { recursive: true }));

  Promise.all(createDirPromises)
    .then(() => done())
    .catch((err) => {
      console.error("Ошибка при создании папок:", err);
      done(err);
    });
});

// Очистка dist
gulp.task("clean", () => {
  return fs.promises.rm("dist", { recursive: true, force: true });
});

// Задача для конвертации всех изображений в WebP с сохранением оригиналов
gulp.task("convert-images", async (done) => {
  const imageFiles = fs.readdirSync("src/images");

  const convertPromises = imageFiles
    .filter((file) => !file.endsWith(".svg")) // Exclude SVG
    .map(async (file) => {
      const inputPath = path.join(__dirname, "src/images", file);
      const outputPath = path.join(__dirname, "dist/images/webp", file.replace(/\.[^.]+$/, ".webp"));

      try {
        await sharp(inputPath).webp({ quality: 80 }).toFile(outputPath);
        console.log(`Изображение ${file} успешно сконвертировано в WebP.`);
      } catch (err) {
        console.error(`Ошибка при обработке изображения ${file}:`, err);
      }
    });

  await Promise.all(convertPromises); // Wait for all conversions to finish
  done();
});
// Задача для копирования изображений
gulp.task("copy-images", () => {
  return gulp.src("src/images/**/*.{jpg,png,svg}")
    .pipe(gulp.dest("dist/images"))
    .pipe(browserSync.stream());
});
// Копирование оригинальных изображений в папку originals
gulp.task("copy-originals", () => {
  return gulp
    .src(["src/images/**/*.{jpg,jpeg,png}", "!src/images/**/*.svg"], { encoding: false}) // Копируем все изображения, кроме SVG
    .pipe(gulp.dest(paths.dist.originals)) // Копируем их в папку originals внутри images
    .on("end", () =>
      console.log("Оригинальные изображения скопированы в папку originals!")
    );
});
gulp.task("copy-svg", () => {
  return gulp
    .src("src/images/**/*.svg") // Копируем только SVG иконки
    .pipe(gulp.dest(paths.dist.svg)) // Копируем их в папку svg внутри images
    .on("end", () => console.log("SVG иконки скопированы в папку svg!"));
});

gulp.task("clean-deleted-images", async (done) => {
  const srcImageFiles = new Set(
    fs.readdirSync("src/images").map((file) => path.basename(file))
  );
  const distImageFiles = fs.readdirSync("dist/images/originals");

  for (const file of distImageFiles) {
    if (!srcImageFiles.has(file)) {
      const filePath = path.join(__dirname, "dist/images/originals", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});

gulp.task("clean-deleted-webp", async (done) => {
  const srcImageFiles = new Set(
    fs
      .readdirSync("src/images")
      .map((file) => path.basename(file.replace(/\.[^.]+$/, ".webp")))
  );
  const distImageFiles = fs.readdirSync("dist/images/webp");

  for (const file of distImageFiles) {
    if (!srcImageFiles.has(file)) {
      const filePath = path.join(__dirname, "dist/images/webp", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});

gulp.task("clean-deleted-svg", async (done) => {
  const srcImageFiles = new Set(
    fs.readdirSync("src/images").filter((file) => file.endsWith(".svg"))
  );
  const distImageFiles = fs.readdirSync("dist/images/svg");

  for (const file of distImageFiles) {
    if (!srcImageFiles.has(file)) {
      const filePath = path.join(__dirname, "dist/images/svg", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});

// Обработка и минификация CSS
gulp.task("css", () => {
  return gulp
    .src("src/scss/**/*.scss")
    .pipe(
      plumber({ errorHandler: (err) => console.error("SCSS ошибка:", err) })
    ) // Обработка ошибок
    .pipe(gulpSass(sassCompiler).on("error", gulpSass.logError)) // Компиляция SCSS в CSS
    .pipe(postcss([autoprefixer()])) // Добавление автопрефиксов
    .pipe(cleanCSS({ compatibility: "ie8" })) // Минификация CSS
    .pipe(rename({ suffix: ".min" })) // Переименование для минифицированных файлов
    .pipe(gulp.dest("dist/css")) // Записываем в папку dist
    .pipe(browserSync.stream()); // Обновление браузера
});

// Обработка JS
gulp.task("js", () => {
  return gulp
    .src(paths.src.js)
    .pipe(plumber())
    .pipe(babel({ presets: ["@babel/env"] }))
    .pipe(rename({ extname: ".min.js" }))
    .pipe(gulp.dest(paths.dist.js))
    .pipe(browserSync.stream());
});
// Обработка TypeScript
gulp.task("ts", () => {
  return gulp.src(paths.src.ts)
    .pipe(plumber())
    .pipe(tsProject())
    .js.pipe(gulp.dest(paths.dist.ts))
    .pipe(browserSync.stream());
});
// Удаление TS файлов
gulp.task("clean-deleted-ts", async (done) => {
  const srcTsFiles = new Set(fs.readdirSync("src/ts").map(file => path.basename(file, ".ts") + ".js"));
  const distTsFiles = fs.readdirSync("dist/js/ts");

  for (const file of distTsFiles) {
    if (!srcTsFiles.has(file) && file.endsWith('.js')) {
      const filePath = path.join(__dirname, "dist/js/ts", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});
// Удаление JS файлов
gulp.task("clean-deleted-js", async (done) => {
  const srcJsFiles = new Set(fs.readdirSync("src/js").map(file => path.basename(file, ".js") + ".min.js"));
  const distJsFiles = fs.readdirSync("dist/js");

  for (const file of distJsFiles) {
    if (!srcJsFiles.has(file) && file.endsWith('.min.js')) {
      const filePath = path.join(__dirname, "dist/js", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});

// Удаление CSS файлов
gulp.task("clean-deleted-css", async (done) => {
  const srcCssFiles = new Set(
    fs
      .readdirSync("src/scss")
      .map((file) => path.basename(file, ".scss") + ".min.css")
  );
  const distCssFiles = fs.readdirSync("dist/css");

  for (const file of distCssFiles) {
    if (!srcCssFiles.has(file) && file.endsWith(".min.css")) {
      // Проверяем, что файл имеет расширение .min.css
      const filePath = path.join(__dirname, "dist/css", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});

// Удаление JS файлов
gulp.task("clean-deleted-js", async (done) => {
  const srcJsFiles = new Set(
    fs
      .readdirSync("src/js")
      .map((file) => path.basename(file, ".js") + ".min.js")
  );
  const distJsFiles = fs.readdirSync("dist/js");

  for (const file of distJsFiles) {
    if (!srcJsFiles.has(file)) {
      const filePath = path.join(__dirname, "dist/js", file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
  done();
});
async function cleanDeletedFiles(srcDir, distDir, ext) {
  const srcFiles = new Set(
    fs.readdirSync(srcDir).map((file) => path.basename(file, ext) + ext)
  );
  const distFiles = fs.readdirSync(distDir);

  for (const file of distFiles) {
    if (!srcFiles.has(file)) {
      const filePath = path.join(__dirname, distDir, file);
      try {
        await fs.promises.unlink(filePath);
        console.log(`Файл ${filePath} удален из dist.`);
      } catch (err) {
        console.error(`Ошибка при удалении файла ${filePath}:`, err);
      }
    }
  }
}

gulp.task('clean-deleted-js', () => cleanDeletedFiles('src/js', 'dist/js', '.min.js'));
gulp.task('clean-deleted-css', () => cleanDeletedFiles('src/scss', 'dist/css', '.min.css'));
gulp.task('clean-deleted-ts', () => cleanDeletedFiles('src/ts', 'dist/js/ts', '.js'));

// Обработка шрифтов (ttf -> woff2)
gulp.task("fonts", async () => {
  const files = await fs.promises.readdir("src/fonts");
  const ttfFiles = files.filter((file) => file.endsWith('.ttf'));

  for (const file of ttfFiles) {
    const inputPath = path.join("src/fonts", file);
    const outputPath = path.join("dist/fonts", path.basename(file, ".ttf") + ".woff2");

    try {
      const ttfBuffer = await fs.promises.readFile(inputPath);
      const woff2Buffer = woff2.encode(ttfBuffer);
      await fs.promises.writeFile(outputPath, woff2Buffer);
      console.log(`Шрифт ${file} сконвертирован в woff2`);
    } catch (err) {
      console.error(`Ошибка при обработке шрифта ${file}:`, err);
    }
  }
});
// Копирование HTML
gulp.task("copyHtml", (done) => {
  const stream = gulp
    .src(paths.src.html) // Копируем HTML из src в dist
    .pipe(gulp.dest(paths.dist.html)) // Копируем в dist
    .pipe(browserSync.stream()); // Обновляем браузер

  stream.on("finish", done); // Используем "finish" для корректной сигнализации
  stream.on("error", (err) => {
    console.error("Ошибка при копировании HTML:", err);
    done(err);
  });
});

// Минификация HTML
gulp.task("minify-html", (done) => {
  const stream = gulp
    .src(paths.src.html) // Читаем HTML из папки src
    .pipe(plumber()) // Обрабатываем ошибки
    .pipe(htmlclean()) // Минифицируем HTML
    .pipe(gulp.dest(paths.dist.html)); // Записываем в dist

  stream.on("finish", done); // Используем "finish" для корректной сигнализации
  stream.on("error", (err) => {
    console.error("Ошибка при минификации HTML:", err);
    done(err);
  });
});

// Задача для наблюдения за изображениями и копирования новых
gulp.task("watch-images", (done) => {
  const watcher = gulp.watch("src/images/**/*.{jpg,png,svg}", gulp.series("copy-images"));
  
  watcher.on("add", (filePath) => {
    console.log(`Файл добавлен: ${filePath}`);
  });

  watcher.on("change", (filePath) => {
    console.log(`Файл изменен: ${filePath}`);
  });

  watcher.on("unlink", (filePath) => {
    const distPath = filePath.replace("src/images", "dist/images");
    fsPromises.unlink(distPath).then(() => {
      console.log(`Файл удален из dist: ${distPath}`);
    }).catch(err => {
      console.error(`Ошибка при удалении файла: ${err}`);
    });
  });

  done();
});

// Настройка BrowserSync
gulp.task("serve", (done) => {
  browserSync.init({
    server: {
      baseDir: "./dist",
    },
    notify: false,
    open: true,
    reloadDelay: 200,
    reloadOnRestart: true,
  });

  gulp.watch("src/scss/**/*.scss", gulp.series("css", "clean-deleted-css"));
  gulp.watch("src/js/**/*.js", gulp.series("js", "clean-deleted-js"));
  gulp.watch("src/ts/**/*.ts", gulp.series("ts", "clean-deleted-ts"));
  gulp.watch("src/*.html", gulp.series("copyHtml", "minify-html"));
  gulp.watch("src/images/**/*.{jpg,jpeg,png,svg}", gulp.series("copy-images"));
  gulp.watch('src/fonts/**/*', gulp.series('fonts')); 
  done();
});

// Применение для всех типов файлов


gulp.task("update-dependencies", (done) => {
  exec("npm update", (err, stdout, stderr) => {
    console.log(stdout);
    console.error(stderr);
    done(err);
  });
});

// Главная задача
gulp.task(
  "build",
  gulp.series(
    "clean",
    "create-dirs", // Добавляем эту задачу для создания папок
    gulp.parallel(
      "css",
      "js",
      "ts",
      "clean-deleted-ts",
      "convert-images",
      "copy-originals",
      "copy-svg",
      "fonts"
    ),
    gulp.series("copyHtml", "minify-html")
  )
);

gulp.task(
  "default",
  gulp.series(
    "build", // Выполняем сборку
    gulp.parallel("serve", "watch-images"), // Параллельно запускаем сервер и отслеживание изображений
    "update-dependencies" // Задача для обновления зависимостей (если нужно)
  )
);