import { Link } from 'react-router-dom';
import { ArrowLeft, BadgeCheck, Clock, Wallet } from 'lucide-react';

const POINTS = [
  { icon: Wallet, label: 'سعر واضح لكل فرع' },
  { icon: Clock, label: 'مواعيد توصيل حسب المنطقة' },
  { icon: BadgeCheck, label: 'متابعة الطلب حتى الاستلام' },
];

export function Campaign() {
  return (
    <section className="campaign" aria-labelledby="campaign-title">
      <div className="container container--wide">
        <div className="campaign__panel">
          <div className="campaign__copy">
            <p className="eyebrow campaign__eyebrow">عناية يومية</p>
            <h2 id="campaign-title" className="campaign__title">
              لأن صحتك تهمنا
            </h2>
            <p className="campaign__body">
              من دواء تحتاجه اليوم إلى منتجات العناية اليومية، اطلب بسهولة وتابع طلبك حتى يصلك.
            </p>
            <ul className="campaign__points">
              {POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <li key={point.label}>
                    <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                    {point.label}
                  </li>
                );
              })}
            </ul>
            <div className="campaign__actions">
              <Link to="/products" className="btn">
                ابدأ التسوق
                <ArrowLeft size={16} strokeWidth={1.8} />
              </Link>
              <Link to="/about" className="campaign__link">
                تعرّف على Pharmora
              </Link>
            </div>
          </div>
          <div className="campaign__figure">
            <img
              src="/media/campaign-delivery-light.webp"
              alt="سكوتر توصيل أخضر بصندوق طبي أبيض على خلفية فاتحة"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
