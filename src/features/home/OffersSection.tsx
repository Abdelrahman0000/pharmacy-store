import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCatalogue } from '../catalog/useCatalogue';
import { Price } from '../../components/Price';
import { formatMoney } from '../../lib/format';

export function OffersSection() {
  const { entries, isLoading } = useCatalogue();

  const spreads = entries
    .filter((entry) => entry.offers.length > 1 && entry.minPrice !== null && entry.maxPrice !== null)
    .map((entry) => ({
      entry,
      gap: (entry.maxPrice ?? 0) - (entry.minPrice ?? 0),
      cheapest: entry.offers.reduce((best, offer) => (offer.price < best.price ? offer : best), entry.offers[0]),
      dearest: entry.offers.reduce((worst, offer) => (offer.price > worst.price ? offer : worst), entry.offers[0]),
    }))
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  return (
    <section className="section offers" aria-labelledby="offers-title">
      <div className="container container--wide">
        <div className="offers__panel">
          <div className="offers__head">
            <p className="eyebrow">العروض</p>
            <h2 id="offers-title">فروق أسعار حقيقية</h2>
            <p className="muted">
              لا نعرض خصمًا لا وجود له. يظهر هنا ما تنشره الصيدلية من تخفيضات فعلية على الكتالوج، وحتى ذلك
              الحين نعرض فروق الأسعار الحقيقية بين الفروع.
            </p>
            <Link to="/offers" className="link">
              كل العروض
              <ArrowLeft size={15} strokeWidth={1.7} />
            </Link>
          </div>

          <div className="offers__list">
            {isLoading ? <div className="skeleton" style={{ height: '12rem' }} /> : null}

            {!isLoading && spreads.length === 0 ? (
              <div className="offers__empty">
                <p>لا توجد فروق أسعار بين الفروع في الكتالوج الحالي.</p>
                <span className="small muted">
                  تُضاف العروض عندما تُسجّل الصيدلية سعرًا مخفّضًا لمنتج داخل فرع.
                </span>
              </div>
            ) : null}

            {spreads.map(({ entry, gap, cheapest, dearest }) => (
              <Link key={entry.product.id} to={`/product/${entry.product.id}`} className="offer-row">
                <div className="offer-row__text">
                  <span className="offer-row__name">{entry.product.name}</span>
                  <span className="offer-row__meta">
                    {entry.formLabel} · {entry.product.strength}
                  </span>
                </div>
                <div className="offer-row__price">
                  <Price value={cheapest.price} size="sm" />
                  <span className="offer-row__branch">في {cheapest.branchName}</span>
                  <span className="offer-row__branch">
                    أعلى سعر {formatMoney(dearest.price)} ج.م في {dearest.branchName}
                  </span>
                </div>
                <span className="offer-row__gap">فرق {formatMoney(gap)} ج.م</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
