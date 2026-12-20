import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, ShoppingBag } from 'lucide-react';
import { useAuth } from './AuthProvider';
import { AuthShell } from './AuthShell';
import { PasswordField } from '../../components/PasswordField';
import { authError } from '../../lib/authErrors';
import { readPendingCartItem } from '../cart/useAddToCart';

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
  const pendingItem = readPendingCartItem();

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
      setServerError(authError(error, 'تعذر تسجيل الدخول. حاول تاني.'));
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <AuthShell
      title="تسجيل الدخول"
      lead="أدخل بياناتك لمتابعة طلبك وإدارة عناوينك."
      asideTitle="طلبك محفوظ، من أول منتج لحد التسليم."
      asideBody="سجّل الدخول لتكمل من حيث وقفت، وتستخدم عناوينك المحفوظة في كل طلب."
      asidePoints={['عناوين محفوظة', 'متابعة الطلب لحظة بلحظة', 'أسعار فرعك بالظبط']}
      note="حساب واحد يجمع عناوينك وطلباتك وتفضيلاتك."
    >
      {pendingItem ? (
        <p className="auth-alert auth-alert--info">
          <ShoppingBag size={16} strokeWidth={1.9} aria-hidden="true" />
          <span>سجّل دخولك ونكمّل إضافة المنتج للسلة تلقائيًا.</span>
        </p>
      ) : null}

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span className="field__label">البريد الإلكتروني</span>
          <input
            className="input"
            dir="ltr"
            type="email"
            autoComplete="email"
            aria-invalid={form.formState.errors.email ? true : undefined}
            {...form.register('email')}
          />
          {form.formState.errors.email ? <span className="field__error">{form.formState.errors.email.message}</span> : null}
        </label>

        <PasswordField
          label="كلمة المرور"
          autoComplete="current-password"
          error={form.formState.errors.password?.message}
          inputProps={form.register('password')}
        />

        {serverError ? (
          <p className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={16} strokeWidth={1.9} aria-hidden="true" />
            <span>{serverError}</span>
          </p>
        ) : null}

        <button type="submit" className="btn btn--block auth-submit" disabled={submitting}>
          {submitting ? (
            <>
              <span className="spinner" aria-hidden="true" />
              جارٍ الدخول…
            </>
          ) : (
            'دخول'
          )}
        </button>

        <div className="auth-links">
          <Link to="/forgot-password">نسيت كلمة المرور؟</Link>
          <span>
            جديد معانا؟{' '}
            <Link to={`/register${redirect !== '/' ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>أنشئ حساب</Link>
          </span>
        </div>
      </form>
    </AuthShell>
  );
}
