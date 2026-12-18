/* Jenna Ferguson portfolio — behaviour layer.
   Everything here is an enhancement: the site reads and works without it,
   and an unstarted script can never leave content hidden (see CSS failsafes). */
(function () {
  'use strict';
  var d = document, h = d.documentElement;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'jf-seen';

  /* ---------- 1. Folder intro ---------------------------------------- */
  var intro = d.getElementById('intro');
  var main = d.getElementById('main');
  /* already seen this visit: drop the overlay entirely so nothing stays inert */
  if (intro && h.classList.contains('seen')) { intro.remove(); intro = null; }
  if (intro) {
    h.classList.add('intro-ready');
    var scene = intro.querySelector('.scene');
    var cta = intro.querySelector('.intro__cta');
    var skip = intro.querySelector('.intro__skip');
    var done = false, opening = false;
    if (main) main.setAttribute('inert', '');
    var stop = function (e) { e.preventDefault(); };
    intro.addEventListener('wheel', stop, { passive: false });
    intro.addEventListener('touchmove', stop, { passive: false });

    var finish = function () {
      if (done) return; done = true;
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      h.classList.add('seen', 'hub-done');
      if (main) main.removeAttribute('inert');
      intro.remove();
      window.scrollTo(0, 0);
      var t = d.querySelector('.hub h1');
      if (t) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    };
    var open = function () {
      if (opening || done) return; opening = true;
      if (reduce) { finish(); return; }
      d.body.classList.add('hub-in');
      intro.classList.add('is-opening');
      intro.addEventListener('animationend', function (e) {
        if (e.target === intro && e.animationName === 'introOut') finish();
      });
      setTimeout(finish, 1800); /* belt and braces */
    };
    scene && scene.addEventListener('click', open);
    cta && cta.addEventListener('click', open);
    skip && skip.addEventListener('click', finish);
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !done) finish(); });
  }

  /* ---------- 2. Hub: chosen folder opens, then we go -------------------- */
  var hub = d.querySelector('.hub');
  if (hub) {
    hub.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a.folder');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
      if (reduce) return;
      e.preventDefault();
      hub.classList.add('is-leaving');
      a.classList.add('is-picked');
      setTimeout(function () { location.href = a.href; }, 430);
    });
    /* coming back with the browser's back button: reset the open state */
    window.addEventListener('pageshow', function (e) {
      if (!e.persisted) return;
      hub.classList.remove('is-leaving');
      hub.querySelectorAll('.is-picked').forEach(function (n) { n.classList.remove('is-picked'); });
    });
  }

  /* ---------- 3. Work filters ------------------------------------------- */
  var filters = d.querySelector('.filters');
  if (filters) {
    var items = [].slice.call(d.querySelectorAll('.proj[data-cat]'));
    var count = d.getElementById('count');
    var apply = function (cat) {
      var n = 0;
      items.forEach(function (it) {
        var show = cat === 'all' || it.getAttribute('data-cat').split(' ').indexOf(cat) > -1;
        it.hidden = !show; if (show) n++;
      });
      [].forEach.call(filters.querySelectorAll('button'), function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-filter') === cat ? 'true' : 'false');
      });
      if (count) count.textContent = n + (n === 1 ? ' project' : ' projects');
    };
    filters.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-filter]'); if (b) apply(b.getAttribute('data-filter'));
    });
    var q = new URLSearchParams(location.search).get('cat');
    if (q && filters.querySelector('[data-filter="' + q + '"]')) apply(q); else apply('all');
  }

  /* ---------- 4. Carousels (swipe by scroll-snap; buttons are extras) ---- */
  [].forEach.call(d.querySelectorAll('.car'), function (car) {
    var track = car.querySelector('.car__track');
    var slides = [].slice.call(track.children);
    if (slides.length < 2) return;
    car.classList.add('car--multi');
    var prev = car.querySelector('.car__prev'), next = car.querySelector('.car__next');
    var count = car.querySelector('.car__count'), dots = car.querySelector('.car__dots');
    if (dots) dots.innerHTML = slides.map(function () { return '<i></i>'; }).join('');
    var idx = 0;
    var fit = function () { car.classList.toggle('car--fit', track.scrollWidth <= track.clientWidth + 2); };
    var update = function () {
      fit();
      var w = slides[0].getBoundingClientRect().width + 19;
      idx = Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / w)));
      if (count) count.textContent = (idx + 1) + ' / ' + slides.length;
      if (prev) prev.disabled = idx === 0;
      if (next) next.disabled = idx === slides.length - 1;
      if (dots) [].forEach.call(dots.children, function (dt, i) { dt.className = i === idx ? 'on' : ''; });
    };
    var go = function (i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      slides[i].scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    };
    prev && prev.addEventListener('click', function () { go(idx - 1); });
    next && next.addEventListener('click', function () { go(idx + 1); });
    track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); }
    });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- 5. Gentle reveals (one-shot, fails safe) -------------------- */
  var rv = [].slice.call(d.querySelectorAll('.rv'));
  if (rv.length) {
    if (!('IntersectionObserver' in window)) { h.classList.add('nofx'); }
    else {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.01 });
      rv.forEach(function (n) { io.observe(n); });
      setTimeout(function () { rv.forEach(function (n) { n.classList.add('in'); }); }, 3800);
    }
  }

  /* ---------- 6. Keep the current file tab in view on small screens ------- */
  var cur = d.querySelector('.tabs [aria-current="page"]');
  if (cur && cur.parentElement) {
    var tb = cur.parentElement;
    tb.scrollLeft = Math.max(0, cur.offsetLeft - (tb.clientWidth - cur.offsetWidth) / 2);
  }
})();
