import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from './LoginForm';

const email = 'student@example.com';
const password = 'DemoPass123';
const storageKey = 'native-login-remembered-email';

function renderForm() {
  const view = render(<LoginForm />);

  return {
    ...view,
    user: userEvent.setup(),
    emailInput: screen.getByRole('textbox', { name: 'Электронная почта' }),
    passwordInput: screen.getByLabelText('Пароль'),
    remember: screen.getByRole('checkbox', { name: 'Сохранять сессию' }),
    submit: screen.getByRole('button', { name: /^Войти$/ }),
  };
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('LoginForm', () => {
  it('показывает ошибку email и снимает её при исправлении поля', async () => {
    const { user, emailInput, submit } = renderForm();

    await user.type(emailInput, 'student');
    await user.click(submit);

    expect(screen.getByText(/Введите корректный email/)).toBeVisible();
    expect(emailInput).toHaveFocus();
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');
    expect(emailInput).toHaveAccessibleDescription(/Введите корректный email/);

    await user.type(emailInput, '@example.com');

    expect(emailInput).not.toHaveAttribute('aria-invalid');
    expect(
      screen.queryByText(/Введите корректный email/),
    ).not.toBeInTheDocument();
  });

  it('переводит фокус на пароль, если он слишком короткий', async () => {
    const { user, emailInput, passwordInput, submit } = renderForm();

    await user.type(emailInput, email);
    await user.type(passwordInput, 'short');
    await user.click(submit);

    expect(passwordInput).toHaveFocus();
    expect(passwordInput).toHaveAccessibleDescription(
      'Введите пароль длиной не менее 8 символов.',
    );
  });

  it('отклоняет неверную пару и не сохраняет email', async () => {
    const { user, emailInput, passwordInput, remember, submit } = renderForm();

    await user.type(emailInput, email);
    await user.type(passwordInput, 'wrong-password');
    await user.click(remember);
    await user.click(submit);

    expect(screen.getByText('Неверный email или пароль.')).toBeVisible();
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it('после входа запоминает только email и восстанавливает его при открытии', async () => {
    const { user, emailInput, passwordInput, remember, submit, unmount } =
      renderForm();

    await user.type(emailInput, email);
    await user.type(passwordInput, password);
    await user.click(remember);
    await user.click(submit);

    expect(screen.getByText('Вход выполнен.')).toBeVisible();
    expect(passwordInput).toHaveValue('');
    expect(localStorage.getItem(storageKey)).toBe(email);
    expect(localStorage).toHaveLength(1);

    unmount();
    const restored = renderForm();

    expect(restored.emailInput).toHaveValue(email);
    expect(restored.passwordInput).toHaveValue('');
    expect(restored.remember).toBeChecked();
  });

  it('удаляет сохранённый email при успешном входе без галочки', async () => {
    localStorage.setItem(storageKey, email);
    const { user, passwordInput, remember, submit } = renderForm();

    await user.click(remember);
    await user.type(passwordInput, password);
    await user.click(submit);

    expect(screen.getByText('Вход выполнен.')).toBeVisible();
    expect(localStorage.getItem(storageKey)).toBeNull();
  });

  it('показывает результат входа, если хранилище недоступно', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    const { user, emailInput, passwordInput, remember, submit } = renderForm();

    await user.type(emailInput, email);
    await user.type(passwordInput, password);
    await user.click(remember);
    await user.click(submit);

    expect(
      screen.getByText('Вход выполнен. Хранилище браузера недоступно.'),
    ).toBeVisible();
    expect(passwordInput).toHaveValue('');
  });

  it.each(['Google', 'Apple'])(
    'показывает сообщение для %s',
    async (provider) => {
      const { user, emailInput, submit } = renderForm();

      await user.click(submit);
      await user.click(
        screen.getByRole('button', { name: `Войти через ${provider}` }),
      );

      expect(emailInput).not.toHaveAttribute('aria-invalid');
      expect(
        screen.getByText(
          'Вход через соцсети показан в демонстрационном режиме.',
        ),
      ).toBeVisible();
    },
  );
});
