import { Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { ThemeToggle } from '../theme/ThemeToggle';

export function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="container container--wide">
        <header className="page-head">
          <h1>حسابي</h1>
          <p>بيانات الحساب المستخدمة في الطلب والتواصل.</p>
        </header>

        <div className="account">
          <nav className="account__nav" aria-label="أقسام الحساب">
            <Link to="/account" className="account__link account__link--active">
              بياناتي
            </Link>
            <Link to="/account/addresses" className="account__link">
              عناويني
            </Link>
            <Link to="/orders" className="account__link">
              طلباتي
            </Link>
          </nav>

          <div className="account__panel">
            <section className="panel">
              <div className="panel__head">
                <h2>البيانات الأساسية</h2>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                >
                  <LogOut size={14} strokeWidth={1.7} />
                  تسجيل الخروج
                </button>
              </div>
              <dl className="spec-list">
                <div className="spec-list__row">
                  <dt>الاسم</dt>
                  <dd>{user?.name ?? '—'}</dd>
                </div>
                <div className="spec-list__row">
                  <dt>البريد الإلكتروني</dt>
                  <dd dir="ltr">{user?.email ?? '—'}</dd>
                </div>
                <div className="spec-list__row">
                  <dt>الهاتف</dt>
                  <dd dir="ltr">{user?.phone ?? '—'}</dd>
                </div>
                <div className="spec-list__row">
                  <dt>حالة الهاتف</dt>
                  <dd>{user?.isPhoneVerified ? 'مُوثَّق' : 'غير موثّق بعد'}</dd>
                </div>
              </dl>
              <p className="summary__note">
                تعديل الاسم أو الهاتف غير متاح من الواجهة بعد؛ تُدار هذه البيانات من إدارة الحساب.
              </p>
            </section>

            <section className="panel">
              <div className="panel__head">
                <h2>المظهر</h2>
              </div>
              <ThemeToggle />
            </section>

            <section className="panel">
              <h2>عناوين التوصيل</h2>
              <p className="muted small">
                تحتاج كل طلب إلى عنوان مسجّل داخل منطقة تغطية. أضف عناوينك مرة واحدة واستخدمها في كل طلب.
              </p>
              <Link to="/account/addresses" className="btn btn--ghost btn--sm" style={{ justifySelf: 'start' }}>
                إدارة العناوين
              </Link>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
