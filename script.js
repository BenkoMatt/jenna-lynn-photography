/* ═══════════════════════════════════════════════════════════
   [Photographer Name] — Scripts
   ═══════════════════════════════════════════════════════════ */

// ─── MOBILE HERO HEIGHT FIX ───
// Viewport units (vh/svh/dvh) change when the mobile address bar
// collapses/expands during scroll, causing the hero images to resize
// (zoom) and jank the scroll. Lock the hero to a fixed pixel height
// via a CSS custom property. Set once at load; only update on
// orientationchange (NOT resize — resize fires on every address bar
// transition, which would recreate the problem we're fixing).
function setAppHeight() {
  document.documentElement.style.setProperty('--app-height', window.innerHeight + 'px');
}
setAppHeight();
window.addEventListener('orientationchange', function() {
  setTimeout(setAppHeight, 200);
});

// ─── NAV SCROLL EFFECT ───
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// ─── MOBILE NAV TOGGLE ───
const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');

navToggle.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  // Animate hamburger
  const spans = navToggle.querySelectorAll('span');
  if (navLinks.classList.contains('open')) {
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  }
});

// Close mobile nav on link click
navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    const spans = navToggle.querySelectorAll('span');
    spans[0].style.transform = '';
    spans[1].style.opacity = '';
    spans[2].style.transform = '';
  });
});

// ─── SMOOTH SCROLL (for older browsers) ───
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    var href = this.getAttribute('href');
    if (href === '#' || href === '/') return;
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── FADE-IN ON SCROLL ───
const observerOptions = {
  root: null,
  rootMargin: '0px 0px -60px 0px',
  threshold: 0.1
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

// Add fade-in class to sections
document.querySelectorAll(
  '.about, .services, .gallery, .process, .faq, .contact, .instagram'
).forEach(section => {
  section.classList.add('fade-in');
  observer.observe(section);
});

// ─── PORTFOLIO LIGHTBOX ───
var portfolioItems = document.querySelectorAll('.portfolio-item');

var lightbox = document.getElementById('lightbox');
var lightboxImg = document.getElementById('lightboxImg');
var lightboxClose = document.getElementById('lightboxClose');
var lightboxPrev = document.getElementById('lightboxPrev');
var lightboxNext = document.getElementById('lightboxNext');
var currentLightboxIndex = 0;
var visibleItems = [];

function getVisibleItems() {
  visibleItems = [];
  portfolioItems.forEach(function(item) {
    if (!item.classList.contains('hidden')) {
      visibleItems.push(item);
    }
  });
}

function showLightboxImage() {
  var item = visibleItems[currentLightboxIndex];
  if (!item) return;
  var img = item.querySelector('img');
  if (img) {
    lightboxImg.style.opacity = '0';
    setTimeout(function() {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxImg.style.opacity = '1';
    }, 200);
  }
}

function openLightbox(index) {
  getVisibleItems();
  currentLightboxIndex = index;
  showLightboxImage();
  /* showModal() — not show() — is what gives us the top layer, the focus trap
     and the inert page behind. The browser also returns focus to whatever was
     focused when it opened, so the trigger thumbnail gets it back on close. */
  lightbox.showModal();
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  if (lightbox.open) lightbox.close();
  document.body.style.overflow = '';
}

function nextLightbox() {
  getVisibleItems();
  currentLightboxIndex = (currentLightboxIndex + 1) % visibleItems.length;
  showLightboxImage();
}

function prevLightbox() {
  getVisibleItems();
  currentLightboxIndex = (currentLightboxIndex - 1 + visibleItems.length) % visibleItems.length;
  showLightboxImage();
}

portfolioItems.forEach(function(item) {
  /* The tiles were divs with a click handler: unreachable by keyboard, and with
     nothing focused when the dialog opened, focus had nowhere to return to.
     Exposing them as buttons fixes both. */
  if (!item.hasAttribute('tabindex')) item.setAttribute('tabindex', '0');
  if (!item.hasAttribute('role')) item.setAttribute('role', 'button');
  var thumb = item.querySelector('img');
  if (thumb && thumb.alt && !item.hasAttribute('aria-label')) {
    item.setAttribute('aria-label', 'Open photo: ' + thumb.alt);
  }

  item.addEventListener('click', function() {
    var allIndex = Array.prototype.indexOf.call(portfolioItems, item);
    openLightbox(allIndex);
  });

  item.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      var allIndex = Array.prototype.indexOf.call(portfolioItems, item);
      openLightbox(allIndex);
    }
  });
});

if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
if (lightboxNext) lightboxNext.addEventListener('click', function(e) { e.stopPropagation(); nextLightbox(); });
if (lightboxPrev) lightboxPrev.addEventListener('click', function(e) { e.stopPropagation(); prevLightbox(); });

/* closedby="any" handles backdrop dismissal natively. Fallback for browsers
   that predate it: a click whose target is the dialog itself, outside the image. */
if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
  lightbox.addEventListener('click', function(e) {
    if (e.target !== lightbox) return;
    var r = lightbox.getBoundingClientRect();
    var inside = r.top <= e.clientY && e.clientY <= r.top + r.height &&
                 r.left <= e.clientX && e.clientX <= r.left + r.width;
    if (!inside) closeLightbox();
  });
}

