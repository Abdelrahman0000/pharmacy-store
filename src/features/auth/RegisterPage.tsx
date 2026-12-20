import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, MailCheck } from 'lucide-react';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';
import { PasswordField } from '../../components/PasswordField';
import { authError } from '../../lib/authErrors';

const schema = z
  .object({
    name: z.string().min(2, 'اكتب اسمك'),
    email: z.string().min(1, 'البريد الإلكتروني مطلوب').email('اكتب بريدًا صحيحًا'),
    phone: z
      .string()
      .min(8, 'رقم الهاتف قصير')
      .regex(/^[+0-9\s-]+$/, 'أرقام فقط، ويمكن استخدام + للدولة'),
    password: z.string().min(8, 'كلمة المرور 8 أحرف على الأقل'),
    confirm: z.string(),
  })
  .refine((values) => values.password === values.confirm, {
    path: ['confirm'],
    message: 'كلمتا المرور غير متطابقتين',
  });

type Values = z.infer<typeof schema>;

export function RegisterPage() {
  const [params] = useSearchParams();
  const redirect = params.get('redirect');
  const [createdEmail, setCreatedEmail] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', phone: '', password: '', confirm: '' },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    setSubmitting(true);
    try {
      await authApi.register({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
      });
      setCreatedEmail(values.email);
    } catch (error) {
      setServerError(authError(error, 'تعذر إنشاء الحساب. حاول تاني.'));
    } finally {
      setSubmitting(false);
    }
  });

  if (createdEmail) {
    return (
      <AuthShell
        title="تحقق من بريدك"
        lead="أنشأنا حسابك، وبعتنا رابط تحقق على بريدك الإلكتروني."
        asideTitle="خطوة واحدة تفصلك عن الطلب."
        asideBody="بعد التحقق من البريد تقدر تسجّل الدخول وتكمل طلبك بعنوانك المحفوظ."
        asidePoints={['رابط التحقق صالح 30 دقيقة', 'الدخول مقفول لحد التحقق', 'الرابط يشتغل مرة واحدة']}
        note="افتح الرسالة واضغط رابط التحقق، وبعدها سجّل الدخول."
      >
        <div className="auth-status">
          <span className="auth-status__icon">
            <MailCheck size={22} strokeWidth={1.9} aria-hidden="true" />
          </span>
          <h2>بعتنالك رسالة</h2>
          <p>
            بعتنا رابط التحقق إلى <strong dir="ltr">{createdEmail}</strong>. افتح الرسالة واضغط «Verify My Email»،
            وبعدها سجّل الدخول.
          </p>
          <ol className="auth-steps">
            <li>
              <span className="auth-steps__num">1</span>
              <span>افتح بريدك الإلكتروني وابحث عن رسالة من Pharmora.</span>
            </li>
            <li>
              <span className="auth-steps__num">2</span>
              <span>اضغط رابط التحقق داخل الرسالة. الرابط صالح 30 دقيقة.</span>
            </li>
            <li>
              <span className="auth-steps__num">3</span>
              <span>ارجع هنا وسجّل الدخول بنفس البريد وكلمة المرور.</span>
            </li>
          </ol>
          <p className="auth-alert auth-alert--info">
            <AlertCircle size={16} strokeWidth={1.9} aria-hidden="true" />
            <span>الرسالة مش موجودة؟ اتأكد من مجلد الرسائل غير المرغوبة، أو تواصل مع خدمة العملاء لو الحساب مش بيتفعل.</span>
          </p>
        </div>
        <Link
          to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}
          className="btn btn--block"
        >
          العودة لتسجيل الدخول
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="حساب جديد"
      lead="أنشئ حسابك لتقدر تطلب وتتابع حالة طلبك."
      asideTitle="حساب واحد لكل احتياجاتك."
      asideBody="عناوينك وطلباتك وتفضيلاتك في مكان واحد، مع أسعار دقيقة لفرعك."
      asidePoints={['عناوين محفوظة', 'متابعة الطلبات', 'تنبيهات التوفر']}
      note="عناوينك وطلباتك وتفضيلاتك في مكان واحد، بأسعار فرعك."
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <div className="auth-form__row auth-form__row--split">
          <label className="field">
            <span className="field__label">الاسم</span>
            <input
              className="input"
              autoComplete="name"
              aria-invalid={form.formState.errors.name ? true : undefined}
              {...form.register('name')}
            />
            {form.formState.errors.name ? <span className="field__error">{form.formState.errors.name.message}</span> : null}
          </label>

          <label className="field">
            <span className="field__label">رقم الهاتف</span>
            <input
              className="input"
              dir="ltr"
              autoComplete="tel"
              inputMode="tel"
              aria-invalid={form.formState.errors.phone ? true : undefined}
              {...form.register('phone')}
            />
            {form.formState.errors.phone ? <span className="field__error">{form.formState.errors.phone.message}</span> : null}
          </label>
        </div>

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
          autoComplete="new-password"
          hint="8 أحرف على الأقل."
          error={form.formState.errors.password?.message}
          inputProps={form.register('password')}
        />

        <PasswordField
          label="تأكيد كلمة المرور"
          autoComplete="new-password"
          error={form.formState.errors.confirm?.message}
          inputProps={form.register('confirm')}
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
              جارٍ الإنشاء…
            </>
          ) : (
            'إنشاء الحساب'
          )}
        </button>

        <div className="auth-links">
          <span>لديك حساب بالفعل؟</span>
          <Link to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>تسجيل الدخول</Link>
        </div>
      </form>
    </AuthShell>
  );
}
