import { useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { LoginField } from './LoginField';
import { SocialButtons } from './SocialButtons';
import { checkLogin } from './login';

const storageKey = 'native-login-remembered-email';

type Field = 'email' | 'password';
type Feedback = {
  text: string;
  field?: Field;
};

function readRememberedEmail() {
  try {
    return localStorage.getItem(storageKey) ?? '';
  } catch {
    return '';
  }
}

export function LoginForm() {
  const [rememberedEmail] = useState(readRememberedEmail);
  const [email, setEmail] = useState(rememberedEmail);
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(Boolean(rememberedEmail));
  const [feedback, setFeedback] = useState<Feedback>({ text: '' });
  const emailInput = useRef<HTMLInputElement>(null);
  const passwordInput = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (feedback.text && feedback.field) {
      const field = feedback.field === 'email' ? emailInput : passwordInput;
      field.current?.focus();
    }
  }, [feedback]);

  function clearFieldFeedback(field: Field) {
    setFeedback((previous) => ({
      text: '',
      field: previous.field === field ? undefined : previous.field,
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const submittedEmail = email.trim();
    const result = checkLogin({
      email: submittedEmail,
      password,
      emailHasWrongFormat: emailInput.current?.validity.typeMismatch ?? false,
    });

    switch (result) {
      case 'invalid-email':
        setFeedback({
          field: 'email',
          text: 'Введите корректный email, например name@example.com.',
        });
        return;
      case 'short-password':
        setFeedback({
          field: 'password',
          text: 'Введите пароль длиной не менее 8 символов.',
        });
        return;
      case 'wrong-credentials':
        setFeedback({ text: 'Неверный email или пароль.' });
        return;
      case 'success':
        setPassword('');
        try {
          if (remember) {
            localStorage.setItem(storageKey, submittedEmail);
          } else {
            localStorage.removeItem(storageKey);
          }
          setFeedback({ text: 'Вход выполнен.' });
        } catch {
          setFeedback({
            text: 'Вход выполнен. Хранилище браузера недоступно.',
          });
        }
    }
  }

  return (
    <form id="login-form" method="post" noValidate onSubmit={handleSubmit}>
      <SocialButtons
        onSelect={() =>
          setFeedback({
            text: 'Вход через соцсети показан в демонстрационном режиме.',
          })
        }
      />
      <p>Или войдите по электронной почте</p>
      <LoginField
        id="email"
        label="Электронная почта"
        autoComplete="username"
        value={email}
        invalid={feedback.field === 'email'}
        inputRef={emailInput}
        onChange={(value) => {
          setEmail(value);
          clearFieldFeedback('email');
        }}
      />
      <LoginField
        id="password"
        label="Пароль"
        autoComplete="current-password"
        value={password}
        invalid={feedback.field === 'password'}
        inputRef={passwordInput}
        onChange={(value) => {
          setPassword(value);
          clearFieldFeedback('password');
        }}
      />
      <label>
        <input
          type="checkbox"
          name="remember"
          checked={remember}
          onChange={(event) => setRemember(event.currentTarget.checked)}
        />{' '}
        Сохранять сессию
      </label>
      <button type="submit">Войти</button>
      <p id="login-message" aria-live="polite">
        {feedback.text}
      </p>
    </form>
  );
}
