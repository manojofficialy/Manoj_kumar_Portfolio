document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Page loader ---------- */
  var loader = document.getElementById('page-loader');
  window.addEventListener('load', function () {
    if (loader) loader.classList.add('done');
  });
  // fallback in case load already fired
  setTimeout(function () { if (loader) loader.classList.add('done'); }, 1200);

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById('navToggle');
  var navMenu   = document.getElementById('ftco-nav');
  if (navToggle && navMenu) {
    navToggle.addEventListener('click', function () {
      navMenu.classList.toggle('open');
      var expanded = navMenu.classList.contains('open');
      navToggle.setAttribute('aria-expanded', expanded);
    });
    navMenu.querySelectorAll('.nav-link').forEach(function (link) {
      link.addEventListener('click', function () { navMenu.classList.remove('open'); });
    });
  }

  /* ---------- Hero slider (auto-advance + dots) ---------- */
  var slides = document.querySelectorAll('.hero-slider .slide');
  var dotsWrap = document.getElementById('sliderDots');
  var current = 0;
  var sliderTimer;

  if (slides.length > 1) {
    slides.forEach(function (_, i) {
      var dot = document.createElement('button');
      if (i === 0) dot.classList.add('active');
      dot.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      dot.addEventListener('click', function () { goToSlide(i); resetTimer(); });
      dotsWrap.appendChild(dot);
    });

    function goToSlide(index) {
      slides[current].classList.remove('active');
      dotsWrap.children[current].classList.remove('active');
      current = index;
      slides[current].classList.add('active');
      dotsWrap.children[current].classList.add('active');
    }

    function nextSlide() {
      goToSlide((current + 1) % slides.length);
    }

    function resetTimer() {
      clearInterval(sliderTimer);
      sliderTimer = setInterval(nextSlide, 5000);
    }

    resetTimer();
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Animated counters ---------- */
  function animateNumber(el) {
    var target = parseInt(el.getAttribute('data-number'), 10) || 0;
    var duration = 1400;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = Math.min((timestamp - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target;
      }
    }
    requestAnimationFrame(step);
  }

  var counterEls = document.querySelectorAll('.number[data-number]');
  if ('IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counterEls.forEach(function (el) { counterObserver.observe(el); });
  }

  /* ---------- Animated skill bars ---------- */
  var barEls = document.querySelectorAll('.progress-bar[data-value]');
  if ('IntersectionObserver' in window) {
    var barObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var bar = entry.target;
          var value = bar.getAttribute('data-value');
          requestAnimationFrame(function () { bar.style.width = value + '%'; });
          barObserver.unobserve(bar);
        }
      });
    }, { threshold: 0.4 });
    barEls.forEach(function (el) { barObserver.observe(el); });
  } else {
    barEls.forEach(function (el) { el.style.width = el.getAttribute('data-value') + '%'; });
  }

  /* ---------- Active nav link on scroll (scrollspy) ---------- */
  var sections = document.querySelectorAll('section[id]');
  var navLinks = document.querySelectorAll('.nav-link');

  function onScrollSpy() {
    var scrollPos = window.scrollY + 120;
    sections.forEach(function (section) {
      var top = section.offsetTop;
      var bottom = top + section.offsetHeight;
      var id = section.getAttribute('id');
      var link = document.querySelector('.nav-link[href="#' + id + '"]');
      if (!link) return;
      if (scrollPos >= top && scrollPos < bottom) {
        navLinks.forEach(function (l) { l.classList.remove('active'); });
        link.classList.add('active');
      }
    });
  }
  window.addEventListener('scroll', onScrollSpy, { passive: true });
  onScrollSpy();

});