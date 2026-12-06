/* TopDevOps notes: reading progress + sticky TOC scroll-spy */
(function () {
  'use strict';
  if (!document.body.classList.contains('notes-article')) return;

  // Reading progress bar
  var bar = document.querySelector('.notes-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'notes-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
  }

  var tocLinks = Array.prototype.slice.call(
    document.querySelectorAll('.toc.sticky-toc a[href^="#"]')
  );
  var sections = tocLinks
    .map(function (a) {
      var id = decodeURIComponent((a.getAttribute('href') || '').slice(1));
      if (!id) return null;
      var el = document.getElementById(id);
      return el ? { id: id, el: el, link: a } : null;
    })
    .filter(Boolean);

  function onScroll() {
    var doc = document.documentElement;
    var scrollTop = window.scrollY || doc.scrollTop || 0;
    var height = (doc.scrollHeight - doc.clientHeight) || 1;
    var p = Math.min(100, Math.max(0, (scrollTop / height) * 100));
    bar.style.width = p.toFixed(2) + '%';

    if (!sections.length) return;
    var offset = 120;
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].el.getBoundingClientRect();
      if (rect.top <= offset) current = sections[i];
    }
    tocLinks.forEach(function (a) {
      a.classList.toggle('is-active', current && a === current.link);
    });
  }

  var ticking = false;
  window.addEventListener(
    'scroll',
    function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          onScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );
  window.addEventListener('resize', onScroll, { passive: true });
  onScroll();
})();
