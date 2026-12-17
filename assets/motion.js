'use strict';
/* Motion layer: intro, load sequence, scroll reveals, counters and pointer effects.
   Content is only hidden when this script runs and the visitor allows motion. */
(() => {
  const html = document.documentElement;
  const motionOK = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const raf = fn => { let queued = false; return (...a) => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; fn(...a); }); }; };

  /* ---------- Header + scroll progress ---------- */
  const headerAndProgress = () => {
    const header = $('header');
    const bar = document.createElement('div');
    bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
    document.body.prepend(bar);
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY, max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      if (header) {
        header.classList.toggle('scrolled', y > 8);
        const menuOpen = !!$('#primary-navigation.open');
        if (!motionOK || menuOpen || y < 140 || y < last - 6) header.classList.remove('nav-hide');
        else if (y > last + 6) header.classList.add('nav-hide');
      }
      last = y;
    };
    window.addEventListener('scroll', raf(update), { passive: true });
    window.addEventListener('resize', raf(update), { passive: true });
    header?.addEventListener('focusin', () => header.classList.remove('nav-hide'));
    update();
  };

  /* ---------- Back to top ---------- */
  const backToTop = () => {
    $$('.to-top').forEach(btn => btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: motionOK ? 'smooth' : 'auto' });
      $('#main-content')?.focus({ preventScroll: true });
    }));
  };

  /* ---------- Split a heading into words ---------- */
  const splitWords = (h, start, step) => {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    let i = 0;
    [...h.childNodes].forEach(node => {
      if (node.nodeType === 3) {
        const frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span');
          w.className = 'w'; w.textContent = part; w.setAttribute('aria-hidden', 'true');
          w.style.setProperty('--d', `${start + i++ * step}ms`);
          frag.append(w);
        });
        node.replaceWith(frag);
      } else if (node.nodeType === 1) {
        node.setAttribute('aria-hidden', 'true');
        if (node.textContent.trim()) {
          node.classList.add('ld-wipe');
          node.style.setProperty('--d', `${start + i++ * step + 60}ms`);
        }
      }
    });
    h.classList.add('split');
    return start + i * step;
  };

  const addSwash = em => {
    if (!em || !em.textContent.trim()) return;
    const span = document.createElement('span');
    span.className = 'swash';
    while (em.firstChild) span.append(em.firstChild);
    span.insertAdjacentHTML('beforeend', '<svg class="swash-svg" viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 13 C 70 4, 150 3, 225 7 S 290 12, 297 6"/></svg>');
    em.append(span);
    const d = parseFloat(em.style.getPropertyValue('--d')) || 0;
    span.querySelector('path').style.setProperty('--d', `${d + 850}ms`);
  };

  /* ---------- Load sequence for the first section of each page ---------- */
  const loadSequence = () => {
    const first = $('main > .card:first-child');
    if (!first) return;
    let d = 90;
    const step = first.classList.contains('hero') ? 95 : 75;
    const tag = (el, cls = 'ld') => { el.classList.add(cls); el.style.setProperty('--d', `${d}ms`); d += step; };
    const handle = el => {
      if (el.matches('h1')) {
        d = splitWords(el, d, 75) + 80;
        if (el.closest('.hero')) addSwash(el.querySelector('em'));
        return;
      }
      if (el.matches('.script')) return tag(el, 'ld-wipe');
      if (el.matches('.detail-head')) {
        [...el.children].forEach(c => (c.matches('.facts') ? tag(c) : [...c.children].forEach(handle)));
        return;
      }
      if (el.matches('.filters')) { [...el.children].forEach(b => tag(b)); return; }
      tag(el);
    };
    if (first.classList.contains('hero')) {
      [...(first.firstElementChild?.children || [])].forEach(handle);
      const set = (el, cls, ms) => { if (!el) return; el.classList.add(cls); el.style.setProperty('--d', `${ms}ms`); };
      set($('.portrait-blob', first), 'ld-pop', 250);
      set($('.portrait-photo', first), 'ld-photo', 380);
      set($('.portrait-ring', first), 'ld-fade', 800);
      $$('.spark', first).forEach((s, i) => set(s, 'ld-pop', 1100 + i * 160));
      set($('.portrait-badge', first), 'ld-pop', 1450);
    } else {
      [...first.children].forEach(handle);
    }
  };

  /* ---------- Scroll reveals ---------- */
  const reveals = () => {
    if (!('IntersectionObserver' in window)) return;
    const first = $('main > .card:first-child');
    const selector = [
      '.marquee', 'main .card .script', 'main .card .eyebrow', 'main .card h2', 'main .card .lead',
      'main .card > p', 'main .card .center > p', 'main .card > .btn', 'main .card .grid > div > p',
      '.proj', '.skill', '.stat', '.numbers > div', '.points > div', '.gallery2 figure', '.timeline .item',
      '.contact-line', '.cat-head', '.boone-doc', '.highlight', '.facts', '.pdf-wrap', 'main .card form',
      'main .card .tags', '.next .btn', '.cta > *'
    ].join(',');
    const items = [];
    $$(selector).forEach(el => {
      if (first && first.contains(el)) return;
      if (el.parentElement.closest('.rv')) return;
      el.classList.add('rv');
      if (el.matches('.script')) {
        const wi = document.createElement('span');
        wi.className = 'wi';
        while (el.firstChild) wi.append(el.firstChild);
        el.append(wi);
        el.classList.add('rv-wipe');
      }
      items.push(el);
    });
    html.classList.add('io');
    const settle = el => {
      const wait = (parseFloat(el.style.getPropertyValue('--d')) || 0) + (el.classList.contains('rv-wipe') ? 1450 : 1700);
      setTimeout(() => { el.classList.remove('rv', 'rv-wipe', 'in'); el.style.removeProperty('--d'); }, wait);
    };
    const io = new IntersectionObserver(entries => {
      let i = 0;
      entries.filter(e => e.isIntersecting)
        .sort((a, b) => (a.target.compareDocumentPosition(b.target) & 4 ? -1 : 1))
        .forEach(e => {
          const el = e.target;
          el.style.setProperty('--d', `${Math.min(i++, 6) * 95}ms`);
          el.classList.add('in');
          io.unobserve(el);
          settle(el);
        });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0 });
    items.forEach(el => {
      if (el.getBoundingClientRect().bottom < 0) { el.classList.remove('rv', 'rv-wipe'); return; }
      io.observe(el);
    });
    window.addEventListener('beforeprint', () => items.forEach(el => el.classList.add('in')));
  };

  /* ---------- Count-up numbers ---------- */
  const counters = () => {
    const els = $$('[data-count]');
    if (!els.length || !motionOK || !('IntersectionObserver' in window)) return;
    const run = el => {
      const to = +el.dataset.count, from = +(el.dataset.from || 0), dur = 1700, t0 = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur), eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = Math.round(from + (to - from) * eased);
        if (p < 1) requestAnimationFrame(tick);
      };
      el.textContent = from;
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { io.unobserve(e.target); run(e.target); }
    }), { threshold: 0.5 });
    els.forEach(el => io.observe(el));
  };

  /* ---------- Call-to-action glow + twinkles ---------- */
  const ctaFx = () => {
    const spots = [[7, 22, 1.4, 0], [91, 18, 1, 1.1], [14, 80, .9, 2.2], [86, 76, 1.5, .6], [50, 9, .8, 1.7], [96, 50, .9, 2.8], [3, 52, .8, 3.3]];
    $$('.cta').forEach(cta => {
      spots.forEach(([x, y, size, delay]) => {
        const s = document.createElement('span');
        s.className = 'tw'; s.setAttribute('aria-hidden', 'true');
        s.style.cssText = `left:${x}%;top:${y}%;font-size:${size}rem`;
        s.innerHTML = `<b style="animation-delay:${delay}s">✦</b>`;
        cta.append(s);
      });
      if (!finePointer) return;
      cta.addEventListener('pointermove', raf(e => {
        const r = cta.getBoundingClientRect();
        cta.style.setProperty('--mx', `${e.clientX - r.left}px`);
        cta.style.setProperty('--my', `${e.clientY - r.top}px`);
      }));
    });
  };

  /* ---------- Pointer effects (desktop) ---------- */
  const heroParallax = () => {
    const hero = $('.hero'), portrait = $('.profile-portrait');
    if (!hero || !portrait) return;
    hero.addEventListener('pointermove', raf(e => {
      const r = hero.getBoundingClientRect();
      portrait.style.setProperty('--px', (((e.clientX - r.left) / r.width) - 0.5).toFixed(3) * 2);
      portrait.style.setProperty('--py', (((e.clientY - r.top) / r.height) - 0.5).toFixed(3) * 2);
    }));
    hero.addEventListener('pointerleave', () => { portrait.style.setProperty('--px', 0); portrait.style.setProperty('--py', 0); });
  };

  const tilt = () => {
    $$('.proj').forEach(card => {
      card.addEventListener('pointermove', raf(e => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${e.clientX - r.left}px`);
        card.style.setProperty('--my', `${e.clientY - r.top}px`);
        if (card.classList.contains('rv')) return;
        card.classList.add('tilting');
        card.style.transform = `perspective(1000px) rotateX(${((0.5 - y) * 6).toFixed(2)}deg) rotateY(${((x - 0.5) * 7).toFixed(2)}deg) translateY(-8px)`;
      }));
      card.addEventListener('pointerleave', () => { card.classList.remove('tilting'); card.style.transform = ''; });
    });
  };

  const magnetic = () => {
    $$('.btn, .to-top, .nav .pill').forEach(btn => {
      btn.addEventListener('pointermove', raf(e => {
        if (btn.classList.contains('rv')) return;
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.22, y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      }));
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  };

  /* ---------- Intro curtain (homepage, first visit of the session) ---------- */
  const intro = () => {
    if (!html.classList.contains('intro')) { html.classList.add('ready'); return; }
    const screen = document.createElement('div');
    screen.className = 'intro-screen';
    screen.setAttribute('aria-hidden', 'true');
    screen.innerHTML = '<div><div class="intro-name">Jenna Ferguson</div><div class="intro-line"></div><div class="intro-sub">PR &amp; Marketing</div></div>';
    document.body.append(screen);
    html.classList.add('intro-lock');
    html.classList.remove('intro');
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      screen.classList.add('out');
      html.classList.remove('intro-lock');
      html.classList.add('ready');
      window.removeEventListener('keydown', end);
      setTimeout(() => screen.remove(), 1100);
    };
    const fontsReady = document.fonts?.load ? document.fonts.load('400 1em "Pinyon Script"') : Promise.resolve();
    Promise.race([fontsReady, new Promise(r => setTimeout(r, 700))]).catch(() => {}).then(() => {
      if (ended) return;
      screen.classList.add('play');
      setTimeout(end, 1500);
    });
    screen.addEventListener('click', end);
    window.addEventListener('keydown', end);
  };

  const init = () => {
    headerAndProgress();
    backToTop();
    if (!motionOK) { addSwash($('.hero h1 em')); html.classList.remove('intro'); html.classList.add('ready'); return; }
    loadSequence();
    reveals();
    counters();
    ctaFx();
    if (finePointer) { heroParallax(); tilt(); magnetic(); }
    intro();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
