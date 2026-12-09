/* TopDevOps notes: normalize TOC position + reading progress + sticky TOC scroll-spy */
(function () {
  'use strict';
  if (!document.body || !document.body.classList.contains('notes-article')) return;

  // Pick the real TOC: the .toc with the most in-page links (ignore empty nav stubs)
  function findBestToc() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('.toc'));
    if (!nodes.length) return null;
    var best = null;
    var bestCount = -1;
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i].querySelectorAll('a[href^="#"]').length;
      if (n > bestCount) {
        bestCount = n;
        best = nodes[i];
      }
    }
    // Prefer one that actually has links; otherwise first .toc
    return bestCount > 0 ? best : nodes[0];
  }

  // Hide empty TOC stubs (e.g. <nav class="toc sticky-toc"> without links)
  (function hideEmptyTocs() {
    var nodes = document.querySelectorAll('.toc');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].querySelectorAll('a[href^="#"]').length === 0) {
        nodes[i].style.display = 'none';
        nodes[i].setAttribute('aria-hidden', 'true');
        nodes[i].classList.add('toc-empty-stub');
      }
    }
  })();

  // --- 1. TOC must be a direct child of .wrap (sibling of .notes-main) ---
  (function normalizeTocPosition() {
    var toc = findBestToc();
    if (!toc) return;

    var wrap = document.querySelector('.wrap');
    if (!wrap) return;

    // Already a direct child of .wrap → done
    if (toc.parentNode === wrap) return;

    var notesMain = wrap.querySelector('.notes-main');

    if (notesMain && notesMain.parentNode === wrap) {
      if (notesMain.nextSibling) {
        wrap.insertBefore(toc, notesMain.nextSibling);
      } else {
        wrap.appendChild(toc);
      }
      return;
    }

    wrap.insertBefore(toc, wrap.firstChild);
  })();

  // --- 2. Reading progress bar (top) ---
  var bar = document.querySelector('.notes-progress');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'notes-progress';
    bar.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // --- 3. Sticky TOC scroll-spy (highlight current section) ---
  var tocRoot = findBestToc();
  var tocLinks = tocRoot
    ? Array.prototype.slice.call(tocRoot.querySelectorAll('a[href^="#"]'))
    : [];

  var sections = tocLinks.map(function (a) {
    var raw = a.getAttribute('href') || '';
    var id = raw.charAt(0) === '#' ? raw.slice(1) : raw;
    var el = null;
    try {
      el = document.getElementById(id) || document.getElementById(decodeURIComponent(id));
    } catch (e) {
      el = document.getElementById(id);
    }
    // Fallback: match h2/h3 id if section wrapper uses short id
    if (!el && id) {
      el = document.querySelector('[id="' + id.replace(/"/g, '') + '"]');
    }
    return el ? { el: el, link: a } : null;
  }).filter(Boolean);

  function update() {
    var doc = document.documentElement;
    var scrollTop = window.pageYOffset || doc.scrollTop || 0;
    var height = (doc.scrollHeight - window.innerHeight) || 1;
    var p = Math.min(100, Math.max(0, (scrollTop / height) * 100));
    bar.style.width = p.toFixed(2) + '%';

    if (!sections.length) return;

    // Active section = last one whose top is above the offset line
    var offset = Math.min(160, Math.max(90, window.innerHeight * 0.2));
    var current = sections[0];
    for (var i = 0; i < sections.length; i++) {
      var top = sections[i].el.getBoundingClientRect().top;
      if (top <= offset) current = sections[i];
    }

    // Near bottom of page → force last section active
    if (scrollTop + window.innerHeight >= doc.scrollHeight - 8) {
      current = sections[sections.length - 1];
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
