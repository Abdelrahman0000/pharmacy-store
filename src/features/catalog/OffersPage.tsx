import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MapPin, TrendingDown } from "lucide-react";
import { useCatalogue, type CatalogueEntry, type Offer } from "./useCatalogue";
import { Price } from "../../components/Price";
import { formatMoney } from "../../lib/format";
import { EmptyState } from "../../components/EmptyState";

type Spread = {
  entry: CatalogueEntry;
  gap: number;
  gapPercent: number;
  cheapest: Offer;
  dearest: Offer;
};

type SortMode = "gap" | "cheapest";

function buildSpreads(entries: CatalogueEntry[]): Spread[] {
  return entries
    .filter((entry) => entry.offers.length > 1 && entry.minPrice !== null && entry.maxPrice !== null)
    .map((entry) => {
      const cheapest = entry.offers.reduce(
        (best, offer) => (offer.price < best.price ? offer : best),
        entry.offers[0],
      );
      const dearest = entry.offers.reduce(
        (worst, offer) => (offer.price > worst.price ? offer : worst),
        entry.offers[0],
      );
      const gap = dearest.price - cheapest.price;
      return {
        entry,
        gap,
        gapPercent: cheapest.price > 0 ? (gap / cheapest.price) * 100 : 0,
        cheapest,
        dearest,
      };
    })
    .filter((item) => item.gap > 0);
}

