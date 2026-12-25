/* ==========================================================================
   CASA TUNISIA — Script principal (Vanilla JS ES6+)
   Configuration centralisée, animations natives & interactions accessibles
   ========================================================================== */

'use strict';

/**
 * CONFIGURATION EDITABLE DU RESTAURANT
 * Modifiez facilement les coordonnées, la note Google ou les horaires ici.
 */
const RESTAURANT_CONFIG = {
  name: 'CASA TUNISIA',
  timezone: 'Europe/Paris',
  phoneDisplay: '+33 9 56 99 26 32',
  phoneHref: 'tel:+33956992632',
  address: "78 Rue de l'Épeule, 59100 Roubaix, France",
  googleMapsUrl: 'https://www.google.com/maps?cid=1814220232580762960',
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=78+Rue+de+l'Epeule,+59100+Roubaix,+France&t=&z=16&ie=UTF8&iwloc=&output=embed",
  rating: {
    value: '4,8',
    count: '+70'
  },
  // Horaires habituels : 0 = Dimanche, 1 = Lundi, ..., 6 = Samedi
  // Chaque créneau est défini en [heureDebut, minuteDebut, heureFin, minuteFin]
  regularHours: {
    0: [[12, 0, 15, 0], [18, 30, 23, 0]], // Dimanche
    1: [],                                // Lundi : fermé
    2: [[12, 0, 15, 0], [18, 30, 23, 0]], // Mardi
    3: [[12, 0, 15, 0], [18, 30, 23, 0]], // Mercredi
    4: [[12, 0, 15, 0], [18, 30, 23, 0]], // Jeudi
    5: [[12, 0, 15, 0], [18, 0, 22, 30]], // Vendredi
    6: [[12, 0, 15, 0], [18, 30, 23, 0]]  // Samedi
  },
  // Horaires exceptionnels configurables par date ISO (YYYY-MM-DD)
  // Exemple : '2026-12-25': []  (fermé) ou [[12, 0, 15, 0]]
  specialHours: {},
  menuMeta: {
    entrees: { label: 'Entrées', count: '4\u00a0spécialités' },
    plats: { label: 'Plats du jour', count: '11\u00a0spécialités' },
    boissons: { label: 'Boissons', count: 'Sodas & thé offert' }
  },
  gallery: [
    { src: 'images/galerie-01.webp?v=opt', alt: 'Intérieur de Casa Tunisia', caption: '' },
    { src: 'images/galerie-02.webp?v=opt', alt: 'Intérieur de Casa Tunisia', caption: '' },
    { src: 'images/galerie-04.webp?v=opt', alt: 'Intérieur de Casa Tunisia', caption: '' },
    { src: 'images/galerie-03.webp?v=opt', alt: 'Intérieur de Casa Tunisia', caption: '' },
    { src: 'images/galerie-05.webp?v=opt', alt: 'Intérieur de Casa Tunisia', caption: '' }
  ]
};

const prefersReducedMotion = window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isDesktopPointer = () =>
  window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)').matches;

/* --------------------------------------------------------------------------
   1. Écran d’introduction (une seule fois par session)
   -------------------------------------------------------------------------- */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  const markLoaded = () => document.body.classList.add('is-loaded');

  if (!preloader || document.documentElement.classList.contains('skip-intro') || prefersReducedMotion) {
    requestAnimationFrame(markLoaded);
    return;
  }

  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    try {
      sessionStorage.setItem('casaTunisiaIntroSeen', '1');
    } catch (_) {}
    preloader.classList.add('is-done');
    markLoaded();
    window.setTimeout(() => {
      preloader.style.display = 'none';
    }, 600);
  };

  window.setTimeout(finish, 1050);
  window.addEventListener('load', () => window.setTimeout(finish, 780), { once: true });
}

/* --------------------------------------------------------------------------
   2. Synchronisation des données éditables (note Google, année)
   -------------------------------------------------------------------------- */
