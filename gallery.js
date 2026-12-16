(() => {
  'use strict';

  const slide = document.getElementById('celebration-gallery');
  const grid = slide.querySelector('.gallery-grid');
  const observer = new IntersectionObserver(([entry]) => {
    grid.classList.toggle('is-visible', entry.isIntersecting);
  }, { threshold: .05 });
  observer.observe(slide);
})();
