(() => {
  'use strict';

  const body = document.body;
  const paper = document.getElementById('scrollPaper');
  const content = document.getElementById('paperContent');
  const petalLayer = document.getElementById('petals');
  const openButton = document.getElementById('openInvitation');
  const openPrompt = document.getElementById('openPrompt');
  const intro = document.getElementById('scrollIntro');
  const welcomeNext = document.getElementById('welcomeNext');
  const welcome = document.getElementById('welcome');
  const couple = document.getElementById('couple');
  const invitation = document.getElementById('invitation');
  const story = document.getElementById('story');
  const functions = document.getElementById('functions');
  const moments = document.getElementById('moments');
  const gallery = document.getElementById('celebration-gallery');
  const venue = document.getElementById('venue');
  const dressCode = document.getElementById('dress-code');
  const page10 = document.getElementById('page-10');
  const page11 = document.getElementById('page-11');
  const finalPage = document.getElementById('final-page');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let opening = false;
  let finished = false;

  content.setAttribute('aria-hidden', 'true');

  function releasePetals() {
    if (reduceMotion) return;

    const petals = document.createDocumentFragment();
    for (let i = 0; i < 22; i++) {
      const petal = document.createElement('span');
      petal.className = 'petal ' + (i % 3 === 0 ? 'petal--rose' : 'petal--cream');
      petal.style.left = (4 + Math.random() * 92) + '%';
      petal.style.setProperty('--size', (7 + Math.random() * 7) + 'px');
      petal.style.setProperty('--duration', (1.35 + Math.random() * .3) + 's');
      petal.style.setProperty('--delay', (Math.random() * .25) + 's');
      petal.style.setProperty('--rotation', (Math.random() * 360) + 'deg');
      petal.style.setProperty('--drift', (-60 + Math.random() * 120) + 'px');
      petals.appendChild(petal);
    }
    petalLayer.appendChild(petals);
    window.setTimeout(() => { petalLayer.textContent = ''; }, 1900);
  }

  function finishOpening() {
    if (finished) return;
    finished = true;
    body.classList.remove('is-loading');
    body.classList.add('is-open');
    content.removeAttribute('aria-hidden');
    openButton.hidden = true;
    intro.hidden = true;
    welcomeNext.hidden = false;
    welcome.focus({ preventScroll: true });
  }

  function openInvitation() {
    if (opening) return;
    opening = true;
    body.classList.add('is-opening');
    openButton.disabled = true;
    openPrompt.disabled = true;
    releasePetals();

    if (reduceMotion) {
      finishOpening();
      return;
    }

    const onTransitionEnd = (event) => {
      if (event.target !== paper || event.propertyName !== 'clip-path') return;
      paper.removeEventListener('transitionend', onTransitionEnd);
      window.clearTimeout(fallback);
      finishOpening();
    };
    paper.addEventListener('transitionend', onTransitionEnd);
    const fallback = window.setTimeout(() => {
      paper.removeEventListener('transitionend', onTransitionEnd);
      console.warn('Scroll transition did not finish in time.');
      finishOpening();
    }, 3500);
  }

  openButton.addEventListener('click', openInvitation);
  openPrompt.addEventListener('click', openInvitation);
  const pages = { welcome, couple, invitation, story, functions, moments, 'celebration-gallery': gallery, venue, 'dress-code': dressCode, 'page-10': page10, 'page-11': page11, 'final-page': finalPage };
  const pageOrder = ['welcome', 'couple', 'invitation', 'story', 'functions', 'moments', 'celebration-gallery', 'venue', 'dress-code', 'page-10', 'page-11', 'final-page'];
  const transitions = [
    null,
    {
      outgoing: [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }],
      incoming: [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }]
    },
    {
      outgoing: [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }],
      incoming: [{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)' }]
    },
    {
      outgoing: [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.03)', opacity: 0 }],
      incoming: [{ transform: 'scale(.92)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }]
    },
    {
      outgoing: [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }],
      incoming: [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }]
    },
    {
      outgoing: [{ transform: 'perspective(1200px) rotateY(0deg) scale(1)', opacity: 1 }, { transform: 'perspective(1200px) rotateY(-12deg) scale(.98)', opacity: 0 }],
      incoming: [{ transform: 'perspective(1200px) rotateY(12deg) scale(.98)', opacity: 0 }, { transform: 'perspective(1200px) rotateY(0deg) scale(1)', opacity: 1 }]
    },
    {
      outgoing: [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }],
      incoming: [{ transform: 'scale(.88)' }, { transform: 'scale(1)' }]
    },
    {
      outgoing: [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }],
      incoming: [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }]
    },
    {
      outgoing: [{ transform: 'translateX(0)' }, { transform: 'translateX(100%)' }],
      incoming: [{ transform: 'translateX(-100%)' }, { transform: 'translateX(0)' }]
    },
    {
      outgoing: [{ transform: 'translateX(0)' }, { transform: 'translateX(-100%)' }],
      incoming: [{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }]
    },
    {
      outgoing: [{ opacity: 1 }, { opacity: 0 }],
      incoming: [{ opacity: 0 }, { opacity: 1 }]
    },
    {
      outgoing: [{ opacity: 1 }, { opacity: 0 }],
      incoming: [{ opacity: 0 }, { opacity: 1 }]
    }
  ];
  const pageFromHash = () => pageOrder.includes(window.location.hash.slice(1)) ?
    window.location.hash.slice(1) : 'welcome';
  let currentPage = pageFromHash();
  pageOrder.forEach((name) => {
    pages[name].hidden = name !== currentPage;
  });
  let desiredPage = currentPage;
  let transitioning = false;

  function showPage(name) {
    desiredPage = name;
    if (transitioning || name === currentPage) return;

    const source = pages[currentPage];
    const target = pages[name];
    const sourceIndex = pageOrder.indexOf(currentPage);
    const targetIndex = pageOrder.indexOf(name);
    const forward = targetIndex > sourceIndex;
    target.hidden = false;
    document.dispatchEvent(new CustomEvent('invitation-page-enter', { detail: { page: name } }));

    if (reduceMotion) {
      currentPage = name;
      source.hidden = true;
      target.focus({ preventScroll: true });
      return;
    }

    transitioning = true;
    document.documentElement.classList.add('page-transition-active');
    source.classList.add('is-transition-page');
    target.classList.add('is-transition-page');
    body.classList.add('is-page-transitioning');
    const options = { duration: 800, easing: 'cubic-bezier(.45, 0, .2, 1)', fill: 'forwards' };
    const transition = transitions[Math.max(sourceIndex, targetIndex)];
    const outgoing = source.animate(forward ? transition.outgoing : transition.incoming.slice().reverse(), options);
    const incoming = target.animate(forward ? transition.incoming : transition.outgoing.slice().reverse(), options);

    function finishPageTransition() {
      currentPage = name;
      source.hidden = true;
      body.classList.remove('is-page-transitioning');
      outgoing.cancel();
      incoming.cancel();
      source.classList.remove('is-transition-page');
      target.classList.remove('is-transition-page');
      document.documentElement.classList.remove('page-transition-active');
      target.focus({ preventScroll: true });
      transitioning = false;
      if (desiredPage !== currentPage) showPage(desiredPage);
    }

    Promise.all([outgoing.finished, incoming.finished]).then(finishPageTransition, (error) => {
      console.error('Page transition was interrupted:', error);
      finishPageTransition();
    });
  }

  function navigateOnClick(link, sourceName, targetName) {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      if (transitioning) return;
      currentPage = sourceName;
      if (window.location.hash !== '#' + targetName) history.pushState(null, '', '#' + targetName);
      showPage(targetName);
    });
  }
  navigateOnClick(welcomeNext.querySelector('a'), 'welcome', 'couple');
  navigateOnClick(document.getElementById('coupleNext'), 'couple', 'invitation');
  navigateOnClick(document.getElementById('invitationNext'), 'invitation', 'story');
  navigateOnClick(document.getElementById('storyNext'), 'story', 'functions');
  navigateOnClick(document.getElementById('functionsNext'), 'functions', 'moments');
  navigateOnClick(document.getElementById('countdownNext'), 'moments', 'celebration-gallery');
  navigateOnClick(document.getElementById('galleryNext'), 'celebration-gallery', 'venue');
  navigateOnClick(document.getElementById('venueNext'), 'venue', 'dress-code');
  navigateOnClick(document.getElementById('dressNext'), 'dress-code', 'page-10');
  navigateOnClick(document.getElementById('albumNext'), 'page-10', 'page-11');
  navigateOnClick(document.getElementById('shareBack'), 'page-11', 'welcome');
  navigateOnClick(document.getElementById('shareNext'), 'page-11', 'final-page');
  navigateOnClick(document.getElementById('finalBack'), 'final-page', 'welcome');
  document.getElementById('dressDirections').href = document.querySelector('.venue-directions').href;
  const dressDetails = document.getElementById('dressDetails');
  document.getElementById('dressDetailsOpen').addEventListener('click', () => {
    dressDetails.showModal();
  });
  dressDetails.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      dressDetails.close();
    }
  });
  window.addEventListener('popstate', () => { showPage(pageFromHash()); });
})();