function initConfigBindings() {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  document.querySelectorAll('[data-rating-value]').forEach((el) => {
    el.textContent = `${RESTAURANT_CONFIG.rating.value} / 5`;
  });
  document.querySelectorAll('[data-rating-score]').forEach((el) => {
    el.textContent = RESTAURANT_CONFIG.rating.value;
  });
  document.querySelectorAll('[data-rating-count]').forEach((el) => {
    el.textContent = String(RESTAURANT_CONFIG.rating.count);
  });
}

/* --------------------------------------------------------------------------
   3. Navigation sticky, progression du scroll & lien actif
   -------------------------------------------------------------------------- */
function initNavigation() {
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const backToTop = document.getElementById('backToTop');
  const navLinks = Array.from(document.querySelectorAll('.main-nav__link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  let ticking = false;
  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 40);
    }
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (backToTop) {
      backToTop.classList.toggle('is-visible', scrollY > 560);
    }

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Surveillance de la section active
  if ('IntersectionObserver' in window && sections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-42% 0px -48% 0px', threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
  }
}

/* --------------------------------------------------------------------------
   4. Menu mobile plein écran accessible
   -------------------------------------------------------------------------- */
function initMobileMenu() {
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  const closeBtn = document.getElementById('mobileMenuClose');
  if (!toggle || !menu || !closeBtn) return;

  let lastFocused = null;
  const closeMenu = () => {
    menu.classList.remove('is-open');
    toggle.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    window.setTimeout(() => {
      if (!menu.classList.contains('is-open')) {
        menu.hidden = true;
      }
    }, 420);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  const openMenu = () => {
    lastFocused = document.activeElement;
    menu.hidden = false;
    toggle.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    requestAnimationFrame(() => {
      menu.classList.add('is-open');
      closeBtn.focus();
    });
  };

  toggle.addEventListener('click', () => {
    if (menu.hidden) openMenu();
    else closeMenu();
  });

  closeBtn.addEventListener('click', closeMenu);
  menu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !menu.hidden) {
      closeMenu();
    }
  });
}

/* --------------------------------------------------------------------------
   5. Révélations au scroll & parallaxe subtile
   -------------------------------------------------------------------------- */
function initScrollEffects() {
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  if (prefersReducedMotion) return;

  // Parallaxe légère au scroll (uniquement transform GPU)
  const heroMedia = document.getElementById('heroMedia');
  const parallaxEls = Array.from(document.querySelectorAll('[data-parallax]'));
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;
  let rafId = null;

  const renderParallax = () => {
    if (heroMedia) {
      heroMedia.style.transform = '';
    }

    const vh = window.innerHeight;
    parallaxEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const speed = parseFloat(el.dataset.parallax || '0.05');
      const offset = (rect.top + rect.height / 2 - vh / 2) * speed * -1;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });

    if (isDesktopPointer() && (Math.abs(targetX - mouseX) > 0.05 || Math.abs(targetY - mouseY) > 0.05)) {
      rafId = requestAnimationFrame(renderParallax);
    } else {
      rafId = null;
    }
  };

  const scheduleParallax = () => {
    if (!rafId) rafId = requestAnimationFrame(renderParallax);
  };

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax, { passive: true });

  document.addEventListener('mousemove', (event) => {
    if (!isDesktopPointer() || (window.scrollY || 0) > window.innerHeight) return;
    targetX = ((event.clientX / window.innerWidth) - 0.5) * -14;
    targetY = ((event.clientY / window.innerHeight) - 0.5) * -10;
    scheduleParallax();
  });

  scheduleParallax();
}

/* --------------------------------------------------------------------------
   6. Carte interactive : onglets accessibles, indicateur & fondu photo
   -------------------------------------------------------------------------- */
