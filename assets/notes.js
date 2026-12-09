/* TopDevOps notes: normalize TOC position + reading progress + sticky TOC scroll-spy */
(function () {
  'use strict';
  if (!document.body || !document.body.classList.contains('notes-article')) return;

  // --- 1. Always put TOC at the top of content (inside .wrap) ---
  // Some notes place <div class="toc sticky-toc"> as a sibling AFTER .wrap
  // → on mobile it ends up at the bottom. Move it to the start of .wrap.
  (function normalizeTocPosition() {
    var toc = document.querySelector('.toc');
    if (!toc) return;

    var wrap = document.querySelector('.wrap');
    if (!wrap) return;

    // Already a descendant of .wrap → leave as is (but ensure near top)
    if (wrap.contains(toc)) {
      // If it's buried deep after lots of content, pull it up
      var main = wrap.querySelector('.notes-main') || wrap;
      // Prefer right after title / lead / controls if present
      var anchor = main.querySelector('h1, .lead, .intro, .controls, .meta');
      if (anchor && anchor.parentNode === main && toc.parentNode === main) {
        var after = anchor.nextElementSibling;
        // Skip if already immediately after a short header block
        if (after !== toc && !toc.previousElementSibling?.matches?.('h1, .lead, .intro, .controls, .meta, .toc')) {
          // Only move if TOC is currently after substantial content
          var tocIndex = Array.prototype.indexOf.call(main.children, toc);
          if (tocIndex > 4) {
            main.insertBefore(toc, after || main.firstChild);
          }
        }
      }
      return;
    }

    // TOC is outside .wrap (typical bug: sibling after .wrap)
    // Insert as first child of .wrap (or after notes-main title block)
    var notesMain = wrap.querySelector('.notes-main');
    if (notesMain) {
      // Put TOC as first element inside notes-main so it appears under the title
      var firstContent = notesMain.querySelector('h1, .lead, .intro, p, .meta');
      if (firstContent) {
        // After the first heading/lead block
        var insertPoint = firstContent;
        // Skip consecutive header-like elements
        while (insertPoint.nextElementSibling &&
               insertPoint.nextElementSibling.matches('h1, .lead, .intro, .meta, .controls, p.lead')) {
          insertPoint = insertPoint.nextElementSibling;
        }
        notesMain.insertBefore(toc, insertPoint.nextSibling);
      } else {
        notesMain.insertBefore(toc, notesMain.firstChild);
      }
    } else {
      wrap.insertBefore(toc, wrap.firstChild);
    }
  })();

  // --- 2. Reading progress bar ---
  var bar = document.querySelector('.notes-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'notes-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // --- 3. Sticky TOC scroll-spy ---
  var tocRoot = document.querySelector('.toc.sticky-toc') || document.querySelector('.toc');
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
