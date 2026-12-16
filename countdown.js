(() => {
  'use strict';

  const clock = document.getElementById('weddingCountdown');
  const status = document.getElementById('countdownStatus');
  const target = Date.parse(clock.dataset.weddingDatetime);
  const units = ['days', 'hours', 'minutes', 'seconds'];
  const values = Object.fromEntries(units.map((unit) => [unit, clock.querySelector(`[data-unit="${unit}"]`)]));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const slide = document.getElementById('moments');
  const entrance = slide.querySelector('.countdown-entrance');
  const decor = slide.querySelector('.countdown-decor');

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    entrance.classList.toggle('is-visible', entry.isIntersecting);
    decor.classList.toggle('is-visible', entry.isIntersecting);
  }, { threshold: .05 });
  visibilityObserver.observe(slide);

  if (!Number.isFinite(target)) {
    status.textContent = 'The wedding countdown date is unavailable.';
    console.error('Invalid wedding countdown date:', clock.dataset.weddingDatetime);
    return;
  }

  function updateCountdown() {
    const remaining = Math.max(0, Math.ceil((target - Date.now()) / 1000));
    const parts = {
      days: Math.floor(remaining / 86400),
      hours: Math.floor(remaining / 3600) % 24,
      minutes: Math.floor(remaining / 60) % 60,
      seconds: remaining % 60
    };

    units.forEach((unit) => {
      const value = String(parts[unit]).padStart(2, '0');
      if (values[unit].textContent === value) return;
      const initial = values[unit].textContent === '--';
      values[unit].textContent = value;
      if (!initial && !reduceMotion.matches) {
        values[unit].animate([
          { opacity: .55, transform: 'perspective(400px) rotateX(30deg) scale(.96)', textShadow: '0 0 8px rgba(197, 164, 109, .55)' },
          { opacity: 1, transform: 'perspective(400px) rotateX(0deg) scale(1)', textShadow: '0 0 0 rgba(197, 164, 109, 0)' }
        ], { duration: 300, easing: 'ease-out' });
      }
    });

    if (remaining === 0) status.textContent = 'The big day has arrived!';
    return remaining > 0;
  }

  if (updateCountdown()) {
    const timer = window.setInterval(() => {
      if (!updateCountdown()) window.clearInterval(timer);
    }, 1000);
  }
})();
