'use strict';
/* Social feed: scroll-linked phone (homepage), likes with double-tap hearts,
   swipeable carousels, share, story-highlight filters and feed/grid tabs (projects page). */
(() => {
  const html = document.documentElement;
  const motionOK = matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';

  // Elements inside posts and the phone animate as a unit, not one by one.
  $$('.post .rv, .phone .rv, .post .ld').forEach(el => el.classList.remove('rv', 'rv-wipe'));

  /* ---------- Likes (saved in this browser only) ---------- */
  let liked = new Set();
  try { liked = new Set(JSON.parse(localStorage.getItem('jf-likes') || '[]')); } catch (e) {}
  const save = () => { try { localStorage.setItem('jf-likes', JSON.stringify([...liked])); } catch (e) {} };
  const paint = key => {
    $$(`.like[data-key="${key}"]`).forEach(b => {
      const on = liked.has(key);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Unlike' : 'Like');
    });
    $$(`.post-liked[data-key="${key}"]`).forEach(p => { p.textContent = liked.has(key) ? 'Liked by you ♡' : ''; });
  };
  const setLike = (key, on) => { on ? liked.add(key) : liked.delete(key); save(); paint(key); };
  $$('.like').forEach(b => {
    paint(b.dataset.key);
    b.addEventListener('click', e => { e.preventDefault(); setLike(b.dataset.key, !liked.has(b.dataset.key)); });
  });
  const burst = box => {
    if (!motionOK) return;
    const h = document.createElement('span');
    h.className = 'burst'; h.innerHTML = HEART;
    box.append(h);
    setTimeout(() => h.remove(), 950);
  };
  $$('[data-dbl]').forEach(box => {
    let last = 0;
    const like = () => { setLike(box.dataset.dbl, true); burst(box); };
    box.addEventListener('dblclick', e => { e.preventDefault(); like(); });
    box.addEventListener('touchend', e => {
      const now = Date.now();
      if (now - last < 300) { e.preventDefault(); like(); last = 0; } else last = now;
    });
  });

  /* ---------- Share ---------- */
  const toast = msg => {
    const t = document.createElement('div');
    t.className = 'toast-mini'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.append(t); setTimeout(() => t.remove(), 2300);
  };
  $$('.share').forEach(b => b.addEventListener('click', async e => {
    e.preventDefault();
    const url = new URL(b.dataset.url, location.href).href, title = b.dataset.title;
    try {
      if (navigator.share) { await navigator.share({ title, url }); return; }
      await navigator.clipboard.writeText(url); toast('Link copied');
    } catch (err) { if (err && err.name !== 'AbortError') toast(url); }
  }));

  /* ---------- Carousels ---------- */
  $$('.car').forEach(car => {
    const track = $('.car-track', car);
    if (!track) return;
    const slides = [...track.children], n = slides.length;
    const count = $('.car-n', car), dots = $$('.dots i', car.parentElement), prev = $('.car-btn.prev', car), next = $('.car-btn.next', car);
    if (n < 2) return;
    const at = () => Math.round(track.scrollLeft / track.clientWidth);
    const update = () => {
      const i = Math.min(n - 1, Math.max(0, at()));
      if (count) count.textContent = `${i + 1}/${n}`;
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === n - 1;
    };
    let q = false;
    track.addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; update(); }); } }, { passive: true });
    const go = step => track.scrollTo({ left: (at() + step) * track.clientWidth, behavior: motionOK ? 'smooth' : 'auto' });
    prev?.addEventListener('click', () => go(-1));
    next?.addEventListener('click', () => go(1));
    update();
  });

  /* ---------- Filters (story highlights) + feed/grid tabs ---------- */
  const hl = $$('.highlights button');
  if (hl.length) {
    const items = $$('[data-cat]').filter(el => el.matches('.post, .tile'));
    const pick = cat => {
      if (!hl.some(b => b.dataset.cat === cat)) cat = 'all';
      hl.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
      items.forEach(el => { el.hidden = cat !== 'all' && el.dataset.cat !== cat; });
      const u = new URL(location.href);
      if (cat === 'all') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
      history.replaceState(null, '', u);
      if (motionOK) {
        let d = 0;
        items.filter(el => !el.hidden).slice(0, 6).forEach(el => {
          el.classList.remove('rise'); void el.offsetWidth;
          el.style.setProperty('--d', `${d}ms`); d += 70; el.classList.add('rise');
        });
      }
    };
    hl.forEach(b => b.addEventListener('click', () => pick(b.dataset.cat)));
    pick(new URL(location.href).searchParams.get('cat') || 'all');
  }
  const tabs = $$('.tabs [role="tab"]');
  if (tabs.length) {
    const wrap = $('.feed-card');
    const sel = view => {
      tabs.forEach(t => {
        const on = t.dataset.view === view;
        t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).hidden = !on;
      });
      wrap.classList.toggle('view-grid', view === 'grid');
    };
    tabs.forEach(t => {
      t.addEventListener('click', () => sel(t.dataset.view));
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const i = (tabs.indexOf(t) + 1) % tabs.length; tabs[i].focus(); sel(tabs[i].dataset.view);
      });
    });
    sel('feed');
  }

  /* ---------- Posts rise in as you scroll ---------- */
  if (motionOK && 'IntersectionObserver' in window) {
    const posts = $$('.post').filter(p => p.getBoundingClientRect().top > innerHeight);
    posts.forEach(p => p.classList.add('pre'));
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target); e.target.classList.add('rise'); e.target.classList.remove('pre');
    }), { rootMargin: '0px 0px -8% 0px' });
    posts.forEach(p => io.observe(p));
  }

  /* ---------- Homepage: the phone scrolls as the page scrolls ---------- */
  const track = $('.feed-track'), screen = $('.phone-screen');
  if (track && screen && motionOK) {
    html.classList.add('feedfx');
    const stage = $('.feed-stage', track), posts = $$('.p-post', screen);
    const meter = $('.feed-meter'), num = $('.feed-meter .n'), bar = $('.feed-meter i');
    let dist = 0;
    const layout = () => {
      track.style.height = '';
      dist = Math.max(0, screen.scrollHeight - screen.clientHeight);
      track.style.height = `${stage.offsetHeight + dist * 0.9}px`;
      update();
    };
    const update = () => {
      const r = track.getBoundingClientRect(), room = r.height - stage.offsetHeight;
      const p = room > 0 ? Math.min(1, Math.max(0, -r.top / room)) : 0;
      screen.scrollTop = p * dist;
      if (bar) bar.style.setProperty('--p', p.toFixed(3));
      if (num && posts.length) {
        let i = 0;
        posts.forEach((el, k) => { if (el.offsetTop - screen.scrollTop < screen.clientHeight * 0.45) i = k; });
        num.textContent = i + 1;
      }
      if (meter) meter.classList.toggle('done', p > 0.98);
    };
    let q = false;
    addEventListener('scroll', () => { if (!q) { q = true; requestAnimationFrame(() => { q = false; update(); }); } }, { passive: true });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(layout, 150); });
    addEventListener('load', layout);
    layout();
    // Keyboard users: focusing a link inside the phone scrolls the page to it.
    screen.addEventListener('focusin', e => {
      const post = e.target.closest('.p-post, .p-end'); if (!post || dist === 0) return;
      const room = track.offsetHeight - stage.offsetHeight;
      const p = Math.min(1, post.offsetTop / dist);
      scrollTo({ top: track.getBoundingClientRect().top + scrollY + p * room, behavior: 'auto' });
    });
  }
})();
