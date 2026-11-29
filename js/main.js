/* =========================================================
   To My Julian — zero-lag romantic choreography
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? Math.min(ms, 200) : ms));

  const root = document.documentElement;
  const body = document.body;
  const opening = $('.opening');
  const envelope = $('#envelope');
  const openBtn = $('#open-letter');
  const story = $('#story');
  const letter = $('#letter');
  const lifetime = $('#lifetime');
  const final = $('#final');
  const progressBar = $('#read-progress');
  const windowLight = $('.window-light');
  const skyClouds = $('.sky__clouds');
  const rereadBtn = $('#reread-letter');

  let rainSync = () => {};

  /* ---------- floating petals (GPU transform only) ---------- */
  function initPetals() {
    if (reduceMotion) return;
    const layer = $('.petals');
    const count = window.innerWidth < 720 ? 5 : 7;
    const colours = [
      ['#F3DDE0', '#D9A6A9'],
      ['#F4D5C4', '#E3B3A6'],
      ['#FBE9EA', '#E6B8BB'],
      ['#F3DDE0', '#DCD6EB'],
    ];
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      const [c1, c2] = colours[i % colours.length];
      const dur = 16 + Math.random() * 10;
      p.style.cssText = [
        `--x:${(i / count) * 100 + Math.random() * (100 / count)}%`,
        `--dur:${dur.toFixed(1)}s`,
        `--delay:${(-Math.random() * dur).toFixed(1)}s`,
        `--drift:${(Math.random() * 26 - 10).toFixed(0)}vw`,
        `--size:${(8 + Math.random() * 5).toFixed(1)}px`,
        `--rot:${(Math.random() * 360).toFixed(0)}deg`,
        `--c1:${c1}`, `--c2:${c2}`,
      ].join(';');
      p.appendChild(document.createElement('i'));
      frag.appendChild(p);
    }
    layer.appendChild(frag);
    document.addEventListener('visibilitychange', () => {
      layer.style.display = document.hidden ? 'none' : '';
    });
  }

  /* ---------- stars for the other lifetime ---------- */
  function initStars() {
    const sky = $('.sky__stars');
    const spots = [
      [8, 16, 8], [16, 36, 5], [24, 10, 7], [32, 46, 6], [42, 18, 9],
      [50, 34, 5], [58, 11, 8], [67, 28, 6], [74, 44, 5], [82, 15, 7],
      [90, 38, 6], [6, 58, 5], [20, 68, 6], [36, 74, 4], [48, 60, 5],
      [64, 66, 6], [78, 72, 5], [92, 58, 5],
    ];
    const frag = document.createDocumentFragment();
    spots.forEach(([x, y, s], i) => {
      const star = document.createElement('span');
      star.className = 'star';
      star.style.cssText = `left:${x}%;top:${y}%;--s:${s}px;--tw:${(-i * 0.55).toFixed(1)}s`;
      star.innerHTML = '<svg viewBox="-10 -10 20 20"><use href="#sparkle"/></svg>';
      frag.appendChild(star);
    });
    sky.appendChild(frag);
  }

  /* ---------- opening the envelope ---------- */
  let isOpening = false;
  async function openLetter() {
    if (isOpening) return;
    isOpening = true;
    openBtn.disabled = true;
    envelope.setAttribute('aria-disabled', 'true');
    opening.classList.add('is-opening');
    await wait(280);

    envelope.classList.add('is-open');          // flap lifts
    await wait(620);
    envelope.classList.add('flap-behind');      // flap passes behind the letter
    await wait(280);
    envelope.classList.add('letter-out');       // the letter slides out
    await wait(1150);

    // transition from envelope to letter
    story.hidden = false;
    body.dataset.scene = 'letter';
    rainSync();
    window.scrollTo(0, 0);
    opening.classList.add('is-leaving');
    requestAnimationFrame(() => requestAnimationFrame(() => story.classList.add('is-visible')));
    root.classList.remove('is-locked');

    initReveals();
    initScroll();

    await wait(1150);
    opening.hidden = true;
    letter.focus({ preventScroll: true });
  }

  /* ---------- paragraphs that arrive smoothly as you scroll ---------- */
  function initReveals() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      }
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.05 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- scenes, direct parallax, reading thread, and endings ---------- */
  let lifetimeStarted = false;
  let finalStarted = false;

  function initScroll() {
    let ticking = false;
    const update = () => {
      ticking = false;
      const sy = window.scrollY;
      const vh = window.innerHeight;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

      if (progressBar) {
        const p = Math.min(1, Math.max(0, sy / maxScroll));
        progressBar.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      const lt = lifetime.getBoundingClientRect();
      const fn = final.getBoundingClientRect();
      let scene = 'letter';
      if (fn.top < vh * 0.65) scene = 'final';
      else if (lt.top < vh * 0.72) scene = 'lifetime';

      if (body.dataset.scene !== scene) {
        body.dataset.scene = scene;
        rainSync();
      }

      if (!reduceMotion) {
        if (scene === 'letter' && windowLight) {
          windowLight.style.transform = `translate3d(0, ${(-sy * 0.035).toFixed(1)}px, 0) rotate(-16deg) skewX(-8deg)`;
        } else if (scene === 'lifetime' && skyClouds) {
          skyClouds.style.transform = `translate3d(0, ${(-sy * 0.012).toFixed(1)}px, 0)`;
        }
      }

      if (!lifetimeStarted && lt.top < vh * 0.88) { lifetimeStarted = true; playLifetime(); }
      if (!finalStarted && fn.top < vh * 0.85) { finalStarted = true; playFinal(); }
    };
    const onScroll = () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  async function playLifetime() {
    const lines = $$('.lifetime__line');
    const stars = $$('.star');
    const pauses = [160, 560, 480, 440, 520, 560, 480, 620];
    $('.glide-plane').classList.add('is-flying');
    let s = 0;
    for (let i = 0; i < lines.length; i++) {
      await wait(pauses[i] ?? 500);
      lines[i].classList.add('is-shown');
      const upto = Math.round(((i + 1) / lines.length) * stars.length);
      for (; s < upto; s++) {
        const star = stars[s];
        setTimeout(() => star.classList.add('is-lit'), reduceMotion ? 0 : Math.random() * 500);
      }
    }
    await wait(650);
    $('.lifetime__onward').classList.add('is-shown');
  }

  async function playFinal() {
    $('.lifetime__onward').classList.remove('is-shown');
    const flower = $('.final__flower');
    const [happy, forever, love, sign] = $$('.final__line');
    flower.classList.add('is-shown');
    await wait(220);
    happy.classList.add('is-shown');
    await wait(850);
    forever.classList.add('is-shown');
    await wait(950);
    love.classList.add('is-shown');
    await wait(650);
    sign.classList.add('is-shown');
    if (rereadBtn) {
      await wait(650);
      rereadBtn.classList.add('is-shown');
    }
  }

  /* ---------- soft floating light in the other lifetime ---------- */
  function initBokeh() {
    if (reduceMotion) return;
    const box = $('.sky__bokeh');
    const n = window.innerWidth < 720 ? 6 : 9;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const o = document.createElement('span');
      o.className = 'orb';
      const d = 22 + Math.random() * 16;
      o.style.cssText = [
        `--x:${(Math.random() * 94).toFixed(1)}%`,
        `--s:${(34 + Math.random() * 82).toFixed(0)}px`,
        `--d:${d.toFixed(1)}s`,
        `--delay:${(-Math.random() * d).toFixed(1)}s`,
        `--o:${(0.35 + Math.random() * 0.4).toFixed(2)}`,
        `--dx:${(Math.random() * 12 - 6).toFixed(1)}vw`,
      ].join(';');
      frag.appendChild(o);
    }
    box.appendChild(frag);
  }

  /* ---------- batched rain outside the window (pauses when off-scene) ---------- */
  function initRain() {
    if (reduceMotion) return;
    const canvas = $('.rain');
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const alphas = [0.08, 0.13, 0.19];
    const buckets = [[], [], []];
    let w = 0, h = 0, last = 0, rafId = 0;

    const make = (fresh) => ({
      x: Math.random() * (w + 120) - 60,
      y: fresh ? Math.random() * h : -Math.random() * h * 0.3,
      len: (14 + Math.random() * 24) * dpr,
      v: (420 + Math.random() * 360) * dpr,
      b: Math.floor(Math.random() * 3),
    });

    function resize() {
      w = canvas.width = Math.round(window.innerWidth * dpr);
      h = canvas.height = Math.round(window.innerHeight * dpr);
      const count = window.innerWidth < 720 ? 34 : 64;
      buckets[0].length = buckets[1].length = buckets[2].length = 0;
      for (let i = 0; i < count; i++) {
        const d = make(true);
        buckets[d.b].push(d);
      }
      ctx.lineWidth = 1 * dpr;
    }

    const slant = 0.16;
    function frame(t) {
      const scene = body.dataset.scene;
      if (document.hidden || (scene !== 'opening' && scene !== 'letter')) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(frame);
      if (t - last < 32) return; // ~30fps
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;

      ctx.clearRect(0, 0, w, h);
      for (let b = 0; b < 3; b++) {
        const list = buckets[b];
        if (!list.length) continue;
        ctx.strokeStyle = `rgba(150, 138, 165, ${alphas[b]})`;
        ctx.beginPath();
        for (let i = 0; i < list.length; i++) {
          const d = list[i];
          d.y += d.v * dt;
          d.x += d.v * dt * slant;
          if (d.y - d.len > h) {
            d.x = Math.random() * (w + 120) - 60;
            d.y = -Math.random() * h * 0.25;
          }
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - d.len * slant, d.y - d.len);
        }
        ctx.stroke();
      }
    }

    function sync() {
      const scene = body.dataset.scene;
      const shouldRun = !document.hidden && (scene === 'opening' || scene === 'letter');
      if (shouldRun && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(frame);
      } else if (!shouldRun && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    rainSync = sync;
    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', sync);
    sync();
  }

  /* ---------- begin ---------- */
  initPetals();
  initStars();
  initBokeh();
  initRain();

  openBtn.addEventListener('click', openLetter, { once: true });
  envelope.addEventListener('click', openLetter);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLetter();
    }
  });
  if (rereadBtn) {
    rereadBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
})();
