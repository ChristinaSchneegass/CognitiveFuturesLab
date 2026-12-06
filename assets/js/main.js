// Cognitive Futures Lab — small progressive enhancements. The site works without JS.
(function () {
  document.documentElement.classList.remove('no-js');

  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Pages where several menu items point at sections of the same page (News/Blog, Contact/Work with us/Partners):
  // highlight whichever of those sections is in view.
  var spies = document.querySelectorAll('[data-spy]');
  if (spies.length && 'IntersectionObserver' in window) {
    var keys = [];
    spies.forEach(function (el) { var k = el.getAttribute('data-spy'); if (keys.indexOf(k) < 0) keys.push(k); });
    var spyLinks = Array.prototype.filter.call(document.querySelectorAll('[data-nav]'), function (a) {
      return keys.indexOf(a.getAttribute('data-nav')) > -1;
    });
    var setCurrent = function (key) {
      spyLinks.forEach(function (a) {
        if (a.getAttribute('data-nav') === key) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
      });
    };
    var fromHash = location.hash && document.querySelector('[data-spy]' + location.hash);
    if (fromHash) setCurrent(fromHash.getAttribute('data-spy'));
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setCurrent(en.target.getAttribute('data-spy')); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spies.forEach(function (el) { spy.observe(el); });
    // close the mobile menu after jumping within the page
    spyLinks.forEach(function (a) {
      a.addEventListener('click', function () {
        if (nav) { nav.classList.remove('is-open'); if (toggle) toggle.setAttribute('aria-expanded', 'false'); }
      });
    });
  }

  // About page: highlight the section-menu item for the part of the page being read
  var tocLinks = document.querySelectorAll('.toc-bar a[href^="#"]');
  if (tocLinks.length && 'IntersectionObserver' in window) {
    var markToc = function (id) {
      tocLinks.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) {
          a.setAttribute('aria-current', 'true');
          if (a.scrollIntoView && a.parentNode.parentNode.scrollWidth > a.parentNode.parentNode.clientWidth) {
            a.parentNode.parentNode.scrollLeft = a.offsetLeft - 16;   // keep the active item visible on phones
          }
        } else a.removeAttribute('aria-current');
      });
    };
    var tocObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) markToc(en.target.id); });
    }, { rootMargin: '-35% 0px -60% 0px' });
    tocLinks.forEach(function (a) {
      var sec = document.getElementById(a.getAttribute('href').slice(1));
      if (sec) tocObs.observe(sec);
    });
  }

  // People page: open the bio when arriving via a link like people.html#jun-hu
  var openTarget = function () {
    if (!location.hash) return;
    var el = document.getElementById(location.hash.slice(1));
    var d = el && el.querySelector('details');
    if (d) d.open = true;
  };
  openTarget();
  window.addEventListener('hashchange', openTarget);

  // Gentle reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && els.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('is-visible'); });
  }
})();
