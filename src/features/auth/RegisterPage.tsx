import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authApi } from '../../lib/endpoints';
import { AuthShell } from './AuthShell';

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
  const [created, setCreated] = useState(false);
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
      setCreated(true);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'تعذر إنشاء الحساب');
    } finally {
      setSubmitting(false);
    }
  });

  if (created) {
    return (
      <AuthShell
        title="تحقق من بريدك"
        lead="أنشأنا حسابك، وأرسلنا رابط تحقق إلى بريدك الإلكتروني."
        asideTitle="خطوة واحدة تفصلك عن الطلب."
        asideBody="بعد التحقق من البريد يمكنك تسجيل الدخول وإكمال طلبك بعنوانك المحفوظ."
      >
        <p className="notice">
          افتح الرسالة المرسلة إلى بريدك واضغط رابط التحقق. لن تعمل عملية الدخول قبل التحقق من البريد.
        </p>
        <Link to="/login" className="btn btn--block">
          العودة لتسجيل الدخول
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="حساب جديد"
      lead="أنشئ حسابك لتتمكن من الطلب ومتابعة حالته."
      asideTitle="حساب واحد لكل احتياجاتك."
      asideBody="عناوينك، طلباتك، وتفضيلاتك في مكان واحد، مع أسعار دقيقة لفرعك."
    >
      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <label className="field">
          <span className="field__label">الاسم</span>
          <input className="input" autoComplete="name" {...form.register('name')} />
          {form.formState.errors.name ? <span className="field__error">{form.formState.errors.name.message}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">البريد الإلكتروني</span>
          <input className="input" dir="ltr" autoComplete="email" {...form.register('email')} />
          {form.formState.errors.email ? <span className="field__error">{form.formState.errors.email.message}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">رقم الهاتف</span>
          <input className="input" dir="ltr" autoComplete="tel" {...form.register('phone')} />
          {form.formState.errors.phone ? <span className="field__error">{form.formState.errors.phone.message}</span> : null}
        </label>

        <label className="field">
          <span className="field__label">كلمة المرور</span>
          <input className="input" type="password" dir="ltr" autoComplete="new-password" {...form.register('password')} />
          {form.formState.errors.password ? (
            <span className="field__error">{form.formState.errors.password.message}</span>
          ) : null}
        </label>

        <label className="field">
          <span className="field__label">تأكيد كلمة المرور</span>
          <input className="input" type="password" dir="ltr" autoComplete="new-password" {...form.register('confirm')} />
          {form.formState.errors.confirm ? (
            <span className="field__error">{form.formState.errors.confirm.message}</span>
          ) : null}
        </label>

        {serverError ? <p className="notice notice--error">{serverError}</p> : null}

        <button type="submit" className="btn btn--block" disabled={submitting}>
          {submitting ? 'جارٍ الإنشاء…' : 'إنشاء الحساب'}
        </button>

        <div className="auth-links">
          <span className="muted">لديك حساب بالفعل؟</span>
          <Link to={`/login${redirect ? `?redirect=${encodeURIComponent(redirect)}` : ''}`}>تسجيل الدخول</Link>
        </div>
      </form>
    </AuthShell>
  );
}
