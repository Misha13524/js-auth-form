import type { Ref } from 'react';

type LoginFieldProps = {
  id: 'email' | 'password';
  label: string;
  autoComplete: 'username' | 'current-password';
  value: string;
  invalid: boolean;
  onChange: (value: string) => void;
  inputRef: Ref<HTMLInputElement>;
};

export function LoginField({
  id,
  label,
  autoComplete,
  value,
  invalid,
  onChange,
  inputRef,
}: LoginFieldProps) {
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input
        ref={inputRef}
        id={id}
        name={id}
        type={id}
        autoComplete={autoComplete}
        value={value}
        onChange={(event) => onChange(event.currentTarget.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? 'login-message' : undefined}
        required
      />
    </div>
  );
}
