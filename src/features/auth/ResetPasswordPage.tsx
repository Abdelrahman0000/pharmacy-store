import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [state, setState] = useState<'idle' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('كلمة المرور 8 أحرف على الأقل');
      return;
    }
    if (password !== confirm) {
      setError('كلمتا المرور غير متطابقتين');
      return;
    }
    setSubmitting(true);
    try {
      await authApi.resetPassword(token, password);
      setState('done');
    } catch (value) {
      setError(value instanceof Error ? value.message : 'تعذر تغيير كلمة المرور');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="كلمة مرور جديدة"
      lead="اختر كلمة مرور قوية لحسابك."
      asideTitle="أمان الحساب أولًا."
      asideBody="بعد التغيير تصبح الروابط القديمة غير صالحة، ويجب تسجيل الدخول من جديد."
    >
      {token.length === 0 ? (
        <p className="notice notice--error">الرابط لا يحتوي على رمز إعادة تعيين صالح.</p>
      ) : null}
      {state === 'done' ? (
        <>
          <p className="notice">تم تغيير كلمة المرور. سجّل الدخول بكلمة المرور الجديدة.</p>
          <Link to="/login" className="btn btn--block">
            تسجيل الدخول
          </Link>
        </>
      ) : (
        <form className="auth-form" onSubmit={submit} noValidate>
          <label className="field">
            <span className="field__label">كلمة المرور الجديدة</span>
            <input
              className="input"
              type="password"
              dir="ltr"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          <label className="field">
            <span className="field__label">تأكيد كلمة المرور</span>
            <input
              className="input"
              type="password"
              dir="ltr"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </label>
          {error ? <p className="notice notice--error">{error}</p> : null}
          <button type="submit" className="btn btn--block" disabled={submitting || token.length === 0}>
            {submitting ? 'جارٍ الحفظ…' : 'حفظ كلمة المرور'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}
