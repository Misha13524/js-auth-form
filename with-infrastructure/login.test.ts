import { expect, test } from 'vitest';
import { checkLogin } from './login';

const validLogin = {
  email: 'student@example.com',
  password: 'DemoPass123',
  emailHasWrongFormat: false,
};

test('принимает правильные данные', () => {
  expect(checkLogin(validLogin)).toBe('success');
});

test('отклоняет пустой email', () => {
  expect(checkLogin({ ...validLogin, email: '' })).toBe('invalid-email');
});

test('отклоняет email, который браузер отметил как некорректный', () => {
  const login = {
    ...validLogin,
    email: 'student',
    emailHasWrongFormat: true,
  };

  expect(checkLogin(login)).toBe('invalid-email');
});

test('отклоняет короткий пароль', () => {
  expect(checkLogin({ ...validLogin, password: '123' })).toBe('short-password');
});

test('отклоняет неверный пароль достаточной длины', () => {
  expect(checkLogin({ ...validLogin, password: 'WrongPass123' })).toBe(
    'wrong-credentials',
  );
});
