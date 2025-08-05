let slideIndex: number = 1;
showSlides(slideIndex);

function currentSlide(n: number): void {
  showSlides(slideIndex = n);
}

function showSlides(n: number): void {
  let i: number;
  const slides: HTMLCollectionOf<Element> = document.getElementsByClassName("slide");
  const dots: HTMLCollectionOf<Element> = document.getElementsByClassName("slider-dots_item");

  for (i = 0; i < slides.length; i++) {
    (slides[i] as HTMLElement).style.display = "none";
  }
  for (i = 0; i < dots.length; i++) {
    dots[i].className = dots[i].className.replace(" active", "");
  }
  (slides[slideIndex - 1] as HTMLElement).style.display = "block";
  dots[slideIndex - 1].className += " active";
}