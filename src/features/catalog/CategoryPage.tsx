import { Link, useParams } from 'react-router-dom';
import { useCatalogue } from './useCatalogue';
import { ProductGrid } from '../../components/ProductGrid';
import { EmptyState } from '../../components/EmptyState';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';

export function CategoryPage() {
  const { key } = useParams<{ key: string }>();
  const { entries, categories, isLoading } = useCatalogue();
  const { branchId } = useBranch();
  const addToCart = useAddToCart();

  const category = categories.find((item) => item.key === key);
  const products = entries.filter((entry) => entry.formKey === key);

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <Link to="/categories">الأقسام</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">{category?.label ?? 'قسم غير معروف'}</span>
        </nav>

        <header className="page-head">
          <h1>{category?.label ?? 'قسم غير معروف'}</h1>
          <p>
            {products.length > 0
              ? `${products.length} منتج في هذا القسم، بأسعار تُعرض بحسب الفرع.`
              : 'لا توجد منتجات منشورة في هذا القسم حتى الآن.'}
          </p>
        </header>

        {isLoading ? <div className="skeleton" style={{ height: '20rem' }} /> : null}

        {!isLoading && products.length === 0 ? (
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
