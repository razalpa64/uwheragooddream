/* =========================================================
   To My Julian — the quiet choreography
   ========================================================= */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? Math.min(ms, 250) : ms));

  const root = document.documentElement;
  const body = document.body;
  const opening = $('.opening');
  const envelope = $('.envelope');
  const openBtn = $('#open-letter');
  const story = $('#story');
  const letter = $('#letter');
  const lifetime = $('#lifetime');
  const final = $('#final');

  /* ---------- a few petals, never many ---------- */
  function initPetals() {
    if (reduceMotion) return;
    const layer = $('.petals');
    const count = window.innerWidth < 720 ? 5 : 8;
    const colours = [
      ['#F3DDE0', '#D9A6A9'],
      ['#F4D5C4', '#E3B3A6'],
      ['#FBE9EA', '#E6B8BB'],
      ['#F3DDE0', '#DCD6EB'],
    ];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      const [c1, c2] = colours[i % colours.length];
      const dur = 16 + Math.random() * 12;
      p.style.cssText = [
        `--x:${(i / count) * 100 + Math.random() * (100 / count)}%`,
        `--dur:${dur.toFixed(1)}s`,
        `--delay:${(-Math.random() * dur).toFixed(1)}s`,
        `--drift:${(Math.random() * 30 - 10).toFixed(0)}vw`,
        `--size:${(8 + Math.random() * 6).toFixed(1)}px`,
        `--rot:${(Math.random() * 360).toFixed(0)}deg`,
        `--c1:${c1}`, `--c2:${c2}`,
      ].join(';');
      p.appendChild(document.createElement('i'));
      layer.appendChild(p);
    }
    // rest when nobody is looking
    document.addEventListener('visibilitychange', () => {
      layer.style.display = document.hidden ? 'none' : '';
    });
  }

  /* ---------- stars for the other lifetime ---------- */
  function initStars() {
    const sky = $('.sky__stars');
    const spots = [
      [12, 18, 9], [24, 42, 6], [38, 12, 8], [52, 30, 5], [63, 9, 9],
      [74, 36, 6], [86, 16, 8], [92, 48, 5], [6, 56, 5], [46, 58, 6],
      [30, 70, 4], [80, 66, 5],
    ];
    spots.forEach(([x, y, s], i) => {
      const star = document.createElement('span');
      star.className = 'star';
      star.style.cssText = `left:${x}%;top:${y}%;--s:${s}px;--tw:${(-i * 0.7).toFixed(1)}s`;
      star.innerHTML = '<svg viewBox="-10 -10 20 20"><use href="#sparkle"/></svg>';
      sky.appendChild(star);
    });
  }

  /* ---------- opening the envelope ---------- */
  async function openLetter() {
    openBtn.disabled = true;
    opening.classList.add('is-opening');
    await wait(700);

    envelope.classList.add('is-open');          // flap lifts
    await wait(800);
    envelope.classList.add('flap-behind');      // flap passes behind the letter
    await wait(600);
    envelope.classList.add('letter-out');       // the letter slides out
    await wait(2200);

    // the room changes; the letter is now in your hands
    story.hidden = false;
    body.dataset.scene = 'letter';
    window.scrollTo(0, 0);
    opening.classList.add('is-leaving');
    requestAnimationFrame(() => requestAnimationFrame(() => story.classList.add('is-visible')));
    root.classList.remove('is-locked');

    initReveals();
    initScroll();

    await wait(1700);
    opening.hidden = true;
    letter.focus({ preventScroll: true });
  }

  /* ---------- paragraphs that arrive as you reach them ---------- */
  function initReveals() {
    const items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    items.forEach((el) => io.observe(el));
  }

  /* ---------- scenes, parallax, and the two endings ---------- */
  let lifetimeStarted = false;
  let finalStarted = false;

  function initScroll() {
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      root.style.setProperty('--sy', Math.round(window.scrollY));

      const lt = lifetime.getBoundingClientRect();
      const fn = final.getBoundingClientRect();
      let scene = 'letter';
      if (fn.top < vh * 0.55) scene = 'final';
      else if (lt.top < vh * 0.6) scene = 'lifetime';
      if (body.dataset.scene !== scene) body.dataset.scene = scene;

      if (!lifetimeStarted && lt.top < vh * 0.75) { lifetimeStarted = true; playLifetime(); }
      if (!finalStarted && fn.top < vh * 0.75) { finalStarted = true; playFinal(); }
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
    // each sentence gets its own breath
    const pauses = [200, 700, 600, 550, 650, 700, 600, 800];
    $('.glide-plane').classList.add('is-flying');
    let s = 0;
    for (let i = 0; i < lines.length; i++) {
      await wait(pauses[i]);
      lines[i].classList.add('is-shown');
      // stars come out slowly as the sentences do
      const upto = Math.round(((i + 1) / lines.length) * stars.length);
      for (; s < upto; s++) {
        const star = stars[s];
        setTimeout(() => star.classList.add('is-lit'), reduceMotion ? 0 : Math.random() * 600);
      }
    }
    await wait(900);
    $('.lifetime__onward').classList.add('is-shown');
  }

  async function playFinal() {
    $('.lifetime__onward').classList.remove('is-shown');
    const flower = $('.final__flower');
    const [happy, forever, love, sign] = $$('.final__line');
    flower.classList.add('is-shown');
    await wait(250);
    happy.classList.add('is-shown');
    await wait(1100);
    forever.classList.add('is-shown');
    await wait(1200);
    love.classList.add('is-shown');
    await wait(800);
    sign.classList.add('is-shown');
    // and then, nothing. it just stays.
  }


  /* ---------- soft floating light in the other lifetime ---------- */
  function initBokeh() {
    if (reduceMotion) return;
    const box = $('.sky__bokeh');
    const n = window.innerWidth < 720 ? 7 : 11;
    for (let i = 0; i < n; i++) {
      const o = document.createElement('span');
      o.className = 'orb';
      const d = 22 + Math.random() * 18;
      o.style.cssText = [
        `--x:${(Math.random() * 96).toFixed(1)}%`,
        `--s:${(30 + Math.random() * 90).toFixed(0)}px`,
        `--d:${d.toFixed(1)}s`,
        `--delay:${(-Math.random() * d).toFixed(1)}s`,
        `--o:${(0.35 + Math.random() * 0.45).toFixed(2)}`,
        `--dx:${(Math.random() * 12 - 6).toFixed(1)}vw`,
      ].join(';');
      box.appendChild(o);
    }
  }

  /* ---------- rain outside the window ---------- */
  function initRain() {
    if (reduceMotion) return;
    const canvas = $('.rain');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, drops = [], last = 0;

    const make = (fresh) => ({
      x: Math.random() * (w + 120) - 60,
      y: fresh ? Math.random() * h : -Math.random() * h * 0.3,
      len: (14 + Math.random() * 26) * dpr,
      v: (420 + Math.random() * 380) * dpr,       // px per second
      a: 0.06 + Math.random() * 0.12,
      lw: (Math.random() < 0.25 ? 1.2 : 0.8) * dpr,
    });
    function resize() {
      w = canvas.width = Math.round(window.innerWidth * dpr);
      h = canvas.height = Math.round(window.innerHeight * dpr);
      const count = window.innerWidth < 720 ? 46 : 90;
      drops = Array.from({ length: count }, () => make(true));
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const slant = 0.16;
    function frame(t) {
      requestAnimationFrame(frame);
      const scene = body.dataset.scene;
      if (document.hidden || (scene !== 'opening' && scene !== 'letter')) { last = t; return; }
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      if (t - last < 30) return;                 // ~30fps is plenty for rain
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (const d of drops) {
        d.y += d.v * dt;
        d.x += d.v * dt * slant;
        if (d.y - d.len > h) Object.assign(d, make(false));
        ctx.strokeStyle = `rgba(150, 138, 165, ${d.a})`;
        ctx.lineWidth = d.lw;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * slant, d.y - d.len);
        ctx.stroke();
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- begin ---------- */
  initPetals();
  initStars();
  initBokeh();
  initRain();
  openBtn.addEventListener('click', openLetter, { once: true });
})();
