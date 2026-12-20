import { useState } from 'react';
import { Link } from 'react-router-dom';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';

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
      setError(value instanceof Error ? value.message : 'تعذر إرسال الرابط');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="نسيت كلمة المرور"
      lead="أدخل بريدك وسنرسل رابط إعادة التعيين إن كان الحساب موجودًا."
      asideTitle="استعادة الوصول بخطوة واحدة."
      asideBody="لأسباب أمنية لا نؤكد وجود الحساب من عدمه، لكن الرسالة تصل إلى البريد المسجّل فقط."
    >
      <form className="auth-form" onSubmit={submit} noValidate>
        <label className="field">
          <span className="field__label">البريد الإلكتروني</span>
          <input
            className="input"
            dir="ltr"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        {error ? <p className="notice notice--error">{error}</p> : null}
        {sent ? <p className="notice">إن كان البريد مسجّلًا، وصلتك رسالة تحتوي رابط إعادة التعيين.</p> : null}
        <button type="submit" className="btn btn--block" disabled={submitting || email.trim().length === 0}>
          {submitting ? 'جارٍ الإرسال…' : 'إرسال الرابط'}
        </button>
        <div className="auth-links">
          <Link to="/login">العودة لتسجيل الدخول</Link>
        </div>
      </form>
    </AuthShell>
  );
}
