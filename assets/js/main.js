(() => {
  'use strict';

  const header = document.getElementById('siteHeader');
  const setHeader = () => header?.classList.toggle('scrolled', window.scrollY > 36);
  setHeader();
  window.addEventListener('scroll', setHeader, { passive: true });

  const hoverNavigation = window.matchMedia('(min-width: 992px) and (hover: hover) and (pointer: fine)');
  document.querySelectorAll('.navbar .nav-item.dropdown').forEach((item) => {
    const toggle = item.querySelector(':scope > [data-bs-toggle="dropdown"]');
    if (!toggle || !window.bootstrap?.Dropdown) return;
    const dropdown = window.bootstrap.Dropdown.getOrCreateInstance(toggle);
    let closeTimer;
    item.addEventListener('mouseenter', () => {
      if (!hoverNavigation.matches) return;
      clearTimeout(closeTimer);
      document.querySelectorAll('.navbar .nav-item.dropdown > [data-bs-toggle="dropdown"][aria-expanded="true"]').forEach((other) => {
        if (other !== toggle) window.bootstrap.Dropdown.getOrCreateInstance(other).hide();
      });
      dropdown.show();
    });
    item.addEventListener('mouseleave', () => {
      if (!hoverNavigation.matches) return;
      closeTimer = setTimeout(() => dropdown.hide(), 180);
    });
    hoverNavigation.addEventListener('change', () => {
      clearTimeout(closeTimer);
      dropdown.hide();
    });
  });

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const reveals = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((element) => element.classList.add('visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach((element) => revealObserver.observe(element));
  }

  const counters = document.querySelectorAll('[data-count]');
  const startedCounters = new WeakSet();
  const runCounter = (element) => {
    if (startedCounters.has(element)) return;
    startedCounters.add(element);
    const target = Number(element.dataset.count);
    const duration = 1200;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.floor(target * eased);
      element.textContent = target >= 1000 ? `${value.toLocaleString()}+` : `${value}+`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0 });
    counters.forEach((counter) => {
      const bounds = counter.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight && bounds.right > 0 && bounds.left < window.innerWidth) {
        runCounter(counter);
      } else {
        counterObserver.observe(counter);
      }
    });
  } else {
    counters.forEach((counter) => {
      const target = Number(counter.dataset.count);
      counter.textContent = `${target.toLocaleString()}+`;
    });
  }

  document.querySelectorAll('#mainNav a').forEach((link) => {
    link.addEventListener('click', () => {
      const isMobileCategory = link.classList.contains('collection-category-title') && window.innerWidth < 992;
      if (isMobileCategory) return;
      const openMenu = document.querySelector('#mainNav.show');
      if (openMenu && window.bootstrap) bootstrap.Collapse.getOrCreateInstance(openMenu).hide();
    });
  });

  document.querySelectorAll('.collection-menu-group').forEach((group, index) => {
    const category = group.querySelector('.collection-category-title');
    const submenu = group.querySelector('ul');
    if (!category || !submenu) return;
    const toggle = group.querySelector('.collection-submenu-toggle') || document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'collection-submenu-toggle';
    toggle.setAttribute('aria-label', 'Open ' + category.textContent.trim() + ' submenu');
    submenu.id = 'collection-submenu-' + index;
    toggle.setAttribute('aria-controls', submenu.id);
    toggle.setAttribute('aria-expanded', 'false');
    category.after(toggle);
    const setOpen = (open) => {
      group.classList.toggle('submenu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      group.classList.remove('submenu-left');
      if (open && submenu.getBoundingClientRect().right > window.innerWidth - 16) group.classList.add('submenu-left');
    };
    const open = () => {
      group.parentElement.querySelectorAll('.collection-submenu-toggle').forEach((other) => {
        if (other !== toggle) {
          other.closest('.collection-menu-group').classList.remove('submenu-open', 'submenu-left');
          other.setAttribute('aria-expanded', 'false');
        }
      });
      setOpen(true);
    };
    toggle.addEventListener('click', (event) => {
      event.stopPropagation();
      if (group.classList.contains('submenu-open')) setOpen(false); else open();
    });
    group.addEventListener('mouseenter', () => { if (hoverNavigation.matches) open(); });
    group.addEventListener('mouseleave', () => { if (hoverNavigation.matches) setOpen(false); });
    group.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        event.preventDefault(); event.stopPropagation(); setOpen(false); toggle.focus();
      }
      if (event.key === 'ArrowRight' && event.target === toggle) {
        event.preventDefault(); open(); submenu.querySelector('a')?.focus();
      }
    });
    group.addEventListener('focusout', () => {
      requestAnimationFrame(() => { if (!group.contains(document.activeElement)) setOpen(false); });
    });
    group.closest('.nav-item').addEventListener('hidden.bs.dropdown', () => setOpen(false));
  });

  const hero = document.querySelector('.hero');
  const heroCarousel = document.getElementById('heroCarousel');
  const heroBackgrounds = hero?.querySelectorAll('.hero-background') || [];
  const setHeroBackground = (slide) => {
    const slides = heroCarousel ? [...heroCarousel.querySelectorAll('.carousel-item')] : [];
    const slideIndex = slides.indexOf(slide);
    heroBackgrounds.forEach((background, index) => {
      background.classList.toggle('active', index === slideIndex);
    });
  };
  setHeroBackground(heroCarousel?.querySelector('.carousel-item.active'));
  heroCarousel?.addEventListener('slide.bs.carousel', (event) => {
    setHeroBackground(event.relatedTarget);
  });

  document.querySelectorAll('[data-collection-carousel]').forEach((carousel) => {
    const viewport = carousel.querySelector('.collection-carousel-viewport');
    const cards = carousel.querySelectorAll('.collection-slide');
    const previous = carousel.querySelector('[data-carousel-prev]');
    const next = carousel.querySelector('[data-carousel-next]');
    const controls = carousel.querySelector('.collection-carousel-controls');
    const autoMoveDelay = 4800;
    let autoMoveTimer = null;
    let isPaused = false;

    if (!viewport || cards.length <= 1) {
      controls?.setAttribute('hidden', '');
      return;
    }

    const updateControls = () => {
      const maxScroll = viewport.scrollWidth - viewport.clientWidth;
      controls?.toggleAttribute('hidden', maxScroll <= 2);
      previous.disabled = viewport.scrollLeft <= 2;
      next.disabled = viewport.scrollLeft >= maxScroll - 2;
    };
    const move = (direction) => {
      viewport.scrollBy({ left: viewport.clientWidth * direction, behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    const stopAutoMove = () => {
      if (autoMoveTimer) window.clearInterval(autoMoveTimer);
      autoMoveTimer = null;
    };
    const startAutoMove = () => {
      stopAutoMove();
      if (reduceMotion || isPaused || document.hidden || viewport.scrollWidth <= viewport.clientWidth + 2) return;
      autoMoveTimer = window.setInterval(() => {
        const maxScroll = viewport.scrollWidth - viewport.clientWidth;
        if (viewport.scrollLeft >= maxScroll - 2) {
          viewport.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          move(1);
        }
      }, autoMoveDelay);
    };
    const restartAutoMove = () => {
      stopAutoMove();
      startAutoMove();
    };

    previous.addEventListener('click', () => {
      move(-1);
      restartAutoMove();
    });
    next.addEventListener('click', () => {
      move(1);
      restartAutoMove();
    });
    carousel.addEventListener('pointerenter', () => {
      isPaused = true;
      stopAutoMove();
    });
    carousel.addEventListener('pointerleave', () => {
      isPaused = false;
      startAutoMove();
    });
    carousel.addEventListener('focusin', () => {
      isPaused = true;
      stopAutoMove();
    });
    carousel.addEventListener('focusout', (event) => {
      if (carousel.contains(event.relatedTarget)) return;
      isPaused = false;
      startAutoMove();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopAutoMove();
      else startAutoMove();
    });
    viewport.addEventListener('scroll', updateControls, { passive: true });
    window.addEventListener('resize', () => {
      updateControls();
      restartAutoMove();
    });
    updateControls();
    startAutoMove();
  });
  document.querySelectorAll('#reviewsPageClientCarousel, #residentialClientReviewsCarousel, #completedProjectVideosCarousel').forEach((reviewsPageCarousel) => {
    const mobileReviews = window.matchMedia('(max-width: 767.98px)');
    const inner = reviewsPageCarousel.querySelector('.carousel-inner');
    const frames = [...inner.querySelectorAll('.video-frame')];
    const arrangeReviews = () => {
      const currentFrame = inner.querySelector('.carousel-item.active .video-frame');
      const currentIndex = Math.max(0, frames.indexOf(currentFrame));
      window.bootstrap?.Carousel.getInstance(reviewsPageCarousel)?.dispose();
      const perSlide = reviewsPageCarousel.dataset.videosPerSlide === '1' || mobileReviews.matches ? 1 : 2;
      const slides = document.createDocumentFragment();
      for (let index = 0; index < frames.length; index += perSlide) {
        const slide = document.createElement('div');
        slide.className = 'carousel-item';
        slide.classList.toggle('active', Math.floor(index / perSlide) === Math.floor(currentIndex / perSlide));
        const grid = document.createElement('div');
        grid.className = `video-only-grid video-only-grid-${Math.min(perSlide, frames.length - index) === 1 ? 'one' : 'two'}`;
        frames.slice(index, index + perSlide).forEach((frame) => grid.append(frame));
        slide.append(grid);
        slides.append(slide);
      }
      inner.replaceChildren(slides);
      window.bootstrap?.Carousel.getOrCreateInstance(reviewsPageCarousel);
    };
    arrangeReviews();
    mobileReviews.addEventListener('change', arrangeReviews);
  });
  const reviewVideoSlider = document.getElementById('reviewsPageVideoSlider');
  if (reviewVideoSlider && window.Swiper) {
    const slider = new window.Swiper(reviewVideoSlider, {
      slidesPerView: 1, slidesPerGroup: 1, speed: reduceMotion ? 0 : 600,
      spaceBetween: 24, loop: true, grabCursor: true,
      autoplay: reduceMotion ? false : { delay: 2000, disableOnInteraction: false, pauseOnMouseEnter: true },
      keyboard: { enabled: true, onlyInViewport: true }, a11y: { enabled: true },
      breakpoints: { 576: { slidesPerView: 2 }, 992: { slidesPerView: 4 } },
      pagination: { el: reviewVideoSlider.querySelector('.review-video-pagination'), clickable: true },
      on: { slideChangeTransitionStart: () => {
        reviewVideoSlider.querySelectorAll('iframe[src]').forEach((frame) => {
          frame.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: '' }), 'https://www.youtube.com');
        });
      } }
    });
    reviewVideoSlider.addEventListener('focusin', (event) => {
      if (!event.target.closest('.review-video-pagination')) slider.autoplay?.stop();
    });
    reviewVideoSlider.querySelector('.review-video-pagination')?.addEventListener('click', () => {
      if (!reduceMotion) slider.autoplay?.start();
    });
    reviewVideoSlider.addEventListener('focusout', () => {
      requestAnimationFrame(() => {
        if (!reduceMotion && !reviewVideoSlider.contains(document.activeElement) && !reviewVideoSlider.querySelector('.video-playing')) slider.autoplay?.start();
      });
    });
  }
  document.querySelectorAll('.video-preview').forEach((preview) => {
    preview.addEventListener('click', (event) => {
      const frame = preview.parentElement.querySelector('iframe[data-video-src]');
      if (!frame) return;
      event.preventDefault();
      preview.closest('.review-video-slider')?.swiper?.autoplay?.stop();
      const url = new URL(frame.dataset.videoSrc);
      url.searchParams.set('autoplay', '1');
      url.searchParams.set('playsinline', '1');
      url.searchParams.set('rel', '0');
      frame.src = url.href;
      preview.parentElement.classList.add('video-playing');
      frame.focus();
    });
  });
  document.querySelectorAll('.video-carousel').forEach((carousel) => {
    carousel.addEventListener('slide.bs.carousel', () => {
      carousel.querySelectorAll('iframe[src*="youtube.com/embed/"]').forEach((frame) => {
        frame.contentWindow?.postMessage(JSON.stringify({
          event: 'command',
          func: 'pauseVideo',
          args: ''
        }), 'https://www.youtube.com');
      });
    });
  });
  // Make linked curtain-category cards behave like accessible links.
  const interiorCardPages = {
    residential: '../../curtain-collection/interior-based-curtains/residential-curtains-in-bangladesh/',
    commercial: '../../curtain-collection/interior-based-curtains/commercial-curtains/',
    hospitality: '../../curtain-collection/interior-based-curtains/hospitality-curtains/',
    summer: '../../curtain-collection/seasonal-curtains/summer-curtains/',
    rainy: '../../curtain-collection/seasonal-curtains/rainy-season-curtains/',
    winter: '../../curtain-collection/seasonal-curtains/winter-curtains/'
  };
  document.querySelectorAll('.space-card, .luxury-card').forEach((card) => {
    const heading = card.querySelector('h3');
    if (!heading) return;

    const cardType = Object.keys(interiorCardPages).find((type) =>
      heading.textContent.toLowerCase().includes(type)
    );
    const cardPage = card.dataset.cardHref || interiorCardPages[cardType];
    if (!cardPage) return;

    const pageUrl = new URL(cardPage, document.currentScript.src).href;
    card.classList.add('space-card-clickable');
    card.setAttribute('role', 'link');
    card.setAttribute('tabindex', '0');
    card.setAttribute('aria-label', `${heading.textContent.trim()} - view collection`);

    const openPage = () => window.location.assign(pageUrl);
    card.addEventListener('click', (event) => {
      if (event.target.closest('a, button')) return;
      openPage();
    });
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      openPage();
    });
  });
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
