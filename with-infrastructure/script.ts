import { checkLogin } from './login';

function getElement<T extends Element>(
  selector: string,
  container: ParentNode = document,
): T {
  const element = container.querySelector<T>(selector);

  if (!element) {
    throw new Error(`В разметке отсутствует элемент ${selector}`);
  }

  return element;
}

const form = getElement<HTMLFormElement>('#login-form');
const emailInput = getElement<HTMLInputElement>('#email');
const passwordInput = getElement<HTMLInputElement>('#password');
const rememberInput = getElement<HTMLInputElement>('[name="remember"]', form);
const message = getElement<HTMLParagraphElement>('#login-message');

const storageKey = 'native-login-remembered-email';

function clearFieldError(input: HTMLInputElement) {
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
}

function showFieldError(input: HTMLInputElement, text: string) {
  message.textContent = text;
  input.setAttribute('aria-invalid', 'true');
  input.setAttribute('aria-describedby', 'login-message');
  input.focus();
}

function restoreRememberedEmail() {
  try {
    const savedEmail = localStorage.getItem(storageKey);

    if (savedEmail) {
      emailInput.value = savedEmail;
      rememberInput.checked = true;
    }
  } catch {
    // Если хранилище недоступно, форма всё равно открывается.
  }
}

function handleSubmit(event: SubmitEvent) {
  event.preventDefault();

  clearFieldError(emailInput);
  clearFieldError(passwordInput);
  message.textContent = '';

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  const result = checkLogin({
    email,
    password,
    emailHasWrongFormat: emailInput.validity.typeMismatch,
  });

  if (result === 'invalid-email') {
    showFieldError(
      emailInput,
      'Введите корректный email, например name@example.com.',
    );
    return;
  }

  if (result === 'short-password') {
    showFieldError(passwordInput, 'Введите пароль длиной не менее 8 символов.');
    return;
  }

  if (result === 'wrong-credentials') {
    message.textContent = 'Неверный email или пароль.';
    return;
  }

  passwordInput.value = '';

  try {
    if (rememberInput.checked) {
      localStorage.setItem(storageKey, email);
    } else {
      localStorage.removeItem(storageKey);
    }

    message.textContent = 'Вход выполнен.';
  } catch {
    message.textContent = 'Вход выполнен. Хранилище браузера недоступно.';
  }
}

form.addEventListener('submit', handleSubmit);

form.addEventListener('input', (event) => {
  const input = event.target;

  if (!(input instanceof HTMLInputElement)) {
    return;
  }

  if (input === emailInput || input === passwordInput) {
    clearFieldError(input);
    message.textContent = '';
  }
});
for (const button of form.querySelectorAll('button[type="button"]')) {
  button.addEventListener('click', () => {
    clearFieldError(emailInput);
    clearFieldError(passwordInput);
    message.textContent =
      'Вход через соцсети показан в демонстрационном режиме.';
  });
}

form.noValidate = true;
restoreRememberedEmail();
