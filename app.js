/* RX Playa — сайт: волна, музыка, эквалайзер, просмотр снимков и локальный аккаунт. Лента экранов живёт в src/gallery.tsx, нижний док в src/dock.tsx. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  const RX = window.RX;

  /* ---------- Звук: отрывок трека играет через настоящий 10-полосный эквалайзер ---------- */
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
    const res = await fetch('assets/audio/how-do-you-do.mp3');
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
        // В файле секунды 14–24 трека и по 0,1 с запаса с краёв: стык повтора сведён, щелчка нет.
        source.loop = true;
        source.loopStart = 0.1;
        source.loopEnd = 10.1;
        source.connect(filters[0]);
        volume.gain.cancelScheduledValues(ctx.currentTime);
        volume.gain.setValueAtTime(0.75, ctx.currentTime);
        source.start(0, 0.1);
        playing = true;
      }
    } catch (err) {
      console.warn(err.message);
    }
    loading = false;
    document.querySelectorAll('[data-play]').forEach((b) => {
      b.setAttribute('aria-pressed', String(playing));
      b.querySelector('span').textContent = playing ? 'Пауза' : 'Послушать';
    });
    dispatchEvent(new CustomEvent('rx:play', { detail: playing }));
  }
  const band = (from, to) => { let s = 0; for (let i = from; i < to; i += 1) s += bins[i]; return s / (to - from) / 255; };
  function levels() {
    if (!playing) return null;
    analyser.getByteFrequencyData(bins);
    const bass = band(1, 4), mid = band(8, 60), high = band(90, 260);
    return { energy: Math.min(1, 0.35 + mid), bass: Math.max(0, bass - 0.5) * 2, mid: mid * 0.8, high: Math.min(1, high * 1.4) };
  }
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
    wave.setColors(b.dataset.color ? [b.dataset.color] : []);
    if (calm.matches) draw(performance.now());
  });

  /* ---------- Волна ---------- */
  const wave = new RX.WaveVisual(), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let seen = true, tick = 0;
  wave.mount($('wave'));
  const draw = (now) => {
    const t = now / 1000;
    wave.render(now, levels() || { energy: 0.6, bass: 0.16 + 0.12 * Math.sin(t * 1.9), mid: 0.16 + 0.1 * Math.sin(t * 1.3 + 1), high: 0.15 }, calm.matches);
  };
  // Рисуем, только пока волна на экране. Без музыки ей хватает половины кадров.
  const loop = (now) => {
    if (!seen || calm.matches) return;
    tick += 1;
    if (playing || tick % 2) draw(now);
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(loop); }).observe($('wave'));
  new ResizeObserver(() => { if (calm.matches) draw(performance.now()); }).observe($('wave'));
  requestAnimationFrame(loop);

  /* ---------- Просмотр снимка: лента и сетка открывают адрес #shot-имя ---------- */
  const NAMES = { home: 'Главный экран RX Playa', nowplaying: 'Экран «Сейчас играет»', equalizer: 'Эквалайзер', library: 'Медиатека', wave: 'Экран «Моя волна»' };
  const shot = $('shot');
  function openShot() {
    const name = location.hash.replace('#shot-', '');
    if (!Object.hasOwn(NAMES, name)) { if (shot.open) shot.close(); return; }
    const img = shot.querySelector('img');
    img.src = `assets/shots/${name}.webp`;
    img.alt = NAMES[name];
    if (!shot.open) shot.showModal();
  }
  addEventListener('hashchange', openShot);
  shot.addEventListener('click', () => shot.close());
  shot.addEventListener('close', () => { if (location.hash.startsWith('#shot-')) history.replaceState(null, '', location.pathname + location.search); });
  openShot();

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

  // Вход показывает карточка из src/login.tsx. Пока она не загрузилась, работает обычная форма.
  let card = null, loaded = false;
  const loadCard = () => (card = card || import('./assets/gallery/login.js?v=6').then((m) => { m.mount(accounts); loaded = true; }).catch((err) => { card = null; console.warn('Окно входа не загрузилось:', err.message); }));
  const view = () => { dialog.dataset.view = current() ? 'profile' : loaded && crypto.subtle && mode === 'login' ? 'card' : mode; };

  function setMode(next) {
    mode = next;
    const reg = mode === 'register';
    dialog.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mode === mode)));
    $('nameField').hidden = !reg;
    $('accountTitle').textContent = reg ? 'Регистрация' : 'Вход';
    $('accountSubmit').textContent = reg ? 'Создать аккаунт' : 'Войти';
    form.elements.password.autocomplete = reg ? 'new-password' : 'current-password';
    error.hidden = true;
    view();
  }

  function refresh() {
    const user = current();
    $('accountBtn').textContent = user ? user.name : 'Войти';
    $('guest').hidden = !!user;
    $('profile').hidden = !user;
    dispatchEvent(new Event('rx:account'));
    if (!user) { setMode(mode); return; }
    view();
    $('accountTitle').textContent = 'Аккаунт';
    $('avatar').textContent = user.name.slice(0, 1).toUpperCase();
    $('profileName').textContent = user.name;
    $('profileEmail').textContent = user.email;
  }

  async function check(email, password) {
    const user = users()[email.trim().toLowerCase()];
    return user && user.hash === await hash(password, user.salt) ? user : null;
  }

  function signIn(email) {
    localStorage.setItem(SESSION, email);
    refresh();
    dialog.close();
  }

  // key — секрет одноразовых кодов, он есть только у аккаунтов с двухшаговой проверкой.
  function setKey(key) {
    const all = users();
    all[localStorage.getItem(SESSION)].key = key;
    localStorage.setItem(USERS, JSON.stringify(all));
    refresh();
  }
  const accounts = { check, signIn, setKey, current, register: () => setMode('register') };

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
      const user = await check(email, password);
      if (!user) throw new Error('Неверная почта или пароль. Аккаунт, созданный в другом браузере, здесь не найдётся.');
      if (user.key) throw new Error('Проверка кода не загрузилась. Обновите страницу и попробуйте ещё раз.');
    }
    return email;
  }

  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    error.hidden = true;
    $('accountSubmit').disabled = true;
    try {
      signIn(await submit());
      form.reset();
    } catch (err) {
      error.textContent = err.message;
      error.hidden = false;
    }
    $('accountSubmit').disabled = false;
  });

  dialog.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  $('accountBtn').addEventListener('pointerenter', loadCard);
  $('accountBtn').addEventListener('click', async () => {
    // Медленная сеть не держит окно закрытым: через две секунды откроется обычная форма.
    await Promise.race([loadCard(), new Promise((done) => setTimeout(done, 2000))]);
    if (dialog.open) return;
    mode = 'login';
    refresh();
    dialog.showModal();
    // На телефоне клавиатура закрыла бы карточку, там поле выбирают касанием.
    if (dialog.dataset.view === 'card' && matchMedia('(pointer: fine)').matches) dialog.querySelector('#login input').focus();
  });
  dialog.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => dialog.close()));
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
