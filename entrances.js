(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set();
  let layer = null;
  let sparkleFrame = null;

  function clearEffects() {
    if (sparkleFrame !== null) window.cancelAnimationFrame(sparkleFrame);
    sparkleFrame = null;
    animations.forEach((animation) => animation.cancel());
    animations.clear();
    if (layer) layer.remove();
    layer = null;
  }

  function animate(element, frames, options, temporary = false) {
    const animation = element.animate(frames, { fill: 'both', ...options });
    animations.add(animation);
    const finish = () => {
      animation.onfinish = null;
      animation.oncancel = null;
      animations.delete(animation);
      animation.cancel();
      if (temporary) {
        const parent = element.parentElement;
        element.remove();
        if (parent && !parent.childElementCount) parent.remove();
      }
    };
    animation.onfinish = finish;
    animation.oncancel = finish;
  }

  function effectLayer(slide) {
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'entrance-effects';
      layer.setAttribute('aria-hidden', 'true');
      slide.appendChild(layer);
    }
    return layer;
  }

  function wash(slide, className, frames, duration) {
    const element = document.createElement('span');
    element.className = className;
    effectLayer(slide).appendChild(element);
    animate(element, frames, { duration, easing: 'ease-in-out' }, true);
  }

  function particle(slide, x, y, dx, dy, size, delay, duration, sparkle, rose = false) {
    const dot = document.createElement('span');
    dot.className = 'entrance-particle' + (sparkle ? ' entrance-particle--sparkle' : '') + (rose ? ' entrance-particle--rose' : '');
    dot.style.left = x + '%';
    dot.style.top = y + '%';
    dot.style.setProperty('--particle-size', size + 'px');
    effectLayer(slide).appendChild(dot);
    animate(dot, [
      { opacity: 0, transform: 'translate(0, 0) scale(.5)' },
      { opacity: .8, offset: .3 },
      { opacity: 0, transform: `translate(${dx}px, ${dy}px) scale(.8)` }
    ], { duration, delay, easing: 'ease-out' }, true);
  }

  function dust(slide, count, duration, rose = false) {
    for (let i = 0; i < count; i++) {
      particle(slide, 14 + (i * 37) % 72, 15 + (i * 29) % 68,
        (i % 3 - 1) * 9, -12 - i % 12, 2 + i % 3, (i % 5) * 70, duration, i % 3 === 0, rose);
    }
  }

  function reveal(element, delay = 0) {
    animate(element, [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], { duration: 850, delay, easing: 'ease-out' });
  }

  function enter(page) {
    clearEffects();
    if (reduceMotion.matches) return;
    const slide = document.getElementById(page);
    if (!slide) return;

    switch (page) {
      case 'welcome':
        if (document.body.classList.contains('is-open')) reveal(slide.querySelector('.invitation-copy'));
        break;
      case 'couple':
        reveal(slide.querySelector('#coupleHeading'));
        animate(slide.querySelector('.couple-names'), [
          { opacity: 0, transform: 'translateY(8px)', letterSpacing: '.08em', textShadow: '0 0 12px rgba(198, 161, 91, .6)' },
          { opacity: 1, transform: 'translateY(0)', letterSpacing: 'normal', textShadow: '0 0 0 rgba(198, 161, 91, 0)' }
        ], { duration: 1200, easing: 'ease-out' });
        dust(slide, 12, 1250);
        break;
      case 'invitation':
        wash(slide, 'entrance-wash', [{ opacity: 0 }, { opacity: .8, offset: .45 }, { opacity: 0 }], 1500);
        [slide.querySelector('h2'), slide.querySelector('.invitation-card__names'), slide.querySelector('.invitation-card__message')]
          .forEach((element, index) => reveal(element, index * 120));
        slide.querySelectorAll('.invitation-name').forEach((element, index) => {
          animate(element, [
            { opacity: 0, transform: `translateX(${index === 0 ? -20 : 20}px)` },
            { opacity: 1, transform: 'translateX(0)' }
          ], { duration: 1050, delay: 120, easing: 'ease-out' });
        });
        sparkleFrame = window.requestAnimationFrame(() => {
          sparkleFrame = null;
          const bounds = slide.getBoundingClientRect();
          const amp = slide.querySelector('.invitation-card__amp').getBoundingClientRect();
          const x = (amp.left + amp.width / 2 - bounds.left) / bounds.width * 100;
          const y = (amp.top + amp.height / 2 - bounds.top) / bounds.height * 100;
          for (let i = 0; i < 8; i++) {
            const angle = 2 * Math.PI * i / 8;
            particle(slide, x, y, Math.cos(angle) * 20, Math.sin(angle) * 20, 3 + i % 2, 200 + i * 35, 1000, true);
          }
        });
        dust(slide, 14, 1350);
        break;
      case 'story':
        animate(slide, [
          { opacity: 0, transform: 'scale(1.05)' },
          { opacity: .5, offset: .35 },
          { opacity: 0, transform: 'scale(1)' }
        ], { duration: 1400, easing: 'ease-out', pseudoElement: '::before' });
        animate(slide.querySelector('.story-layout'), [
          { opacity: 0, transform: 'scale(.98)' },
          { opacity: 1, transform: 'scale(1)' }
        ], { duration: 1000, easing: 'ease-out' });
        slide.querySelectorAll('.couple-ornament').forEach((element) => {
          animate(element, [{ opacity: 0 }, { opacity: getComputedStyle(element).opacity }], { duration: 1200, easing: 'ease-out' });
        });
        slide.querySelectorAll('.story-timeline li').forEach((element, index) => {
          animate(element, [{ opacity: 0, transform: 'translateX(-10px)' }, { opacity: 1, transform: 'translateX(0)' }],
            { duration: 800, delay: index * 150, easing: 'ease-out' });
        });
        dust(slide, 12, 1300, true);
        break;
      case 'functions':
        wash(slide, 'entrance-sheen', [
          { opacity: 0, transform: 'translateX(-80%)' },
          { opacity: .8, offset: .4 },
          { opacity: 0, transform: 'translateX(80%)' }
        ], 1500);
        reveal(slide.querySelector('#functionsHeading'));
        slide.querySelectorAll('.event-card').forEach((element, index) => {
          animate(element, [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'translateY(0)' }
          ], { duration: 750, delay: index * 90, easing: 'ease-out' });
        });
        dust(slide, 16, 1350);
        break;
      case 'moments':
        animate(slide.querySelector('.countdown-clock'), [
          { opacity: .45, transform: 'scale(.96)', filter: 'drop-shadow(0 0 8px rgba(198, 161, 91, .6))' },
          { opacity: 1, transform: 'scale(1)', filter: 'drop-shadow(0 0 0 rgba(198, 161, 91, 0))' }
        ], { duration: 1000, easing: 'ease-out' });
        slide.querySelectorAll('.countdown-value').forEach((element, index) => {
          animate(element, [
            { opacity: .5, transform: 'perspective(400px) rotateX(25deg)', textShadow: '0 0 8px rgba(197, 164, 109, .55)' },
            { opacity: 1, transform: 'perspective(400px) rotateX(0deg)', textShadow: '0 0 0 rgba(197, 164, 109, 0)' }
          ], { duration: 700, delay: index * 70, easing: 'ease-out' });
        });
        break;
      case 'celebration-gallery': {
        const distance = Math.min(slide.clientWidth, slide.clientHeight) * .22;
        for (let i = 0; i < 24; i++) {
          const angle = 2 * Math.PI * i / 24;
          const travel = distance * (.55 + (i % 4) * .15);
          particle(slide, 50, 50, Math.cos(angle) * travel, Math.sin(angle) * travel,
            2 + i % 3, (i % 4) * 45, 1150 + (i % 3) * 100, i % 2 === 0);
        }
        sparkleFrame = window.requestAnimationFrame(() => {
          sparkleFrame = null;
          const bounds = slide.getBoundingClientRect();
          slide.querySelectorAll('.gallery-card').forEach((card, index) => {
            const rect = card.getBoundingClientRect();
            const x = (rect.right - bounds.left - 10) / bounds.width * 100;
            const y = (rect.top - bounds.top + 10) / bounds.height * 100;
            particle(slide, x, y, 4, -5, 4, index * 80, 1050, true);
            particle(slide, x - rect.width / bounds.width * 85, y + rect.height / bounds.height * 80,
              -3, 5, 3, index * 80 + 100, 1050, true);
          });
        });
        break;
      }
      case 'venue':
        animate(slide.querySelector('#venueHeading'), [
          { opacity: 0, transform: 'translateY(-12px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 900, easing: 'ease-out' });
        reveal(slide.querySelector('.venue-information'), 120);
        animate(slide.querySelector('.venue-map'), [
          { opacity: 0, transform: 'scale(.96)' },
          { opacity: 1, transform: 'scale(1)' }
        ], { duration: 1000, delay: 160, easing: 'ease-out' });
        dust(slide, 12, 1250);
        break;
      case 'dress-code':
        reveal(slide.querySelector('#dressHeading'));
        slide.querySelectorAll('.dress-card').forEach((element, index) => {
          animate(element, [
            { opacity: 0, transform: `translateX(${index === 0 ? -24 : 24}px)` },
            { opacity: 1, transform: 'translateX(0)' }
          ], { duration: 900, delay: 120 + index * 160, easing: 'ease-out' });
        });
        reveal(slide.querySelector('.dress-palette'), 300);
        dust(slide, 12, 1250);
        break;
      case 'page-10':
        reveal(slide.querySelector('#page10Heading'));
        slide.querySelectorAll('.album-frame').forEach((element, index) => {
          const start = index === 0 ? 'translateX(-24px)' :
            index === 1 ? 'translateX(24px)' : 'translateY(20px)';
          animate(element, [
            { opacity: 0, transform: start },
            { opacity: 1, transform: index < 2 ? 'translateX(0)' : 'translateY(0)' }
          ], { duration: 900, delay: 120 + index * 120, easing: 'ease-out' });
        });
        dust(slide, 12, 1250);
        break;
      case 'page-11':
        reveal(slide.querySelector('#shareHeading'));
        reveal(slide.querySelector('.share-upload'), 140);
        dust(slide, 10, 1250);
        break;
    }
  }

  document.addEventListener('invitation-page-enter', (event) => enter(event.detail.page));
  reduceMotion.addEventListener('change', () => { if (reduceMotion.matches) clearEffects(); });
  enter(window.location.hash.slice(1) || 'welcome');
})();
