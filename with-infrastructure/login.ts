type LoginData = {
  email: string;
  password: string;
  emailHasWrongFormat: boolean;
};

type LoginResult =
  'invalid-email' | 'short-password' | 'wrong-credentials' | 'success';

export function checkLogin({
  email,
  password,
  emailHasWrongFormat,
}: LoginData): LoginResult {
  if (!email || emailHasWrongFormat) {
    return 'invalid-email';
  }

  if (password.length < 8) {
    return 'short-password';
  }

  if (email !== 'student@example.com' || password !== 'DemoPass123') {
    return 'wrong-credentials';
  }

  return 'success';
}
