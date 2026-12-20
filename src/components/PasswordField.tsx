import { useState, type ComponentProps } from 'react';
import { Eye, EyeOff } from 'lucide-react';

type PasswordFieldProps = {
  label: string;
  error?: string;
  hint?: string;
  autoComplete?: string;
  inputProps: ComponentProps<'input'>;
};

export function PasswordField({ label, error, hint, autoComplete, inputProps }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const id = inputProps.id ?? inputProps.name ?? 'password';

  return (
    <label className="field" htmlFor={id}>
      <span className="field__label">{label}</span>
      <span className="password-wrap">
        <input
          {...inputProps}
          id={id}
          className="input"
          type={visible ? 'text' : 'password'}
          dir="ltr"
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
        />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
          aria-pressed={visible}
        >
          {visible ? <EyeOff size={17} strokeWidth={1.7} /> : <Eye size={17} strokeWidth={1.7} />}
        </button>
      </span>
      {hint && !error ? <span className="field__hint">{hint}</span> : null}
      {error ? <span className="field__error">{error}</span> : null}
    </label>
  );
}
