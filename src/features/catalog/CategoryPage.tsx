import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { buildEntry } from './useCatalogue';
import { useProductFilter } from './useProductFilter';
import { ProductGrid } from '../../components/ProductGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';
import { toNumber } from '../../lib/format';

export function CategoryPage() {
  const { key = '' } = useParams<{ key: string }>();
  const { branchId } = useBranch();
  const addToCart = useAddToCart();
  const filter = useProductFilter({
    category: key,
    branchId: branchId ?? undefined,
    sort: 'name',
    limit: 60,
  });

  const entries = useMemo(
    () =>
      (filter.data?.data ?? []).map((product) =>
        buildEntry(
          product,
          product.offers.map((offer) => ({
            branchProductId: offer.branchProductId,
            branchId: offer.branchId,
            branchName: offer.branchName,
            price: toNumber(offer.price),
          })),
        ),
      ),
    [filter.data],
  );

  const category = filter.data?.facets.categories.find((item) => item.key === key);
  const isLoading = filter.isPending;
  const isError = filter.isError;
  const unknownCategory = !isLoading && !isError && !category;
  const label = category?.nameAr ?? 'قسم غير معروف';

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <Link to="/categories">الأقسام</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">
            {isLoading ? 'جارٍ التحميل…' : label}
          </span>
        </nav>

        <header className="page-head">
          <h1>{isLoading ? 'جارٍ التحميل…' : label}</h1>
          <p>
            {isLoading
              ? 'بنجهّز منتجات القسم من الكتالوج.'
              : isError
                ? 'تعذر تحميل الكتالوج، فمش واضح إذا كان القسم فيه منتجات.'
                : unknownCategory
                  ? 'مفيش قسم بالاسم ده في الكتالوج.'
                  : entries.length > 0
                    ? `${entries.length} منتج في هذا القسم، بأسعار تُعرض بحسب الفرع.`
                    : 'لا توجد منتجات منشورة في هذا القسم حتى الآن.'}
          </p>
        </header>

        {isLoading ? <div className="skeleton" style={{ height: '20rem' }} /> : null}

        {!isLoading && isError ? (
          <div className="notice" role="alert">
            <span>تعذر تحميل منتجات القسم من الخادم. اتأكد من الاتصال وحاول تاني.</span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void filter.refetch()}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : null}

        {unknownCategory ? (
          <EmptyState
            title="القسم غير موجود"
            body="يمكن يكون الرابط قديم أو القسم اتشال من الكتالوج."
            action={
              <Link to="/categories" className="btn btn--ghost btn--sm">
                عرض كل الأقسام
              </Link>
            }
          />
        ) : null}

        {!isLoading && !isError && category && entries.length === 0 ? (
          <EmptyState
            title="القسم فارغ حاليًا"
            body="تظهر المنتجات هنا بعد إضافتها إلى الكتالوج."
            action={
              <Link to="/products" className="btn btn--ghost btn--sm">
                تصفّح كل المنتجات
              </Link>
            }
          />
        ) : null}

        {entries.length > 0 ? (
          <ProductGrid entries={entries} branchId={branchId} onAdd={(id) => void addToCart(id)} />
        ) : null}
      </div>
    </div>
  );
}
