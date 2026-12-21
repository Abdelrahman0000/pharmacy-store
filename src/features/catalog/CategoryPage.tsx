import { Link, useParams } from 'react-router-dom';
import { useCatalogue } from './useCatalogue';
import { ProductGrid } from '../../components/ProductGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';

export function CategoryPage() {
  const { key } = useParams<{ key: string }>();
  const { entries, categories, isLoading, isError, refetch } = useCatalogue();
  const { branchId } = useBranch();
  const addToCart = useAddToCart();

  const category = categories.find((item) => item.key === key);
  const products = entries.filter((entry) => entry.formKey === key);
  const unknownCategory = !isLoading && !isError && !category;

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <Link to="/categories">الأقسام</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">
            {isLoading ? 'جارٍ التحميل…' : category?.label ?? 'قسم غير معروف'}
          </span>
        </nav>

        <header className="page-head">
          <h1>{isLoading ? 'جارٍ التحميل…' : category?.label ?? 'قسم غير معروف'}</h1>
          <p>
            {isLoading
              ? 'بنجهّز منتجات القسم من الكتالوج.'
              : isError
                ? 'تعذر تحميل الكتالوج، فمش واضح إذا كان القسم فيه منتجات.'
                : unknownCategory
                  ? 'مفيش قسم بالاسم ده في الكتالوج.'
                  : products.length > 0
                    ? `${products.length} منتج في هذا القسم، بأسعار تُعرض بحسب الفرع.`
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
              onClick={() => refetch()}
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

        {!isLoading && !isError && category && products.length === 0 ? (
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

        {products.length > 0 ? (
          <ProductGrid entries={products} branchId={branchId} onAdd={(id) => void addToCart(id)} />
        ) : null}
      </div>
    </div>
  );
}
