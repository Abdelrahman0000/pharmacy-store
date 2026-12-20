import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, MailWarning } from 'lucide-react';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';
import { authError } from '../../lib/authErrors';

type State = 'idle' | 'working' | 'done' | 'error';

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [state, setState] = useState<State>('idle');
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
        setMessage('تم التحقق من بريدك. تقدر تسجّل الدخول الآن.');
      })
      .catch((error: unknown) => {
        setState('error');
        setMessage(authError(error, 'تعذر التحقق من الرابط. اطلب رابطًا جديدًا أو تواصل مع الدعم.'));
      });
  }, [token]);

  return (
    <AuthShell
      title="تحقق البريد"
      lead="بنأكد رابط التحقق اللي وصلك على بريدك."
      asideTitle="بريد موثّق، حساب أكثر أمانًا."
      asideBody="التحقق من البريد بيحمي حسابك ويضمن وصول إشعارات الطلب إليك."
      asidePoints={['حماية الحساب', 'وصول إشعارات الطلب', 'استعادة كلمة المرور']}
      note="بنتأكد من رابط التحقق اللي في رسالتك."
    >
      <div className="auth-status">
        {token.length === 0 ? (
          <>
            <span className="auth-status__icon auth-status__icon--info">
              <MailWarning size={22} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <h2>الرابط ناقص</h2>
            <p>الرابط اللي فتحته مافيهوش رمز تحقق. افتح الرابط اللي في رسالة البريد مباشرة.</p>
          </>
        ) : null}

        {state === 'working' ? (
          <>
            <span className="auth-status__icon auth-status__icon--info">
              <Loader2 size={22} strokeWidth={1.9} className="spin" aria-hidden="true" />
            </span>
            <h2>جارٍ التحقق…</h2>
            <p>ثواني وبنأكد الرابط.</p>
          </>
        ) : null}

        {state === 'done' ? (
          <>
            <span className="auth-status__icon">
              <CheckCircle2 size={22} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <h2>تم التحقق</h2>
            <p>{message}</p>
          </>
        ) : null}

        {state === 'error' ? (
          <>
            <span className="auth-status__icon auth-status__icon--error">
              <AlertCircle size={22} strokeWidth={1.9} aria-hidden="true" />
            </span>
            <h2>الرابط مش صالح</h2>
            <p>{message}</p>
            <p className="auth-alert auth-alert--info">
              <AlertCircle size={16} strokeWidth={1.9} aria-hidden="true" />
              <span>روابط التحقق صالحة 30 دقيقة وتشتغل مرة واحدة. لو الرابط انتهى، تواصل مع خدمة العملاء لتفعيل الحساب.</span>
            </p>
          </>
        ) : null}
      </div>

      <Link to="/login" className="btn btn--block">
        {state === 'done' ? 'تسجيل الدخول' : 'العودة لتسجيل الدخول'}
      </Link>
    </AuthShell>
  );
}
