const form = document.querySelector('#login-form');
const emailInput = document.querySelector('#email');
const passwordInput = document.querySelector('#password');
const rememberInput = form.querySelector('[name="remember"]');
const message = document.querySelector('#login-message');

const demoEmail = 'student@example.com';
const demoPassword = 'DemoPass123';
const storageKey = 'native-login-remembered-email';

function clearFieldError(input) {
  input.removeAttribute('aria-invalid');
  input.removeAttribute('aria-describedby');
}

function showFieldError(input, text) {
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

function handleSubmit(event) {
  event.preventDefault();

  clearFieldError(emailInput);
  clearFieldError(passwordInput);
  message.textContent = '';

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || emailInput.validity.typeMismatch) {
    showFieldError(emailInput, 'Введите корректный email, например name@example.com.');
    return;
  }

  if (password.length < 8) {
    showFieldError(passwordInput, 'Введите пароль длиной не менее 8 символов.');
    return;
  }

  if (email !== demoEmail || password !== demoPassword) {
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

  if (input === emailInput || input === passwordInput) {
    clearFieldError(input);
    message.textContent = '';
  }
});

for (const button of form.querySelectorAll('button[type="button"]')) {
  button.addEventListener('click', () => {
    clearFieldError(emailInput);
    clearFieldError(passwordInput);
    message.textContent = 'Вход через соцсети показан в демонстрационном режиме.';
  });
}

form.noValidate = true;
restoreRememberedEmail();