export function OffersPage() {
  const { entries, isLoading, isError, refetch } = useCatalogue();
  const [sort, setSort] = useState<SortMode>("gap");

  const spreads = useMemo(() => buildSpreads(entries), [entries]);

  const sorted = useMemo(() => {
    const list = [...spreads];
    list.sort((a, b) => (sort === "gap" ? b.gap - a.gap : a.cheapest.price - b.cheapest.price));
    return list;
  }, [spreads, sort]);

  const stats = useMemo(() => {
    if (spreads.length === 0) {
      return null;
    }
    const biggest = spreads.reduce((best, item) => (item.gap > best.gap ? item : best), spreads[0]);
    const totalGap = spreads.reduce((sum, item) => sum + item.gap, 0);
    const branches = new Set(spreads.map((item) => item.cheapest.branchId));
    return {
      count: spreads.length,
      biggest,
      average: totalGap / spreads.length,
      branches: branches.size,
    };
  }, [spreads]);

  const lead = sorted[0] ?? null;
  const rest = sorted.slice(1);

  return (
    <div className="page offers-page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">العروض</span>
        </nav>

        <header className="offers-hero">
          <div className="offers-hero__text">
            <p className="eyebrow">فروق أسعار بين الفروع</p>
            <h1>نفس الدوا، سعر مختلف حسب الفرع</h1>
            <p className="offers-hero__body">
              النظام مابيسجّلش «خصم» على المنتج، فمفيش هنا خصومات مُعلنة. اللي بتشوفه هو فرق
              السعر الحقيقي لنفس المنتج بين فروع Pharmora، محسوب من أسعار الفروع المنشورة.
            </p>
          </div>

          {stats ? (
            <dl className="offers-stats">
              <div className="offers-stats__cell">
                <dt>منتج بسعر مختلف</dt>
                <dd>{stats.count}</dd>
              </div>
              <div className="offers-stats__cell">
                <dt>أكبر فرق</dt>
                <dd>
                  {formatMoney(stats.biggest.gap)}
                  <span className="offers-stats__unit">ج.م</span>
                </dd>
              </div>
              <div className="offers-stats__cell">
                <dt>متوسط الفرق</dt>
                <dd>
                  {formatMoney(Math.round(stats.average * 100) / 100)}
                  <span className="offers-stats__unit">ج.م</span>
                </dd>
              </div>
            </dl>
          ) : null}
        </header>

        {isLoading ? (
          <div className="offers-loading">
            <div className="skeleton offers-loading__lead" />
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="skeleton offers-loading__line" />
            ))}
          </div>
        ) : null}

        {!isLoading && isError ? (
          <div className="notice" role="alert">
            <span>تعذر تحميل فروق الأسعار من الخادم. اتأكد من الاتصال وحاول تاني.</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => refetch()}>
              إعادة المحاولة
            </button>
          </div>
        ) : null}

        {!isLoading && !isError && spreads.length === 0 ? (
          <EmptyState
            title="لا فروق أسعار بين الفروع"
            body="لما يختلف سعر منتج بين فرعين، الفرق يظهر هنا تلقائيًا مع اسم الفرع الأرخص."
            action={
              <Link to="/products" className="btn btn--ghost btn--sm">
                تصفّح الكتالوج
              </Link>
            }
          />
        ) : null}

        {!isLoading && !isError && lead ? (
          <>
            <div className="offers-toolbar">
              <div className="offers-sort" role="group" aria-label="ترتيب العروض">
                <button
                  type="button"
                  className={`offers-sort__btn${sort === "gap" ? " is-active" : ""}`}
                  aria-pressed={sort === "gap"}
                  onClick={() => setSort("gap")}
                >
                  الأكبر فرقًا
                </button>
                <button
                  type="button"
                  className={`offers-sort__btn${sort === "cheapest" ? " is-active" : ""}`}
                  aria-pressed={sort === "cheapest"}
                  onClick={() => setSort("cheapest")}
                >
                  الأرخص سعرًا
                </button>
              </div>
              <p className="offers-toolbar__note">
                الأسعار من {new Set(spreads.flatMap((item) => item.entry.offers.map((offer) => offer.branchId))).size} فروع،
                والتوفير محسوب على فرق الفرع الأرخص عن الأغلى.
              </p>
            </div>

            <article className="offers-lead">
              <div className="offers-lead__main">
                <p className="offers-lead__tag">
                  <TrendingDown size={14} strokeWidth={1.9} />
                  أكبر فرق في الكتالوج
                </p>
                <h2 className="offers-lead__name">{lead.entry.product.name}</h2>
                <p className="offers-lead__meta">
                  {lead.entry.categoryLabel} · {lead.entry.product.strength} · {lead.entry.product.manufacturer}
                </p>
                <div className="offers-lead__prices">
                  <div className="offers-lead__price offers-lead__price--best">
                    <span className="offers-lead__label">
                      <MapPin size={13} strokeWidth={1.9} />
                      {lead.cheapest.branchName}
                    </span>
                    <Price value={lead.cheapest.price} size="lg" />
                  </div>
                  <div className="offers-lead__price">
                    <span className="offers-lead__label">{lead.dearest.branchName}</span>
                    <span className="offers-lead__strike">{formatMoney(lead.dearest.price)} ج.م</span>
                  </div>
                </div>
              </div>
              <div className="offers-lead__side">
                <p className="offers-lead__save">توفير {formatMoney(lead.gap)} ج.م</p>
                <p className="offers-lead__percent">
                  {Math.round(lead.gapPercent)}% أقل من {lead.dearest.branchName}
                </p>
                <Link to={`/product/${lead.entry.product.id}`} className="btn btn--sm">
                  اطلب من {lead.cheapest.branchName}
                  <ArrowLeft size={15} strokeWidth={1.9} />
                </Link>
              </div>
            </article>

            {rest.length > 0 ? (
              <ol className="offers-lines">
                {rest.map((item, index) => (
                  <li key={item.entry.product.id} className="offers-line" style={{ animationDelay: `${index * 35}ms` }}>
                    <Link to={`/product/${item.entry.product.id}`} className="offers-line__link">
                      <span className="offers-line__index">{String(index + 2).padStart(2, "0")}</span>
                      <span className="offers-line__body">
                        <span className="offers-line__name">{item.entry.product.name}</span>
                        <span className="offers-line__meta">
                          {item.entry.categoryLabel} · {item.entry.product.strength}
                        </span>
                      </span>
                      <span className="offers-line__cheap">
                        <Price value={item.cheapest.price} size="sm" />
                        <span className="offers-line__branch">{item.cheapest.branchName}</span>
                      </span>
                      <span className="offers-line__gap">
                        <span className="offers-line__gapValue">+{formatMoney(item.gap)} ج.م</span>
                        <span className="offers-line__gapNote">في {item.dearest.branchName}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : null}

            <p className="offers-footnote">
              الأرقام محسوبة من أسعار الفروع المنشورة على النظام. لو منتج مالوش سعر في فرع معيّن،
              الفرق بيتحسب على الفروع اللي ليها سعر فعلًا.
            </p>
          </>
        ) : null}
      </div>
    </div>
  );
}
