/* RX Playa — download site interactions
   1. Monochrome SVG icon injection
   2. Mouse-reactive canvas background (particles, cursor field, ripples)
   3. Tilt hero, showcase tabs, reveal-on-scroll, FAQ accordion, mobile nav */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* Icons                                                               */
  /* ------------------------------------------------------------------ */
  var ICONS = {
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
    arrowDown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14"/><path d="m6 13 6 6 6-6"/></svg>',
    wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 12h3l2-5 3 10 3-14 3 16 2-7h4"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10"/><circle cx="17" cy="6" r="2.5"/><path d="M20 12H9"/><circle cx="6" cy="12" r="2.5"/><path d="M4 18h7"/><circle cx="14" cy="18" r="2.5"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3.5"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17.5" cy="9.5" r="2.5"/><path d="M15.5 14.6a5 5 0 0 1 6 4.9"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>',
    hardDrive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="13" width="19" height="7" rx="2"/><path d="M5.5 13 8 5h8l2.5 8"/><circle cx="17.5" cy="16.5" r="1"/></svg>',
    disc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>',
    monitorSpeaker: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8 20.5h8"/><path d="M12 16.5v4"/></svg>',
  };
  document.querySelectorAll('[data-icon]').forEach(function (el) {
    var key = el.getAttribute('data-icon');
    if (ICONS[key]) el.innerHTML = ICONS[key];
  });

  /* ------------------------------------------------------------------ */
  /* Header + mobile nav                                                 */
  /* ------------------------------------------------------------------ */
  var header = document.getElementById('siteHeader');
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 12);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', function () {
      var open = mainNav.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mainNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        mainNav.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* Pointer state (shared by background, glow, grid parallax)           */
  /* ------------------------------------------------------------------ */
  var pointer = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.35, sx: window.innerWidth * 0.5, sy: window.innerHeight * 0.35, active: false, moved: false };
  var glow = document.getElementById('cursorGlow');
  var grid = document.querySelector('.bg-grid');
  var gridTX = 0, gridTY = 0, gridCX = 0, gridCY = 0;

  function setPointer(x, y) {
    pointer.x = x; pointer.y = y;
    if (!pointer.active) { pointer.sx = x; pointer.sy = y; pointer.active = true; }
    if (!pointer.moved) {
      pointer.moved = true;
      pointer.sx = x; pointer.sy = y;
      document.body.classList.add('has-pointer');
    }
    if (glow) glow.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    gridTX = ((x / window.innerWidth) - 0.5) * -26;
    gridTY = ((y / window.innerHeight) - 0.5) * -26;
  }

  window.addEventListener('pointermove', function (e) {
    setPointer(e.clientX, e.clientY);
  }, { passive: true });
  window.addEventListener('pointerdown', function (e) {
    setPointer(e.clientX, e.clientY);
    if (e.target && e.target.closest && e.target.closest('a, button, summary')) return;
    spawnRipple(e.clientX, e.clientY);
  }, { passive: true });
  document.addEventListener('pointerleave', function () { pointer.active = false; });

  /* ------------------------------------------------------------------ */
  /* Live background: particle field in monochrome                       */
  /* ------------------------------------------------------------------ */
  var canvas = document.getElementById('bgCanvas');
  var ctx = canvas ? canvas.getContext('2d', { alpha: true }) : null;
  var W = 0, H = 0, DPR = 1;
  var particles = [];
  var ripples = [];
  var LINK_DIST = 128;
  var MOUSE_RADIUS = 210;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    W = window.innerWidth;
    H = window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    var target = Math.round(Math.min(120, Math.max(38, (W * H) / 20000)));
    if (particles.length !== target) buildParticles(target);
  }

  function buildParticles(n) {
    particles = [];
    for (var i = 0; i < n; i++) {
      var angle = Math.random() * Math.PI * 2;
      var speed = rand(0.08, 0.32);
      particles.push({
        x: Math.random() * W,
        y: Math.random() * H,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: rand(0.7, 2.1),
        a: rand(0.22, 0.7),
        pulse: Math.random() * Math.PI * 2,
        z: rand(0.5, 1.2)
      });
    }
  }

  function spawnRipple(x, y) {
    if (!ctx || reduceMotion) return;
    ripples.push({ x: x, y: y, r: 6, a: 0.65, max: rand(150, 230) });
    if (ripples.length > 6) ripples.shift();
    // Give nearby particles a small outward impulse
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      var dx = p.x - x, dy = p.y - y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < 220 && d > 0.01) {
        var f = (1 - d / 220) * 3.2;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
    }
  }

  var lastT = 0;
  var bgVisible = true;

  function drawBackground(now) {
    if (!ctx || !canvas) return;
    requestAnimationFrame(drawBackground);
    if (document.hidden || !bgVisible) { lastT = now; return; }
    if (reduceMotion) return;

    var dt = Math.min(40, now - lastT || 16) / 16.67;
    lastT = now;

    // Smooth pointer + grid parallax
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, 0.12 * dt);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, 0.12 * dt);
    if (grid) {
      gridCX += (gridTX - gridCX) * Math.min(1, 0.08 * dt);
      gridCY += (gridTY - gridCY) * Math.min(1, 0.08 * dt);
      grid.style.setProperty('--grid-x', gridCX.toFixed(2) + 'px');
      grid.style.setProperty('--grid-y', gridCY.toFixed(2) + 'px');
    }

    ctx.clearRect(0, 0, W, H);

    var mx = pointer.sx, my = pointer.sy;
    var active = pointer.active && pointer.moved;

    // Soft light pool around the pointer
    if (active) {
      var g = ctx.createRadialGradient(mx, my, 0, mx, my, 340);
      g.addColorStop(0, 'rgba(255,255,255,0.09)');
      g.addColorStop(0.35, 'rgba(255,255,255,0.035)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, 340, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ripples
    for (var ri = ripples.length - 1; ri >= 0; ri--) {
      var rp = ripples[ri];
      rp.r += 7 * dt;
      rp.a *= Math.pow(0.955, dt);
      if (rp.r > rp.max || rp.a < 0.01) { ripples.splice(ri, 1); continue; }
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,' + (rp.a * 0.55).toFixed(3) + ')';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Update particles
    var i, j, p, q, dx, dy, d, alpha;
    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      p.pulse += 0.02 * dt;

      // Slow drift
      p.x += p.vx * dt * p.z;
      p.y += p.vy * dt * p.z;

      // Damping back to gentle drift
      var sp = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
      if (sp > 0.9) { p.vx *= Math.pow(0.975, dt); p.vy *= Math.pow(0.975, dt); }
      else if (sp < 0.08) { p.vx += rand(-0.02, 0.02); p.vy += rand(-0.02, 0.02); }

      // Mouse interaction: gentle gravity + swirl
      if (active) {
        dx = mx - p.x; dy = my - p.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_RADIUS && d > 0.01) {
          var force = (1 - d / MOUSE_RADIUS);
          // Pull toward cursor, stronger near it, damped by distance
          p.vx += (dx / d) * force * 0.055 * dt;
          p.vy += (dy / d) * force * 0.055 * dt;
          // Tangential swirl
          p.vx += (-dy / d) * force * 0.03 * dt;
          p.vy += (dx / d) * force * 0.03 * dt;
        }
      }

      // Wrap around edges
      if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20;
      if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20;
    }

    // Links between particles
    ctx.lineWidth = 1;
    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      for (j = i + 1; j < particles.length; j++) {
        q = particles[j];
        dx = p.x - q.x; dy = p.y - q.y;
        if (dx > LINK_DIST || dx < -LINK_DIST || dy > LINK_DIST || dy < -LINK_DIST) continue;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < LINK_DIST) {
          alpha = (1 - d / LINK_DIST) * 0.22;
          ctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }
    }

    // Links to the cursor
    if (active) {
      for (i = 0; i < particles.length; i++) {
        p = particles[i];
        dx = mx - p.x; dy = my - p.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_RADIUS) {
          alpha = (1 - d / MOUSE_RADIUS) * 0.42;
          ctx.strokeStyle = 'rgba(255,255,255,' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mx, my);
          ctx.stroke();
        }
      }
      // Cursor reticle
      ctx.beginPath();
      ctx.arc(mx, my, 5 + Math.sin(now / 420) * 1.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mx, my, 19 + Math.sin(now / 520) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(mx, my, 46 + Math.sin(now / 700) * 6, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.09)';
      ctx.stroke();
    }

    // Particle dots
    for (i = 0; i < particles.length; i++) {
      p = particles[i];
      var tw = 0.72 + Math.sin(p.pulse) * 0.28;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,' + (p.a * tw).toFixed(3) + ')';
      ctx.fill();
      if (p.r > 1.6) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + (0.035 * tw).toFixed(3) + ')';
        ctx.fill();
      }
    }
  }

  if (canvas && ctx) {
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });
    if ('IntersectionObserver' in window) {
      // Pause background animation when the top hero is far off-screen? Keep it for the whole page
      // but let the browser know we're observing for potential future use.
      var bgIO = new IntersectionObserver(function () { bgVisible = true; });
      bgIO.observe(document.body);
    }
    requestAnimationFrame(drawBackground);
  }

  /* ------------------------------------------------------------------ */
  /* Hero tilt + shine                                                   */
  /* ------------------------------------------------------------------ */
  var heroVisual = document.getElementById('heroVisual');
  var heroTilt = document.getElementById('heroTilt');
  if (heroVisual && heroTilt && !reduceMotion) {
    var raf = 0, tiltState = { tx: 0, ty: 0 };
    heroVisual.addEventListener('pointermove', function (e) {
      var r = heroVisual.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      tiltState.tx = -py * 9;
      tiltState.ty = px * 13;
      var shine = heroTilt.querySelector('.window-shine');
      if (shine) {
        shine.style.setProperty('--shx', ((px + 0.5) * 100).toFixed(1) + '%');
        shine.style.setProperty('--shy', ((py + 0.5) * 100).toFixed(1) + '%');
      }
      if (!raf) {
        raf = requestAnimationFrame(function () {
          raf = 0;
          heroTilt.style.setProperty('--rx', tiltState.tx.toFixed(2) + 'deg');
          heroTilt.style.setProperty('--ry', tiltState.ty.toFixed(2) + 'deg');
        });
      }
    }, { passive: true });
    heroVisual.addEventListener('pointerleave', function () {
      heroTilt.style.setProperty('--rx', '0deg');
      heroTilt.style.setProperty('--ry', '0deg');
    });
  }

  /* ------------------------------------------------------------------ */
  /* Bento hover glow following the cursor                               */
  /* ------------------------------------------------------------------ */
  document.querySelectorAll('.bento-card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--hx', (((e.clientX - r.left) / r.width) * 100).toFixed(1) + '%');
      card.style.setProperty('--hy', (((e.clientY - r.top) / r.height) * 100).toFixed(1) + '%');
    }, { passive: true });
  });

  /* ------------------------------------------------------------------ */
  /* Showcase tabs                                                       */
  /* ------------------------------------------------------------------ */
  var SHOTS = {
    home: { src: 'assets/shots/home.png', title: 'RX Playa — Главная', caption: 'Приветствие, быстрые миксы, настроения и витрина треков — всё на одном экране.' },
    wave: { src: 'assets/shots/wave.png', title: 'RX Playa — RX Wave', caption: 'Бесконечная волна: 12 настроений, жанры, ключевые слова и «уровень открытия» для новых находок.' },
    nowplaying: { src: 'assets/shots/nowplaying.png', title: 'RX Playa — Сейчас играет', caption: 'Полноэкранный режим «Сейчас играет»: обложка, транспорт, текст песни, очередь и сведения о треке.' },
    library: { src: 'assets/shots/library.png', title: 'RX Playa — Медиатека', caption: 'Любимое, локальные файлы и недавние треки — с поиском, сортировкой и перетаскиванием файлов в окно.' },
    party: { src: 'assets/shots/party.png', title: 'RX Playa — Listen Together', caption: 'Совместное прослушивание: комната по коду, синхронная очередь, реакции и приглашение друзей.' },
    settings: { src: 'assets/shots/settings.png', title: 'RX Playa — Эквалайзер и DSP', caption: '10-полосный эквалайзер, предусилитель, нормализация громкости, кроссфейд и скорость воспроизведения.' },
  };
  var scShot = document.getElementById('scShot');
  var scTitle = document.getElementById('scTitle');
  var scCaption = document.getElementById('scCaption');
  var scTabs = Array.prototype.slice.call(document.querySelectorAll('.sc-tab'));
  var preloaded = {};
  Object.keys(SHOTS).forEach(function (k) {
    var im = new Image();
    im.src = SHOTS[k].src;
    preloaded[k] = im;
  });
  scTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var key = tab.getAttribute('data-shot');
      var data = SHOTS[key];
      if (!data || !scShot) return;
      scTabs.forEach(function (t) {
        var on = t === tab;
        t.classList.toggle('active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      scShot.classList.add('switching');
      window.setTimeout(function () {
        scShot.src = data.src;
        scShot.alt = data.title;
        if (scTitle) scTitle.textContent = data.title;
        if (scCaption) scCaption.textContent = data.caption;
        scShot.classList.remove('switching');
      }, 170);
    });
  });

  /* ------------------------------------------------------------------ */
  /* Reveal on scroll                                                    */
  /* ------------------------------------------------------------------ */
  var revealTargets = document.querySelectorAll('.section-head, .download-card, .steps li, .bento-card, .showcase-tabs, .showcase-frame, .sc-captions, .why-card, .faq-item, .cta-inner, .stats-strip');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach(function (el, idx) {
      el.classList.add('reveal');
      var siblings = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : idx;
      el.style.transitionDelay = Math.min(6, siblings % 8) * 45 + 'ms';
      io.observe(el);
    });
  }

  /* ------------------------------------------------------------------ */
  /* FAQ accordion                                                       */
  /* ------------------------------------------------------------------ */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ------------------------------------------------------------------ */
  /* Download feedback                                                   */
  /* ------------------------------------------------------------------ */
  var toastEl = document.getElementById('toast');
  var toastTimer = 0;
  function showToast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }
  document.querySelectorAll('a[download]').forEach(function (a) {
    a.addEventListener('click', function () {
      showToast('Загрузка RX-Playa-Setup-1.2.1.exe началась…');
    });
  });

  /* ------------------------------------------------------------------ */
  /* Active nav link on scroll                                           */
  /* ------------------------------------------------------------------ */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]'));
  var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  if ('IntersectionObserver' in window && navLinks.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var idx = sections.indexOf(entry.target);
        if (idx < 0) return;
        navLinks.forEach(function (a, i) { a.style.color = i === idx ? 'var(--text)' : ''; });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(function (s) { if (s) navIO.observe(s); });
  }
})();
