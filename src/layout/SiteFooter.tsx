import { Link } from 'react-router-dom';
import { Wordmark } from '../components/Wordmark';
import { useBranch } from '../features/branch/BranchProvider';

export function SiteFooter() {
  const { branches } = useBranch();
  const activeBranches = branches.filter((branch) => branch.isActive);

  return (
    <footer className="site-footer">
      <div className="container container--wide">
        <div className="site-footer__top">
          <div className="site-footer__intro">
            <p className="eyebrow eyebrow--plain site-footer__eyebrow">Pharmora</p>
            <p className="site-footer__statement">صيدلية تعرف احتياجك اليومي، وتبني عليه تجربة طلب هادئة.</p>
          </div>
          <div className="site-footer__grid">
            <div className="site-footer__col">
              <h4>تسوّق</h4>
              <Link to="/products">كل المنتجات</Link>
              <Link to="/categories">الأقسام</Link>
              <Link to="/offers">العروض</Link>
              <Link to="/search">البحث</Link>
            </div>
            <div className="site-footer__col">
              <h4>حسابك</h4>
              <Link to="/account">بياناتي</Link>
              <Link to="/account/addresses">عناويني</Link>
              <Link to="/orders">طلباتي</Link>
              <Link to="/login">تسجيل الدخول</Link>
            </div>
            <div className="site-footer__col site-footer__col--branches">
              <h4>الفروع</h4>
              {activeBranches.length === 0 ? (
                <p className="site-footer__muted">تُنشر الفروع من لوحة إدارة الصيدلية.</p>
              ) : (
                activeBranches.slice(0, 4).map((branch) => (
                  <span key={branch.id} className="site-footer__branch">
                    <span>{branch.name}</span>
                    <span className="site-footer__branch-address">{branch.address}</span>
                  </span>
                ))
              )}
            </div>
          </div>
        </div>
        <div className="site-footer__bottom">
          <Wordmark tone="light" />
          <p className="site-footer__legal">© 2026 Pharmora — جميع الحقوق محفوظة. الأسعار والتوافر يُعرضان بحسب الفرع.</p>
        </div>
      </div>
    </footer>
  );
}
