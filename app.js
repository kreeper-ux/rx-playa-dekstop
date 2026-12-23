/* RX Playa — сайт: волна на первом экране и локальный аккаунт. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);

  /* ---------- Волна ---------- */
  const host = $('wave');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const visual = new window.RX.WaveVisual();
  visual.mount(host);
  let visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(host);
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = now / 1000;
    visual.render(now, { energy: 0.7, bass: 0.22 + 0.16 * Math.sin(t * 1.9), mid: 0.2 + 0.12 * Math.sin(t * 1.3 + 1), high: 0.2 }, still.matches);
  });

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
