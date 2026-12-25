/* RX Playa — сайт: звук колонок, эквалайзер, настроения и локальный аккаунт. 3D живёт в scene.js. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const RX = (window.RX = window.RX || {});

  /* ---------- Палитра волны: те же правила, что в приложении ---------- */
  const toRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  function toHsl([r, g, b]) {
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    if (!d) return [0, 0, l];
    const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, d / (1 - Math.abs(2 * l - 1)), l];
  }
  function fromHsl(h, s, l) {
    const a = s * Math.min(l, 1 - l), turn = ((h % 360) + 360) % 360;
    const f = (n) => { const k = (n + turn / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return [f(0), f(8), f(4)];
  }
  RX.palette = (list) => {
    if (!list) return ['#fa2d48', '#ff7a3d', '#9a4dff'].map(toRgb);
    const [h, s, l] = toHsl(toRgb(list[0]));
    return [h, h + 38, h - 52].map((turn) => fromHsl(turn, Math.max(0.62, s), Math.min(0.62, Math.max(0.5, l))));
  };

  /* ---------- Звук: мелодия играет через настоящий 10-полосный эквалайзер ---------- */
  const BANDS = [31, 62, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
  const PRESETS = [
    ['Flat', [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]],
    ['Bass Boost', [6.5, 6, 4.8, 3.2, 1.2, 0, 0, 0.5, 1, 1.5]],
    ['Vocal Boost', [-2.5, -2, -1, 0, 2, 3.6, 4, 3, 1.6, 0.5]],
    ['Electronic', [5.2, 4.6, 2.6, 0.2, -1.8, 0.6, 1.8, 3.2, 4.4, 4.8]],
    ['Lo-Fi', [4, 3.4, 2.2, 1.4, 0, -1.2, -2, -3.4, -4.6, -5.4]],
  ];
  let ctx, analyser, filters, volume, source, buffer, bins, playing = false, loading = false, gains = PRESETS[0][1];

  async function prepare() {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (buffer) return;
    const res = await fetch('assets/audio/wave.mp3');
    if (!res.ok) throw new Error('Музыка не загрузилась');
    buffer = await ctx.decodeAudioData(await res.arrayBuffer());
    filters = BANDS.map((f, i) => { const n = ctx.createBiquadFilter(); n.type = i === 0 ? 'lowshelf' : i === 9 ? 'highshelf' : 'peaking'; n.frequency.value = f; n.Q.value = 1.1; n.gain.value = gains[i]; return n; });
    analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0.55;
    bins = new Uint8Array(analyser.frequencyBinCount);
    volume = ctx.createGain();
    filters.concat(analyser, volume).reduce((a, b) => (a.connect(b), b)).connect(ctx.destination);
  }

  async function toggle() {
    if (loading) return;
    loading = true;
    try {
      await prepare();
      if (playing) {
        volume.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        const old = source;
        setTimeout(() => old.stop(), 400);
        playing = false;
      } else {
        await ctx.resume();
        source = ctx.createBufferSource();
        source.buffer = buffer;
        // Вступление звучит один раз, дальше по кругу идут такты со второго по восьмой.
        source.loop = true;
        source.loopStart = 2.4;
        source.loopEnd = 19.2;
        source.connect(filters[0]);
        volume.gain.cancelScheduledValues(ctx.currentTime);
        volume.gain.setValueAtTime(0.75, ctx.currentTime);
        source.start(0, 1.8);
        playing = true;
      }
    } catch (err) {
      console.warn(err.message);
    }
    loading = false;
    document.querySelectorAll('[data-play]').forEach((b) => {
      b.setAttribute('aria-pressed', String(playing));
      const text = b.querySelector('span');
      if (text) text.textContent = playing ? 'Пауза' : 'Послушать колонки';
      else b.setAttribute('aria-label', playing ? 'Моя волна: пауза' : 'Моя волна: включить музыку');
    });
  }
  const band = (from, to) => { let s = 0; for (let i = from; i < to; i += 1) s += bins[i]; return s / (to - from) / 255; };
  RX.sound = {
    levels() {
      if (!playing) return null;
      analyser.getByteFrequencyData(bins);
      const bass = band(1, 4), mid = band(8, 60), high = band(90, 260);
      return { energy: Math.min(1, 0.35 + mid), bass: Math.max(0, bass - 0.5) * 2, mid: mid * 0.8, high: Math.min(1, high * 1.4) };
    },
  };
  document.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', toggle));

  const press = (group, active) => group.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === active)));
  const bars = BANDS.map((f) => {
    const el = document.createElement('div');
    el.innerHTML = `<i></i><b>${f < 1000 ? f : f / 1000 + 'K'}</b>`;
    $('eqBars').append(el);
    return el;
  });
  PRESETS.forEach(([name, set], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = name;
    b.setAttribute('aria-pressed', String(!i));
    b.addEventListener('click', () => {
      gains = set;
      press($('presets'), b);
      set.forEach((g, k) => {
        bars[k].style.setProperty('--g', g);
        if (filters) filters[k].gain.setTargetAtTime(g, ctx.currentTime, 0.06);
      });
    });
    $('presets').append(b);
  });
  $('moods').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    press($('moods'), b);
    RX.setMood?.(b.dataset.color);
  });

  RX.onShot = (at) => [...$('shotsCopy').children].forEach((el, i) => el.classList.toggle('on', i === at));

  /* ---------- Аккаунт: живёт только в localStorage этого браузера ---------- */
  const USERS = 'rxsite.accounts.v1';
  const SESSION = 'rxsite.session.v1';
  const dialog = $('account'), form = $('accountForm'), error = $('accountError');
  let mode = 'login';

  // Object.create(null): почта становится ключом, поэтому прототип не нужен.
  const users = () => { try { return Object.assign(Object.create(null), JSON.parse(localStorage.getItem(USERS))); } catch (_) { return Object.create(null); } };
  const current = () => { try { return users()[localStorage.getItem(SESSION)] || null; } catch (_) { return null; } };
  const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

  async function hash(password, salt) {
    if (!crypto.subtle) throw new Error('Откройте сайт по https: без него браузер не даёт безопасно сохранить пароль.');
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
    return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 310000 }, key, 256));
  }

  function setMode(next) {
    mode = next;
    const reg = mode === 'register';
    dialog.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
    $('nameField').hidden = !reg;
    $('accountTitle').textContent = reg ? 'Регистрация' : 'Вход';
    $('accountSubmit').textContent = reg ? 'Создать аккаунт' : 'Войти';
    form.elements.password.autocomplete = reg ? 'new-password' : 'current-password';
    error.hidden = true;
  }

  function refresh() {
    const user = current();
    $('accountBtn').textContent = user ? user.name : 'Войти';
    $('guest').hidden = !!user;
    $('profile').hidden = !user;
    if (!user) { setMode(mode); return; }
    $('accountTitle').textContent = 'Аккаунт';
    $('avatar').textContent = user.name.slice(0, 1).toUpperCase();
    $('profileName').textContent = user.name;
    $('profileEmail').textContent = user.email;
  }

  async function submit() {
    const email = form.elements.email.value.trim().toLowerCase();
    const password = form.elements.password.value;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Проверьте адрес почты: он должен выглядеть как name@example.com.');
    const all = users();
    if (mode === 'register') {
      if (password.length < 6) throw new Error('Пароль должен быть не короче 6 символов.');
      if (all[email]) throw new Error('Такой аккаунт уже есть. Перейдите на вкладку «Вход».');
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      all[email] = { email, name: form.elements.name.value.trim() || email.split('@')[0], salt, hash: await hash(password, salt) };
      localStorage.setItem(USERS, JSON.stringify(all));
    } else {
      const user = all[email];
      if (!user || user.hash !== await hash(password, user.salt)) throw new Error('Неверная почта или пароль. Аккаунт, созданный в другом браузере, здесь не найдётся.');
    }
    localStorage.setItem(SESSION, email);
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    error.hidden = true;
    $('accountSubmit').disabled = true;
    try {
      await submit();
      form.reset();
      refresh();
      dialog.close();
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    }
    $('accountSubmit').disabled = false;
  });

  dialog.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('accountBtn').addEventListener('click', () => { refresh(); dialog.showModal(); });
  $('accountClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('mousedown', (ev) => { if (ev.target === dialog) dialog.close(); });
  $('logout').addEventListener('click', () => { localStorage.removeItem(SESSION); refresh(); });
  $('removeAccount').addEventListener('click', () => {
    if (!confirm('Удалить аккаунт из этого браузера? Отменить это нельзя.')) return;
    const all = users();
    delete all[localStorage.getItem(SESSION)];
    localStorage.setItem(USERS, JSON.stringify(all));
    localStorage.removeItem(SESSION);
    refresh();
  });
  refresh();
})();
