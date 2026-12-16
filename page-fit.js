(() => {
  'use strict';

  const contentSelector = '.scroll-scene, .couple-content, .invitation-page-content, .story-content, .celebrations-content, .functions-placeholder-content, [data-page-fit]';
  const slides = document.querySelectorAll('.slide');

  function fitPages() {
    slides.forEach((slide) => {
      const content = slide.querySelector(contentSelector);
      if (!content || slide.hidden || !content.offsetHeight || !content.offsetWidth) return;

      const slideStyle = getComputedStyle(slide);
      const safeTop = parseFloat(slideStyle.paddingTop) || 0;
      const safeRight = parseFloat(slideStyle.paddingRight) || 0;
      const safeBottom = parseFloat(slideStyle.paddingBottom) || 0;
      const safeLeft = parseFloat(slideStyle.paddingLeft) || 0;
      const usableHeight = Math.max(0, slide.clientHeight - safeTop - safeBottom);
      const usableWidth = Math.max(0, slide.clientWidth - safeLeft - safeRight);
      const venueNext = slide.querySelector('.venue-next');
      const reservedBottom = venueNext
        ? Math.max(0, slide.clientHeight - safeBottom - venueNext.offsetTop + 8)
        : 0;
      const availableHeight = Math.max(1, usableHeight - reservedBottom - 2);
      const heightScale = content.offsetHeight > usableHeight - reservedBottom
        ? availableHeight / content.offsetHeight
        : 1;
      const widthScale = Math.min(1, usableWidth / content.offsetWidth);
      const scale = Math.min(widthScale, heightScale);
      content.style.transform = scale < 1 || reservedBottom
        ? `translateY(${-reservedBottom / 2}px) scale(${scale})`
        : '';
    });
  }

  document.documentElement.classList.add('has-fit-pages');
  const resizeObserver = new ResizeObserver(fitPages);
  const visibilityObserver = new MutationObserver(fitPages);
  slides.forEach((slide) => {
    resizeObserver.observe(slide);
    const content = slide.querySelector(contentSelector);
    if (content) resizeObserver.observe(content);
    visibilityObserver.observe(slide, { attributes: true, attributeFilter: ['hidden'] });
  });
  fitPages();
})();