document.addEventListener('keydown', function(e) {
  if (!lightbox || !lightbox.open) return;
  /* Esc is handled by the dialog itself (cancel -> close). Arrows are ours. */
  if (e.key === 'ArrowRight') nextLightbox();
  if (e.key === 'ArrowLeft') prevLightbox();
});

// Touch swipe support for lightbox
if (lightbox) {
  var touchStartX = 0;
  var touchEndX = 0;
  lightbox.addEventListener('touchstart', function(e) {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  lightbox.addEventListener('touchend', function(e) {
    touchEndX = e.changedTouches[0].screenX;
    var diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) { nextLightbox(); }
      else { prevLightbox(); }
    }
  }, { passive: true });
}

// ─── FORMSPREE FORMS — shared submit handler (contact + kind words) ───
function initFormspreeForm(form, opts) {
  if (!form) return;
  var formSuccess = document.getElementById(opts.successId);
  var formError = document.getElementById(opts.errorId);
  var formLoading = document.getElementById(opts.loadingId);
  var submitBtn = document.getElementById(opts.submitId);
  var originalBtnText = submitBtn ? submitBtn.textContent : '';

  function resetFormStates() {
    if (formSuccess) formSuccess.classList.remove('show');
    if (formError) formError.classList.remove('show');
    if (formLoading) formLoading.classList.remove('show');
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
  }

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    resetFormStates();

    if (formLoading) formLoading.classList.add('show');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = opts.sendingText;
    }

    var formData = new FormData(form);

    fetch(form.action, {
      method: 'POST',
      body: formData,
      headers: { 'Accept': 'application/json' }
    })
    .then(function(response) {
      if (response.ok) {
        if (formLoading) formLoading.classList.remove('show');
        if (formSuccess) formSuccess.classList.add('show');
        form.reset();

        if (formSuccess) {
          formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }

        setTimeout(function() {
          if (formSuccess) formSuccess.classList.remove('show');
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        }, 8000);
      } else {
        throw new Error('Formspree returned ' + response.status);
      }
    })
    .catch(function(error) {
      if (formLoading) formLoading.classList.remove('show');
      if (formError) formError.classList.add('show');

      if (formError) {
        formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }

      setTimeout(function() {
        if (formError) formError.classList.remove('show');
      }, 10000);
    });
  });
}

initFormspreeForm(document.getElementById('contactForm'), {
  successId: 'formSuccess',
  errorId: 'formError',
  loadingId: 'formLoading',
  submitId: 'submitBtn',
  sendingText: 'Sending…'
});
/* Kind Words form lives on its own standalone page (kind-words.html) with an
   identical inline handler — submissions land in the same Formspree inbox
   with subject 'Kind Words - JLP'. */

// ─── PHONE FIELD — digits only, max 10 ───
var phoneInput = document.getElementById('phone');
if (phoneInput) {
  phoneInput.addEventListener('input', function(e) {
    var cleaned = e.target.value.replace(/\D/g, '');
    if (cleaned.length > 10) {
      cleaned = cleaned.substring(0, 10);
    }
    e.target.value = cleaned;
  });
}

// ─── SCROLL-SPY NAV HIGHLIGHTING ───
var navLinkItems = document.querySelectorAll('.nav-links a');
var spySections = [];
document.querySelectorAll('section[id]').forEach(function(section) {
  spySections.push(section);
});

function updateActiveNav() {
  var scrollPos = window.scrollY + 100;
  var currentId = '';
  spySections.forEach(function(section) {
    if (section.offsetTop <= scrollPos) {
      currentId = section.getAttribute('id');
    }
  });
  navLinkItems.forEach(function(link) {
    link.classList.remove('active');
    if (link.getAttribute('href') === '#' + currentId) {
      link.classList.add('active');
    }
  });
}

window.addEventListener('scroll', updateActiveNav);
updateActiveNav();

/* ═══ JLP PRICING v2 — Learn More animated dropdown (winner "grid-rows")
   Progressive enhancement for the v2 pricing cards: adds html.js-gate so
   .ec-panel dropdowns default to their closed 0fr state ONLY when JS is
   present (no-JS: panels stay open and visible), then wires each boxed
   .services .ec-toggle (aria-expanded / aria-controls) to its panel.
   Source: winner_v2/section.html inline <script> — verbatim IIFE below. */
(function () {
  'use strict';
  var doc = document;
  /* gate: page-level class switches panels to their closed 0fr state;
     without JS this never lands and panels stay open + visible */
  doc.documentElement.classList.add('js-gate');
  function setOpen(toggle, open) {
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    var panel = doc.getElementById(toggle.getAttribute('aria-controls'));
    if (panel) { panel.classList.toggle('is-open', open); }
  }
  Array.prototype.forEach.call(doc.querySelectorAll('.services .ec-toggle'), function (toggle) {
    setOpen(toggle, false); /* enforce closed default */
    toggle.addEventListener('click', function () {
      setOpen(toggle, toggle.getAttribute('aria-expanded') !== 'true');
    });
  });
})();
