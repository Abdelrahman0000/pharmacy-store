import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [state, setState] = useState<'idle' | 'working' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current || token.length === 0) {
      return;
    }
    started.current = true;
    setState('working');
    authApi
      .verifyEmail(token)
      .then(() => {
        setState('done');
        setMessage('تم التحقق من بريدك. يمكنك تسجيل الدخول الآن.');
      })
      .catch((error: unknown) => {
        setState('error');
        setMessage(error instanceof Error ? error.message : 'تعذر التحقق من الرابط');
      });
  }, [token]);

  return (
    <AuthShell
      title="تحقق البريد"
      lead="نؤكد رابط التحقق المرسل إلى بريدك."
      asideTitle="بريد موثّق، حساب أكثر أمانًا."
      asideBody="نستخدم التحقق من البريد لحماية حسابك وضمان وصول إشعارات الطلب إليك."
    >
      {token.length === 0 ? (
        <p className="notice">الرابط لا يحتوي على رمز تحقق. افتح الرابط المرسل إلى بريدك مباشرة.</p>
      ) : null}
      {state === 'working' ? <p className="muted">جارٍ التحقق…</p> : null}
      {state === 'done' ? <p className="notice">{message}</p> : null}
      {state === 'error' ? <p className="notice notice--error">{message}</p> : null}
      <Link to="/login" className="btn btn--block">
        تسجيل الدخول
      </Link>
    </AuthShell>
  );
}
