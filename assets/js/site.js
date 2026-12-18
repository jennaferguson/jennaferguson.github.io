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
  /* ---------- 7. Before / after phone (transform + opacity only) ---------- */
  [].forEach.call(d.querySelectorAll('[data-demo]'), function (demo) {
    var shots = [].slice.call(demo.querySelectorAll('.ph'));
    var view = demo.querySelector('.phone__view');
    var btns = [].slice.call(demo.querySelectorAll('[data-show]'));
    var playBtn = demo.querySelector('[data-play]');
    if (shots.length < 2 || !view) return;
    var cur = -1, timer = null, playing = !reduce, seen = false, DWELL = 6400;
    var show = function (n) {
      shots.forEach(function (im, i) {
        if (i === n) {
          im.classList.remove('is-run');
          im.style.setProperty('--dist', Math.max(0, Math.round(im.getBoundingClientRect().height - view.getBoundingClientRect().height)) + 'px');
          void im.offsetWidth;
          im.classList.add('is-on');
          if (!reduce) im.classList.add('is-run');
        } else if (im.classList.contains('is-on')) {
          im.classList.remove('is-on');
          setTimeout(function () { if (!im.classList.contains('is-on')) im.classList.remove('is-run'); }, 800);
        }
      });
      cur = n;
      demo.setAttribute('data-state', n === 0 ? 'before' : 'after');
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-show') === n)); });
    };
    var tick = function () { show((cur + 1) % shots.length); };
    var start = function () { if (!timer && playing && seen) timer = setInterval(tick, DWELL); };
    var stopT = function () { if (timer) { clearInterval(timer); timer = null; } };
    var label = function () {
      if (!playBtn) return;
      playBtn.textContent = playing ? 'Pause' : 'Play';
      playBtn.setAttribute('aria-pressed', String(!playing));
    };
    btns.forEach(function (b) {
      b.addEventListener('click', function () { playing = false; stopT(); label(); show(+b.getAttribute('data-show')); });
    });
    if (playBtn) playBtn.addEventListener('click', function () {
      playing = !playing; label();
      if (playing) { show((cur + 1) % shots.length); start(); } else stopT();
    });
    label();
    show(0);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { if (!seen) { seen = true; show(0); } start(); }
          else stopT();
        });
      }, { threshold: 0.45 }).observe(view);
    } else { seen = true; }
    d.addEventListener('visibilitychange', function () { if (d.hidden) stopT(); else start(); });
  });

  /* ---------- 8. Content picker (shows one carousel at a time) ------------ */
  [].forEach.call(d.querySelectorAll('[data-picker]'), function (pk) {
    var btns = [].slice.call(pk.querySelectorAll('button[data-set]'));
    var boxes = [].slice.call(d.querySelectorAll('[data-setbox]'));
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-set');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        boxes.forEach(function (bx) {
          var on = bx.getAttribute('data-setbox') === id;
          bx.hidden = !on;
          if (on) { var t = bx.querySelector('.car__track'); if (t) t.scrollLeft = 0; }
        });
        window.dispatchEvent(new Event('resize'));
      });
    });
  });

  /* ---------- 9. Phones: scroll the tab bar so the current tab is in view ---- */
  var tabsEl = d.querySelector('.tabs');
  var curTab = tabsEl && tabsEl.querySelector('[aria-current]');
  if (curTab) {
    var offset = curTab.getBoundingClientRect().left - tabsEl.getBoundingClientRect().left + tabsEl.scrollLeft;
    tabsEl.scrollLeft = Math.max(0, offset - (tabsEl.clientWidth - curTab.offsetWidth) / 2);
  }

  /* ---------- 10. Contact: write a letter (envelope -> mailbox) -------------- */
  /* An extra, never a gate: the plain Email me buttons are always on the page.
     With a Web3Forms access key (data-key) the letter is emailed to Jenna and the
     mailbox only "confirms" once the service says it worked. Without a key the
     letter opens the visitor's own email app, and the page says exactly that. */
  var post = d.querySelector('.post');
  if (post && h.classList.contains('js')) (function () {
    var form = post.querySelector('.post__card');
    var env = post.querySelector('.env');
    var box = post.querySelector('.mb-body');
    var openBtn = post.querySelector('[data-open]');
    var err = post.querySelector('.card__err');
    var fine = post.querySelector('.card__fine');
    var rh = post.querySelector('.result__h');
    var rp = post.querySelector('.result__p');
    var rrow = post.querySelector('.result__row');
    var KEY = (post.getAttribute('data-key') || '').replace(/\s+/g, '');
    var TO = post.getAttribute('data-to');
    var state = 'closed', busy = false, timers = [];

    var set = function (s) { state = s; post.setAttribute('data-state', s); };
    var after = function (ms, fn) { timers.push(setTimeout(fn, reduce ? 0 : ms)); };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    var el = function (tag, cls, txt) { var n = d.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; };
    var mailto = function () {
      var f = form.elements;
      var body = f.body.value.trim() + '\n\n' + f.name.value.trim() + ' (' + f.email.value.trim() + ')';
      return 'mailto:' + TO + '?subject=' + encodeURIComponent('A note from your portfolio') + '&body=' + encodeURIComponent(body);
    };
    fine.textContent = KEY
      ? 'Your note is sent through Web3Forms, a form service that emails it to me.'
      : 'Sending opens your email app with your letter ready to go.';
    set('closed');

    function openIt(byKeyboard) {
      if (state !== 'closed' || busy) return;
      set('open');
      if (byKeyboard) after(350, function () { form.elements.name.focus({ preventScroll: true }); });
    }
    openBtn.addEventListener('click', function (e) { openIt(e.detail === 0); });
    env.addEventListener('click', function () { openIt(false); });

    /* distance from the envelope to the mailbox, set as CSS variables */
    function aim() {
      /* called while sealed, when the envelope has no transform yet */
      var er = env.getBoundingClientRect(), mr = box.getBoundingClientRect();
      var s = Math.min(.42, (mr.width * .78) / er.width);
      var dx = (mr.left + mr.width / 2) - (er.left + er.width / 2);
      var dy = (mr.top - er.height * s / 2 - 10) - (er.top + er.height / 2);
      post.style.setProperty('--s', s.toFixed(3));
      post.style.setProperty('--dx', dx.toFixed(1) + 'px');
      post.style.setProperty('--dy', dy.toFixed(1) + 'px');
      post.style.setProperty('--drop', (er.height * s + 34).toFixed(1) + 'px');
    }

    function deliver() {
      var f = form.elements;
      if (!KEY) return Promise.resolve({ ok: true, sent: false });
      var ctl = ('AbortController' in window) ? new AbortController() : null;
      var t = ctl ? setTimeout(function () { ctl.abort(); }, 15000) : 0;
      return fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          access_key: KEY,
          subject: 'A letter from your portfolio',
          from_name: 'Portfolio letter',
          name: f.name.value.trim(), email: f.email.value.trim(), message: f.body.value.trim()
        }),
        signal: ctl ? ctl.signal : undefined
      }).then(function (r) {
        return r.json().then(function (j) { return { ok: r.ok && j && j.success === true, sent: true }; });
      }).catch(function () { return { ok: false, sent: true }; }).then(function (res) { clearTimeout(t); return res; });
    }

    function fail() {
      busy = false;
      err.textContent = '';
      err.appendChild(d.createTextNode('That didn\u2019t go through. Please try again, or '));
      var a = el('a', '', 'email me instead'); a.href = mailto();
      err.appendChild(a); err.appendChild(d.createTextNode(' (' + TO + ').'));
      err.hidden = false;
      set('open');
    }

    function finish(res, name) {
      aim();
      set('going');
      after(1050, function () {
        if (res.sent) post.setAttribute('data-ok', '');
        set('dropped');
        rrow.textContent = '';
        var first = (name || '').split(/\s+/)[0];
        if (res.sent) {
          rh.textContent = 'your letter is on its way';
          rp.textContent = (first ? 'Thank you, ' + first + '. ' : '') + 'Your note is in my inbox now, and I can reply to the email you gave me.';
          var again = el('button', 'btn btn--ghost', 'Write another'); again.type = 'button';
          again.addEventListener('click', function () { form.reset(); err.hidden = true; busy = false; post.removeAttribute('data-ok'); set('closed'); });
          rrow.appendChild(again);
        } else {
          rh.textContent = 'almost there';
          rp.textContent = 'Your email app should be opening with your letter ready. Press send there. Nothing is sent until you do.';
          var link = el('a', 'btn', 'Open my email app'); link.href = mailto();
          var edit = el('button', 'btn btn--ghost', 'Edit my letter'); edit.type = 'button';
          edit.addEventListener('click', function () { busy = false; set('open'); });
          rrow.appendChild(link); rrow.appendChild(edit);
          after(400, function () { window.location.href = mailto(); });
        }
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      if (form.elements.botcheck && form.elements.botcheck.checked) return; /* a bot: do nothing */
      if (!form.checkValidity()) { form.reportValidity(); return; }
      busy = true; err.hidden = true; clear();
      var name = form.elements.name.value.trim();
      post.removeAttribute('data-ok');
      set('sealed');
      var minimum = new Promise(function (ok) { after(1500, ok); });
      Promise.all([deliver(), minimum]).then(function (r) {
        if (!r[0].ok) { fail(); return; }
        finish(r[0], name);
      });
    });
  })();
})();
