import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { renderSVG } from "uqr";

import { SplitField } from "@/components/ui/split-field";
import { matches, newKey } from "@/totp";

interface User { email: string; name: string; key?: string }
/** Аккаунты хранит и проверяет app.js, здесь только вид входа и одноразовые коды. */
interface Accounts {
  check(email: string, password: string): Promise<User | null>;
  signIn(email: string): void;
  register(): void;
  current(): User | null;
  setKey(key?: string): void;
}

const COPY = {
  title: "Вход в RX Playa",
  description: "Аккаунт хранится только в этом браузере.",
  email: "Почта",
  password: "Пароль",
  submit: "Войти",
  checking: "Проверяем",
  missingEmail: "Введите почту.",
  missingPassword: "Введите пароль.",
  wrongPassword: "Неверная почта или пароль.",
  codeTitle: "Введите код",
  codeDescription: "Он в вашем приложении-аутентификаторе.",
  code: "Код из 6 цифр",
  verify: "Подтвердить",
  verifying: "Проверяем",
  incomplete: "Введите все 6 цифр.",
  wrongCode: "Код не подошёл. Возьмите свежий.",
  accepted: "Код принят.",
  verified: "Готово",
  opening: "Входим",
  back: "Назад к паролю",
};

function Login({ accounts, dialog }: { accounts: Accounts; dialog: HTMLDialogElement }) {
  const [round, setRound] = useState(0);
  const user = useRef<User>(null);

  // Каждое открытие окна начинается с чистой карточки.
  useEffect(() => {
    const reset = () => setRound((r) => r + 1);
    dialog.addEventListener("close", reset);
    return () => dialog.removeEventListener("close", reset);
  }, []);

  return (
    // На шаге с кодом Escape возвращает к паролю, а не закрывает всё окно.
    <div onKeyDown={(e) => { if (e.key === "Escape" && (e.target as HTMLInputElement).name === "code") e.preventDefault(); }}>
      <SplitField
        key={round}
        glass
        copy={COPY}
        logo={<img src="assets/icons/app-icon.svg" alt="" width={40} height={40} />}
        footer={
          <span>
            Нет аккаунта?{" "}
            <button type="button" onClick={accounts.register} className="rounded-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              Создать
            </button>
          </span>
        }
        onPassword={async ({ email, password }) => {
          user.current = await accounts.check(email, password);
          if (!user.current || user.current.key) return !!user.current;
          // Без двухшаговой проверки код не нужен: окно закрывается, поле не делится.
          accounts.signIn(user.current.email);
          return new Promise<boolean>(() => {});
        }}
        onCode={(code) => matches(user.current!.key!, code)}
        onDone={() => accounts.signIn(user.current!.email)}
      />
    </div>
  );
}

function TwoStep({ accounts }: { accounts: Accounts }) {
  const [user, setUser] = useState(accounts.current);
  const [key, setKey] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const refresh = () => { setUser(accounts.current()); setKey(""); setError(""); };
    addEventListener("rx:account", refresh);
    return () => removeEventListener("rx:account", refresh);
  }, []);

  if (!user) return null;
  if (user.key) {
    return (
      <div className="twostep">
        <b>Двухшаговая проверка включена</b>
        <button className="btn" type="button" onClick={() => { if (confirm("Отключить двухшаговую проверку? Для входа хватит пароля.")) accounts.setKey(); }}>Отключить</button>
      </div>
    );
  }
  if (!key) {
    return (
      <div className="twostep">
        <b>Двухшаговая проверка</b>
        <p>Кроме пароля, при входе понадобится код из приложения на телефоне.</p>
        <button className="btn" type="button" onClick={() => setKey(newKey())}>Включить</button>
      </div>
    );
  }
  const link = `otpauth://totp/${encodeURIComponent(`RX Playa:${user.email}`)}?secret=${key}&issuer=RX%20Playa`;
  return (
    <form
      className="twostep"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        const code = String(new FormData(e.currentTarget).get("setup")).replace(/\D/g, "");
        if (await matches(key, code)) accounts.setKey(key);
        else setError("Код не подошёл. Проверьте, что время на телефоне выставлено автоматически.");
      }}
    >
      <b>Отсканируйте код</b>
      <p>Подойдёт Google Authenticator, Яндекс Ключ или другое приложение с одноразовыми кодами.</p>
      <a className="qr" href={link} aria-label="Открыть в приложении с кодами" dangerouslySetInnerHTML={{ __html: renderSVG(link, { border: 2 }) }} />
      <p>Или введите ключ вручную. Сохраните его: без ключа и телефона войти не получится.</p>
      <code>{key.match(/.{4}/g)!.join(" ")}</code>
      <label>Код из приложения<input name="setup" inputMode="numeric" autoComplete="one-time-code" maxLength={7} placeholder="000000" onChange={() => setError("")} /></label>
      {error && <div className="error" role="alert">{error}</div>}
      <button className="btn primary" type="submit">Подтвердить</button>
      <button className="btn" type="button" onClick={() => { setKey(""); setError(""); }}>Отмена</button>
    </form>
  );
}

export function mount(accounts: Accounts) {
  const dialog = document.getElementById("account") as HTMLDialogElement;
  // Сразу, а не в следующем кадре: app.js тут же ставит курсор в поле почты.
  flushSync(() => createRoot(document.getElementById("login")!).render(<Login accounts={accounts} dialog={dialog} />));
  createRoot(document.getElementById("twoStep")!).render(<TwoStep accounts={accounts} />);
}
