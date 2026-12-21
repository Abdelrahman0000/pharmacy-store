import { Link } from 'react-router-dom';
import { MapPin, Phone } from 'lucide-react';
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
            <Wordmark />
            <p className="site-footer__statement">
              صيدليتك المفضلة في متناول يدك: أدوية وعناية يومية بأسعار واضحة وتوصيل حسب منطقتك.
            </p>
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
            <div className="site-footer__col">
              <h4>Pharmora</h4>
              <Link to="/about">عنّا</Link>
              <Link to="/branches">الفروع</Link>
              <Link to="/contact">تواصل</Link>
              <Link to="/#services">خدماتنا</Link>
              <Link to="/products">المنتجات</Link>
            </div>
          </div>

          <div className="site-footer__col site-footer__col--branches">
            <h4>فروعنا</h4>
            {activeBranches.length === 0 ? (
              <p className="site-footer__muted">تُنشر الفروع من لوحة إدارة الصيدلية.</p>
            ) : (
              activeBranches.slice(0, 4).map((branch) => (
                <span key={branch.id} className="site-footer__branch">
                  <span className="site-footer__branch-name">
                    <MapPin size={14} strokeWidth={1.8} aria-hidden="true" />
                    {branch.name}
                  </span>
                  <span className="site-footer__branch-address">{branch.address}</span>
                </span>
              ))
            )}
            <span className="site-footer__muted site-footer__phone">
              <Phone size={14} strokeWidth={1.8} aria-hidden="true" />
              للاستفسار تواصل مع فرعك
            </span>
          </div>
        </div>

        <div className="site-footer__bottom">
          <p className="site-footer__legal">© 2026 Pharmora — جميع الحقوق محفوظة. الأسعار والتوافر يُعرضان بحسب الفرع.</p>
          <div className="site-footer__legal">
            <Link to="/about">الشروط</Link>
            <Link to="/about">الخصوصية</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
