import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, MailCheck } from 'lucide-react';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';
import { authError } from '../../lib/authErrors';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await authApi.forgotPassword(email.trim());
      setSent(true);
    } catch (value) {
      setError(authError(value, 'تعذر إرسال الرابط. حاول تاني.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="نسيت كلمة المرور"
      lead="اكتب بريدك وبنبعتلك رابط لإعادة التعيين لو الحساب موجود."
      asideTitle="استعادة الوصول بخطوة واحدة."
      asideBody="لأسباب أمنية مش بنأكد وجود الحساب من عدمه، والرسالة بتوصل للبريد المسجّل فقط."
      asidePoints={['الرابط صالح 30 دقيقة', 'بيشتغل مرة واحدة', 'بيلغي أي رابط قديم']}
      note="الرسالة بتوصل للبريد المسجّل فقط، والرابط صالح 30 دقيقة."
    >
      {sent ? (
        <div className="auth-status">
          <span className="auth-status__icon">
            <MailCheck size={22} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h2>شوف بريدك</h2>
          <p>
            لو البريد <strong dir="ltr">{email}</strong> مسجّل عندنا، وصلك رابط لإعادة تعيين كلمة المرور. الرابط صالح
            30 دقيقة.
          </p>
          <Link to="/login" className="btn btn--block">
            العودة لتسجيل الدخول
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field__label">البريد الإلكتروني</span>
            <input
              className="input"
              dir="ltr"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          {error ? (
            <p className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}

          <button type="submit" className="btn btn--block auth-submit" disabled={submitting || email.trim().length === 0}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جارٍ الإرسال…
              </>
            ) : (
              'إرسال الرابط'
            )}
          </button>

          <div className="auth-links">
            <Link to="/login">العودة لتسجيل الدخول</Link>
            <Link to="/register">حساب جديد</Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
