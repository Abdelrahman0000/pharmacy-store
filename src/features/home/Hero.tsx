import { Link } from 'react-router-dom';
import { ArrowLeft, MapPin } from 'lucide-react';
import { useBranch } from '../branch/BranchProvider';
import { useUi } from '../ui/UiProvider';

export function Hero() {
  const { branches, branch } = useBranch();
  const { openBranchPrompt } = useUi();
  const deliveryBranches = branches.filter((item) => item.deliveryEnabled);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container container--wide hero__grid">
        <div className="hero__copy">
          <p className="eyebrow">Pharmora · صيدلية العناية اليومية</p>
          <h1 id="hero-title" className="display hero__title">
            العناية بصحتك،
            <br />
            بأسلوب أبسط.
          </h1>
          <p className="lede hero__lede">
            كل احتياجاتك الصحية ومنتجات العناية اليومية، في تجربة واحدة تجمع الراحة والثقة والاختيار الذكي.
          </p>
          <div className="hero__actions">
            <Link to="/products" className="btn">
              اكتشف المنتجات
              <ArrowLeft size={16} strokeWidth={1.7} />
            </Link>
            <Link to="/categories" className="btn btn--ghost">
              تسوق الأقسام
            </Link>
          </div>
          <dl className="hero__facts">
            <div>
              <dt>الأسعار</dt>
              <dd>تُعرض بحسب الفرع</dd>
            </div>
            <div>
              <dt>الفروع المتاحة للطلب</dt>
              <dd>{deliveryBranches.length > 0 ? `${deliveryBranches.length} فرع` : 'تُعلن من الإدارة'}</dd>
            </div>
            <div>
              <dt>التوصيل</dt>
              <dd>داخل نطاق التغطية</dd>
            </div>
          </dl>
        </div>

        <div className="hero__visual">
          <div className="hero__frame">
            <img src="/media/hero.webp" alt="منتجات عناية على سطح دافئ بضوء طبيعي" width={1200} height={1500} />
          </div>
          <div className="hero__caption">
            <span className="hero__caption-label">اختيارات العناية</span>
            <p>منتجات يومية مختارة بعناية، بأسعار واضحة لكل فرع.</p>
          </div>
          <button type="button" className="hero__branch" onClick={openBranchPrompt}>
            <MapPin size={15} strokeWidth={1.7} />
            <span>
              <span className="hero__branch-label">فرعك الحالي</span>
              <strong>{branch ? branch.name : 'اختر الفرع'}</strong>
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
