import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export function Campaign() {
  return (
    <section className="campaign" aria-labelledby="campaign-title">
      <div className="container container--wide campaign__grid">
        <div className="campaign__copy">
          <p className="eyebrow campaign__eyebrow">روتين العناية</p>
          <h2 id="campaign-title" className="campaign__title">
            اهتم بنفسك.
            <br />
            كل يوم.
          </h2>
          <p className="campaign__body">
            روتين بسيط يبدأ بمنتج واحد مناسب: مرطب يناسب بشرتك، أو مكمّل يدعم يومك، أو عناية تحتاجها بعد يوم
            طويل. اختر ما يناسبك، واترك الباقي علينا.
          </p>
          <div className="campaign__actions">
            <Link to="/products" className="btn btn--light">
              تسوّق العناية اليومية
              <ArrowLeft size={16} strokeWidth={1.7} />
            </Link>
            <Link to="/categories" className="campaign__link">
              تصفّح الأقسام
            </Link>
          </div>
        </div>
        <figure className="campaign__figure">
          <img src="/media/campaign.webp" alt="يدان تضعان كريم عناية في ضوء طبيعي هادئ" loading="lazy" decoding="async" />
          <figcaption>عناية يومية، بلا تعقيد.</figcaption>
        </figure>
      </div>
    </section>
  );
}
