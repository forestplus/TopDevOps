/* TopDevOps notes: reading progress + sticky TOC scroll-spy */
(function () {
  'use strict';
  if (!document.body || !document.body.classList.contains('notes-article')) return;

  var bar = document.querySelector('.notes-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'notes-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(bar, document.body.firstChild);
  }

  var tocRoot = document.querySelector('.toc.sticky-toc');
  var tocLinks = tocRoot
    ? Array.prototype.slice.call(tocRoot.querySelectorAll('a[href^="#"]'))
    : [];

  var sections = tocLinks.map(function (a) {
    var raw = a.getAttribute('href') || '';
    var id = raw.charAt(0) === '#' ? raw.slice(1) : raw;
    try { id = decodeURIComponent(id); } catch (e) {}
    if (!id) return null;
    var el = document.getElementById(id);
    return el ? { el: el, link: a } : null;
  }).filter(Boolean);

  function update() {
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop || 0;
    var height = (doc.scrollHeight - window.innerHeight) || 1;
    var p = Math.min(100, Math.max(0, (scrollTop / height) * 100));
    bar.style.width = p.toFixed(2) + '%';

    if (!sections.length) return;
    var offset = Math.min(140, Math.max(80, window.innerHeight * 0.18));
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].el.getBoundingClientRect().top;
      if (top <= offset) current = sections[i];
    }
    for (var j = 0; j < tocLinks.length; j++) {
      tocLinks[j].classList.toggle('is-active', current && tocLinks[j] === current.link);
    }
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      update();
      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', update);
  } else {
    update();
  }
})();
