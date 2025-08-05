запуск: npx gulp
удаление файлов перед сборкой: npx gulp clean

импорты в scss и sass
@import 'normalize.css';
@import '../variables/variables';

подключение новый scss и sass
gulp.task('css', function() {
  return gulp.src([
      'src/scss/**/*.scss',  // Все SCSS файлы в папке scss и её подкаталогах
      'src/scss/**/*.sass',  // Все SASS файлы в папке scss и её подкаталогах
      'src/styles/**/*.scss', // Все SCSS файлы в папке styles и её подкаталогах
      'src/styles/**/*.sass', // Все SASS файлы в папке styles и её подкаталогах
      'src/partials/**/*.scss', // Все SCSS файлы в папке partials и её подкаталогах
      'src/partials/**/*.sass'  // Все SASS файлы в папке partials и её подкаталогах
    ])
    .pipe(sass().on('error', sass.logError))  // Компиляция SCSS и SASS
    .pipe(postcss([autoprefixer()]))  // Автопрефиксы
    .pipe(gulp.dest('dist/css'));  // Вывод в dist/css
});