function initMenuTabs() {
  const tabs = Array.from(document.querySelectorAll('.menu-tabs__btn'));
  const panels = Array.from(document.querySelectorAll('.menu-panel'));
  const visuals = Array.from(document.querySelectorAll('.menu-visual__img'));
  const indicator = document.getElementById('menuTabIndicator');
  const captionLabel = document.querySelector('.menu-visual__label');
  const captionCount = document.querySelector('.menu-visual__count');
  if (!tabs.length || !indicator) return;

  const moveIndicator = (activeTab) => {
    if (!activeTab) return;
    const width = activeTab.offsetWidth;
    const left = activeTab.offsetLeft - 5;
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${left}px)`;
  };

  const activateCategory = (category, focusTab = false) => {
    const activeTab = tabs.find((tab) => tab.dataset.category === category);
    if (!activeTab) return;

    tabs.forEach((tab) => {
      const selected = tab === activeTab;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.setAttribute('tabindex', selected ? '0' : '-1');
      if (selected && focusTab) tab.focus();
    });

    moveIndicator(activeTab);

    visuals.forEach((img) => {
      img.classList.toggle('is-active', img.dataset.visual === category);
    });

    const meta = RESTAURANT_CONFIG.menuMeta[category];
    if (meta && captionLabel && captionCount) {
      captionLabel.textContent = meta.label;
      captionCount.textContent = meta.count;
    }

    panels.forEach((panel) => {
      const match = panel.dataset.panel === category;
      if (match) {
        panel.hidden = false;
        // Force reflow pour relancer la transition d’opacité & translation
        void panel.offsetWidth;
        panel.classList.add('is-active');
      } else {
        panel.classList.remove('is-active');
        panel.hidden = true;
      }
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateCategory(tab.dataset.category));
    tab.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        const next = tabs[(index + 1) % tabs.length];
        activateCategory(next.dataset.category, true);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        const prev = tabs[(index - 1 + tabs.length) % tabs.length];
        activateCategory(prev.dataset.category, true);
      } else if (event.key === 'Home') {
        event.preventDefault();
        activateCategory(tabs[0].dataset.category, true);
      } else if (event.key === 'End') {
        event.preventDefault();
        activateCategory(tabs[tabs.length - 1].dataset.category, true);
      }
    });
  });

  // Position initiale après chargement des polices
  const syncIndicator = () => {
    const current = tabs.find((tab) => tab.classList.contains('is-active')) || tabs[0];
    moveIndicator(current);
  };
  syncIndicator();
  window.addEventListener('resize', syncIndicator, { passive: true });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncIndicator);
  }
}

/* --------------------------------------------------------------------------
   7. Galerie Lightbox accessible (clavier + tactile)
   -------------------------------------------------------------------------- */
function initGalleryLightbox() {
  const lightbox = document.getElementById('lightbox');
  const stage = document.getElementById('lightboxStage');
  const imgEl = document.getElementById('lightboxImg');
  const captionEl = document.getElementById('lightboxCaption');
  const counterEl = document.getElementById('lightboxCounter');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');
  const triggers = Array.from(document.querySelectorAll('.gallery-item'));
  if (!lightbox || !imgEl || !triggers.length) return;

  const items = triggers.map((btn) => {
    const img = btn.querySelector('img');
    const cap = btn.querySelector('.gallery-item__caption');
    return {
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      caption: cap ? cap.textContent.trim() : ''
    };
  });
  let currentIndex = 0;
  let lastFocused = null;
  let touchStartX = 0;

  const renderSlide = (index) => {
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    imgEl.style.opacity = '0';
    window.setTimeout(() => {
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      if (captionEl) captionEl.textContent = '';
      if (counterEl) counterEl.textContent = '';
      imgEl.style.opacity = '1';
    }, prefersReducedMotion ? 0 : 120);
  };

  const openLightbox = (index) => {
    lastFocused = document.activeElement;
    currentIndex = (index + items.length) % items.length;
    const item = items[currentIndex];
    imgEl.src = item.src;
    imgEl.alt = item.alt;
    imgEl.style.opacity = '1';
    if (captionEl) captionEl.textContent = '';
    if (counterEl) counterEl.textContent = '';
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
    closeBtn.focus();
  };

  const closeLightbox = () => {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  };

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openLightbox(Number(btn.dataset.index) || 0));
  });

  closeBtn.addEventListener('click', closeLightbox);
  lightbox.querySelectorAll('[data-lightbox-close]').forEach((el) => el.addEventListener('click', closeLightbox));
  prevBtn.addEventListener('click', () => renderSlide(currentIndex - 1));
  nextBtn.addEventListener('click', () => renderSlide(currentIndex + 1));

  document.addEventListener('keydown', (event) => {
    if (lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight') renderSlide(currentIndex + 1);
    if (event.key === 'ArrowLeft') renderSlide(currentIndex - 1);
  });

  // Gestes swipe sur mobile
  stage.addEventListener(
    'touchstart',
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );
  stage.addEventListener(
    'touchend',
    (event) => {
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 48) {
        renderSlide(delta < 0 ? currentIndex + 1 : currentIndex - 1);
      }
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   8. Carrousel des avis clients Google
   -------------------------------------------------------------------------- */
function initReviewsSlider() {
  const slider = document.getElementById('reviewsSlider');
  const viewport = document.getElementById('reviewsViewport');
  const track = document.getElementById('reviewsTrack');
  const dotsContainer = document.getElementById('reviewsDots');
  const prevBtn = document.getElementById('reviewsPrev');
  const nextBtn = document.getElementById('reviewsNext');
  const autoplayBtn = document.getElementById('reviewsAutoplay');
  if (!slider || !track || !dotsContainer) return;

  const cards = Array.from(track.querySelectorAll('.review-card'));
  let index = 0;
  let visibleCount = 1;
  let maxIndex = 0;
  let isPlaying = !prefersReducedMotion;
  let isHovered = false;
  let timer = null;
  let touchStartX = 0;

  const getVisibleCount = () => {
    if (window.innerWidth >= 1024) return 3;
    if (window.innerWidth >= 768) return 2;
    return 1;
  };

  const renderDots = () => {
    dotsContainer.innerHTML = '';
    for (let i = 0; i <= maxIndex; i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `reviews-slider__dot${i === index ? ' is-active' : ''}`;
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', `Afficher le groupe d’avis ${i + 1}`);
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
      dot.addEventListener('click', () => {
        goTo(i);
        restartTimer();
      });
      dotsContainer.appendChild(dot);
    }
  };

  const updatePosition = () => {
    const gap = parseFloat(window.getComputedStyle(track).gap) || 24;
    const cardWidth = cards[0].getBoundingClientRect().width;
    const shift = index * (cardWidth + gap);
    track.style.transform = `translate3d(-${shift}px, 0, 0)`;

    dotsContainer.querySelectorAll('.reviews-slider__dot').forEach((dot, i) => {
      const active = i === index;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  };

  const goTo = (nextIndex) => {
    if (maxIndex === 0) {
      index = 0;
    } else if (nextIndex > maxIndex) {
      index = 0;
    } else if (nextIndex < 0) {
      index = maxIndex;
    } else {
      index = nextIndex;
    }
    updatePosition();
  };

  const recalculate = () => {
    visibleCount = getVisibleCount();
    maxIndex = Math.max(0, cards.length - visibleCount);
    if (index > maxIndex) index = maxIndex;
    renderDots();
    updatePosition();
  };

  const updateAutoplayButton = () => {
    if (!autoplayBtn) return;
    autoplayBtn.setAttribute('aria-pressed', isPlaying ? 'false' : 'true');
    autoplayBtn.setAttribute(
      'aria-label',
      isPlaying ? 'Mettre en pause le défilement automatique' : 'Reprendre le défilement automatique'
    );
    const use = autoplayBtn.querySelector('use');
    if (use) use.setAttribute('href', isPlaying ? '#icon-pause' : '#icon-play');
  };

  const stopTimer = () => {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  };

  const restartTimer = () => {
    stopTimer();
    if (!isPlaying || isHovered || maxIndex === 0) return;
    timer = window.setInterval(() => goTo(index + 1), 6500);
  };

  prevBtn.addEventListener('click', () => {
    goTo(index - 1);
    restartTimer();
  });
  nextBtn.addEventListener('click', () => {
    goTo(index + 1);
    restartTimer();
  });

  if (autoplayBtn) {
    autoplayBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      updateAutoplayButton();
      restartTimer();
    });
  }

  slider.addEventListener('mouseenter', () => {
    isHovered = true;
    stopTimer();
  });
  slider.addEventListener('mouseleave', () => {
    isHovered = false;
    restartTimer();
  });
  slider.addEventListener('focusin', () => {
    isHovered = true;
    stopTimer();
  });
  slider.addEventListener('focusout', () => {
    isHovered = false;
    restartTimer();
  });

  viewport.addEventListener(
    'touchstart',
    (event) => {
      touchStartX = event.changedTouches[0].clientX;
    },
    { passive: true }
  );
  viewport.addEventListener(
    'touchend',
    (event) => {
      const delta = event.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 45) {
        goTo(delta < 0 ? index + 1 : index - 1);
        restartTimer();
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', recalculate, { passive: true });
  recalculate();
  updateAutoplayButton();
  restartTimer();
}

/* --------------------------------------------------------------------------
   9. Statut dynamique d’ouverture (fuseau Europe/Paris)
   -------------------------------------------------------------------------- */
function getParisNow() {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: RESTAURANT_CONFIG.timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = {};
  formatter.formatToParts(new Date()).forEach((part) => {
    parts[part.type] = part.value;
  });

  const dayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  return {
    dayIndex: dayMap[parts.weekday] ?? new Date().getDay(),
    minutesNow: hour * 60 + minute,
    isoDate: `${parts.year}-${parts.month}-${parts.day}`,
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day)
  };
}

function getIntervalsForOffset(parisNow, dayOffset) {
  const d = new Date(Date.UTC(parisNow.year, parisNow.month - 1, parisNow.day + dayOffset));
  const iso = d.toISOString().slice(0, 10);
  if (Object.prototype.hasOwnProperty.call(RESTAURANT_CONFIG.specialHours, iso)) {
    return RESTAURANT_CONFIG.specialHours[iso];
  }
  return RESTAURANT_CONFIG.regularHours[d.getUTCDay()] || [];
}

function formatHourFr(hour, minute) {
  return minute === 0 ? `${hour}h` : `${hour}h${String(minute).padStart(2, '0')}`;
}

function updateOpeningStatus() {
  const badge = document.getElementById('statusBadge');
  const label = document.getElementById('statusLabel');
  const detail = document.getElementById('statusDetail');
  const rows = document.querySelectorAll('#hoursList .hours-row');
  if (!badge || !label || !detail) return;

  const now = getParisNow();
  rows.forEach((row) => {
    row.classList.toggle('is-today', Number(row.dataset.day) === now.dayIndex);
  });

  const todaySlots = getIntervalsForOffset(now, 0);
  let openSlot = null;
  let nextTodaySlot = null;

  for (const slot of todaySlots) {
    const start = slot[0] * 60 + slot[1];
    const end = slot[2] * 60 + slot[3];
    if (now.minutesNow >= start && now.minutesNow < end) {
      openSlot = slot;
      break;
    }
    if (!nextTodaySlot && start > now.minutesNow) {
      nextTodaySlot = slot;
    }
  }

  badge.classList.remove('is-open', 'is-closed');

  if (openSlot) {
    badge.classList.add('is-open');
    label.textContent = 'Ouvert actuellement';
    detail.textContent = `Fermeture à ${formatHourFr(openSlot[2], openSlot[3])}`;
    return;
  }

  badge.classList.add('is-closed');
  label.textContent = 'Fermé actuellement';

  if (nextTodaySlot) {
    detail.textContent = `Ouverture à ${formatHourFr(nextTodaySlot[0], nextTodaySlot[1])}`;
    return;
  }

  const dayNames = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  for (let offset = 1; offset <= 7; offset += 1) {
    const slots = getIntervalsForOffset(now, offset);
    if (slots.length > 0) {
      const first = slots[0];
      const nextDayLabel = offset === 1 ? 'demain' : dayNames[(now.dayIndex + offset) % 7];
      detail.textContent = `Ouverture ${nextDayLabel} à ${formatHourFr(first[0], first[1])}`;
      return;
    }
  }

  detail.textContent = 'Horaires habituels';
}

function initOpeningStatus() {
  updateOpeningStatus();
  window.setInterval(updateOpeningStatus, 60000);
}

/* --------------------------------------------------------------------------
   10. Chargement volontaire de Google Maps (sans API payante)
   -------------------------------------------------------------------------- */
function initInteractiveMap() {
  const btn = document.getElementById('loadMapBtn');
  const panel = document.getElementById('mapPanel');
  if (!btn || !panel) return;

  btn.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = RESTAURANT_CONFIG.googleMapsEmbedUrl;
    iframe.title = 'Plan d’accès Google Maps — Casa Tunisia, 78 rue de l’Épeule, 59100 Roubaix';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;
    panel.innerHTML = '';
    panel.appendChild(iframe);
  });
}

/* --------------------------------------------------------------------------
   11. Modale Mentions légales & Confidentialité
   -------------------------------------------------------------------------- */
function initLegalModal() {
  const modal = document.getElementById('legalModal');
  const titleEl = document.getElementById('legalModalTitle');
  const bodyEl = document.getElementById('legalModalBody');
  const closeBtn = document.getElementById('legalModalClose');
  if (!modal || !titleEl || !bodyEl || !closeBtn) return;

  const content = {
    mentions: {
      title: 'Mentions légales',
      html: `
        <p><strong>Établissement :</strong> CASA TUNISIA — Restaurant tunisien</p>
        <p><strong>Adresse :</strong> 78 Rue de l’Épeule, 59100 Roubaix, France</p>
        <p><strong>Téléphone :</strong> <a href="tel:+33956992632" style="color:#1236A6;font-weight:600;">+33 9 56 99 26 32</a></p>
        <p>Les informations légales complémentaires de l’entreprise (forme juridique, SIRET, responsable de publication et hébergeur) seront renseignées avant la mise en ligne définitive.</p>
      `
    },
    privacy: {
      title: 'Confidentialité',
      html: `
        <p>Ce site vitrine est entièrement statique et ne dépose aucun cookie publicitaire ou de suivi.</p>
        <p>Le plan interactif Google Maps n’est chargé qu’après votre clic explicite sur le bouton « Afficher la carte interactive ».</p>
        <p>Seul un indicateur local de session (<code>sessionStorage</code>) est utilisé pour n’afficher l’animation d’introduction qu’une seule fois lors de votre visite.</p>
      `
    }
  };

  let lastFocused = null;
  const close = () => {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  };

  document.querySelectorAll('[data-legal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const data = content[btn.dataset.legal];
      if (!data) return;
      lastFocused = document.activeElement;
      titleEl.textContent = data.title;
      bodyEl.innerHTML = data.html;
      modal.hidden = false;
      document.body.classList.add('no-scroll');
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', close);
  modal.querySelectorAll('[data-legal-close]').forEach((el) => el.addEventListener('click', close));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) close();
  });
}

/* --------------------------------------------------------------------------
   12. Filet de sécurité SVG si une image est manquante ou indisponible
   -------------------------------------------------------------------------- */
function initImageFallbacks() {
  const placeholderSvg = (label) => {
    const safe = String(label || 'Casa Tunisia').replace(/[<>&"]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000">
      <rect width="800" height="1000" fill="#08183B"/>
      <path d="M230 760V410c0-130 105-205 170-270 65 65 170 140 170 270v350" fill="none" stroke="#B58B4C" stroke-width="4" opacity="0.7"/>
      <text x="400" y="520" text-anchor="middle" fill="#FAF8F3" font-family="Georgia, serif" font-size="38" letter-spacing="4">CASA TUNISIA</text>
      <text x="400" y="575" text-anchor="middle" fill="#B58B4C" font-family="sans-serif" font-size="22" letter-spacing="2">${safe}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  };

  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener(
      'error',
      () => {
        if (img.dataset.fallbackApplied) return;
        img.dataset.fallbackApplied = '1';
        img.src = placeholderSvg(img.alt.slice(0, 32));
      },
      { once: true }
    );
  });
}

/* --------------------------------------------------------------------------
   Initialisation au chargement du DOM
   -------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
  initConfigBindings();
  initImageFallbacks();
  initPreloader();
  initNavigation();
  initMobileMenu();
  initScrollEffects();
  initMenuTabs();
  initGalleryLightbox();
  initReviewsSlider();
  initOpeningStatus();
  initInteractiveMap();
  initLegalModal();
});
