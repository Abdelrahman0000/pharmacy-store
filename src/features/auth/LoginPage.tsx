import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from './AuthProvider';
import { AuthShell } from './AuthShell';

const schema = z.object({
  email: z.string().min(1, 'البريد الإلكتروني مطلوب').email('اكتب بريدًا صحيحًا'),
  password: z.string().min(8, 'كلمة المرور 8 أحرف على الأقل'),
});

type Values = z.infer<typeof schema>;

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') ?? '/';
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setSubmitting(true);
    try {
      await login(values.email, values.password);
      navigate(redirect, { replace: true });
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'تعذر تسجيل الدخول');
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      title="تسجيل الدخول"
      lead="أدخل بياناتك لمتابعة الطلب وإدارة عناوينك."
      asideTitle="طلبك محفوظ، من أول منتج حتى التسليم."
      asideBody="سجّل الدخول لتكمل من حيث توقفت، وتستخدم عناوينك المحفوظة في كل طلب."
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span className="field__label">البريد الإلكتروني</span>
          <input className="input" dir="ltr" autoComplete="email" {...form.register('email')} />
          {form.formState.errors.email ? <span className="field__error">{form.formState.errors.email.message}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">كلمة المرور</span>
          <input className="input" type="password" dir="ltr" autoComplete="current-password" {...form.register('password')} />
          {form.formState.errors.password ? (
            <span className="field__error">{form.formState.errors.password.message}</span>
          ) : null}
        </label>

        {serverError ? <p className="notice notice--error">{serverError}</p> : null}

        <button type="submit" className="btn btn--block" disabled={submitting}>
          {submitting ? 'جارٍ الدخول…' : 'دخول'}
        </button>

        <div className="auth-links">
          <Link to="/forgot-password">نسيت كلمة المرور؟</Link>
          <Link to={`/register${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>
            حساب جديد
          </Link>
        </div>
      </form>
    </AuthShell>
  );
}
