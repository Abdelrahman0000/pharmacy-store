import { Link } from 'react-router-dom';
import { useCatalogue } from './useCatalogue';
import { Price } from '../../components/Price';
import { formatMoney } from '../../lib/format';
import { EmptyState } from '../../components/EmptyState';

export function OffersPage() {
  const { entries, isLoading } = useCatalogue();

  const spreads = entries
    .filter((entry) => entry.offers.length > 1 && entry.minPrice !== null && entry.maxPrice !== null)
    .map((entry) => ({
      entry,
      gap: (entry.maxPrice ?? 0) - (entry.minPrice ?? 0),
      cheapest: entry.offers.reduce((best, offer) => (offer.price < best.price ? offer : best), entry.offers[0]),
      highest: entry.offers.reduce((worst, offer) => (offer.price > worst.price ? offer : worst), entry.offers[0]),
    }))
    .filter((item) => item.gap > 0)
    .sort((a, b) => b.gap - a.gap);

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">العروض</span>
        </nav>

        <header className="page-head">
          <h1>العروض</h1>
          <p>
            لا يوجد حقل خصم على المنتج في النظام الحالي، لذلك لا نعرض أي «خصم» غير حقيقي. ما تراه هنا هو فرق
            السعر الفعلي للمنتج نفسه بين الفروع، وهو الفرق الذي يمكنك الاستفادة منه بالطلب من الفرع الأقل سعرًا.
          </p>
        </header>

        {isLoading ? <div className="skeleton" style={{ height: '16rem' }} /> : null}

        {!isLoading && spreads.length === 0 ? (
          <EmptyState
            title="لا فروق أسعار بين الفروع"
            body="عندما تختلف أسعار المنتج بين الفروع، تظهر الفروق هنا تلقائيًا."
            action={
              <Link to="/products" className="btn btn--ghost btn--sm">
                تصفّح الكتالوج
              </Link>
            }
          />
        ) : null}

        {spreads.length > 0 ? (
          <div className="offers__list" style={{ borderBlockStart: '1px solid var(--line)' }}>
            {spreads.map(({ entry, gap, cheapest, highest }) => (
              <Link key={entry.product.id} to={`/product/${entry.product.id}`} className="offer-row">
                <div className="offer-row__text">
                  <span className="offer-row__name">{entry.product.name}</span>
                  <span className="offer-row__meta">
                    {entry.categoryLabel} · {entry.product.strength} · {entry.product.manufacturer}
                  </span>
                </div>
                <div className="offer-row__price">
                  <Price value={cheapest.price} size="sm" />
                  <span className="offer-row__branch">في {cheapest.branchName}</span>
                </div>
                <span className="offer-row__gap">
                  فرق {formatMoney(gap)} ج.م عن {highest.branchName}
                </span>
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
