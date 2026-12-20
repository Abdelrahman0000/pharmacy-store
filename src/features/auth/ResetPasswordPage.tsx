import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, MailWarning } from 'lucide-react';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';
import { PasswordField } from '../../components/PasswordField';
import { authError } from '../../lib/authErrors';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setFieldError(null);
    if (password.length < 8) {
      setFieldError('كلمة المرور 8 أحرف على الأقل');
      return;
    }
    if (password !== confirm) {
      setFieldError('كلمتا المرور غير متطابقتين');
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (value) {
      setError(authError(value, 'تعذر تغيير كلمة المرور. حاول تاني.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="كلمة مرور جديدة"
      lead="اختار كلمة مرور قوية لحسابك."
      asideTitle="أمان الحساب أولًا."
      asideBody="بعد التغيير الروابط القديمة بتبقى غير صالحة، ولازم تسجّل الدخول من جديد."
      asidePoints={['الروابط القديمة بتتلغي', 'دخول جديد بعد التغيير', '8 أحرف على الأقل']}
      note="بعد التغيير سجّل الدخول بكلمة المرور الجديدة."
    >
      {token.length === 0 ? (
        <div className="auth-status">
          <span className="auth-status__icon auth-status__icon--error">
            <MailWarning size={22} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h2>الرابط ناقص</h2>
          <p>الرابط اللي فتحته مافيهوش رمز إعادة تعيين صالح. اطلب رابطًا جديدًا من صفحة «نسيت كلمة المرور».</p>
          <Link to="/forgot-password" className="btn btn--block">
            طلب رابط جديد
          </Link>
        </div>
      ) : done ? (
        <div className="auth-status">
          <span className="auth-status__icon">
            <CheckCircle2 size={22} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h2>تم تغيير كلمة المرور</h2>
          <p>سجّل الدخول بكلمة المرور الجديدة.</p>
          <Link to="/login" className="btn btn--block">
            تسجيل الدخول
          </Link>
        </div>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <PasswordField
            label="كلمة المرور الجديدة"
            autoComplete="new-password"
            hint="8 أحرف على الأقل."
            error={fieldError ?? undefined}
            inputProps={{
              value: password,
              onChange: (event) => setPassword(event.target.value),
            }}
          />
          <PasswordField
            label="تأكيد كلمة المرور"
            autoComplete="new-password"
            inputProps={{
              value: confirm,
              onChange: (event) => setConfirm(event.target.value),
            }}
          />

          {error ? (
            <p className="auth-alert auth-alert--error" role="alert">
              <AlertCircle size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>{error}</span>
            </p>
          ) : null}

          <button type="submit" className="btn btn--block auth-submit" disabled={submitting}>
            {submitting ? (
              <>
                <span className="spinner" aria-hidden="true" />
                جارٍ الحفظ…
              </>
            ) : (
              'حفظ كلمة المرور'
            )}
          </button>

          <div className="auth-links">
            <Link to="/login">العودة لتسجيل الدخول</Link>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
