(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initProgressBar() {
    var bar = document.getElementById('progressBar');
    if (!bar) return;

    var ticking = false;

    function update() {
      var doc = document.documentElement;
      var scrollable = doc.scrollHeight - doc.clientHeight;
      var progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
      bar.style.width = Math.min(100, Math.max(0, progress)) + '%';
      ticking = false;
    }

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  function initReveal() {
    var sections = document.querySelectorAll('main section');
    if (!sections.length) return;

    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('show');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    sections.forEach(function (section) {
      section.classList.add('hidden'); 
      observer.observe(section);
    });
  }

  function initGallery() {
    var container = document.querySelector('#gallery .gallery, #gallery .gallery-grid');
    if (!container) return;

    container.classList.remove('gallery-grid');
    container.classList.add('gallery');

    Array.prototype.slice.call(container.children).forEach(function (child) {
      if (child.tagName === 'IMG') {
        var wrapper = document.createElement('div');
        wrapper.className = 'gallery-item';
        container.insertBefore(wrapper, child);
        wrapper.appendChild(child);
      }
    });

    container.querySelectorAll('.gallery-item img').forEach(function (img) {
      img.setAttribute('loading', 'lazy');
      function done() { img.classList.add('loaded'); }
      if (img.complete) {
        done();
      } else {
        img.addEventListener('load', done);
        img.addEventListener('error', done);
      }
    });
  }

  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        var id = link.getAttribute('href');
        if (id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
        if (history.pushState) history.pushState(null, '', id);
      });
    });
  }

  function initYear() {
    var paragraphs = document.querySelectorAll('footer p');
    var last = paragraphs[paragraphs.length - 1];
    if (!last) return;
    last.innerHTML = last.innerHTML.replace(/(&copy;|©)\s*\d{4}/, '$1 ' + new Date().getFullYear());
  }

  function init() {
    initProgressBar();
    initReveal();
    initGallery();
    initSmoothScroll();
    initYear();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();