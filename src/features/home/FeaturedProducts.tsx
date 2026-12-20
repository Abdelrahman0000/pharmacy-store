import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCatalogue } from '../catalog/useCatalogue';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';
import { ProductGrid } from '../../components/ProductGrid';

export function FeaturedProducts() {
  const { entries, isLoading } = useCatalogue();
  const { branchId } = useBranch();
  const addToCart = useAddToCart();

  const featured = [...entries]
    .filter((entry) => entry.minPrice !== null)
    .sort((a, b) => new Date(b.product.createdAt).getTime() - new Date(a.product.createdAt).getTime())
    .slice(0, 8);

  return (
    <section className="section featured" aria-labelledby="featured-title">
      <div className="container container--wide">
        <div className="section-head">
          <div className="section-head__text">
            <p className="eyebrow">مختارات</p>
            <h2 id="featured-title">اختيارات تستحق اهتمامك</h2>
            <p className="muted">أحدث ما وصل إلى الكتالوج، بأسعار حقيقية من الفروع التي تبيعه.</p>
          </div>
          <Link to="/products" className="link">
            كل المنتجات
            <ArrowLeft size={15} strokeWidth={1.7} />
          </Link>
        </div>

        {isLoading ? (
          <div className="product-grid product-grid--4">
            {[0, 1, 2, 3].map((key) => (
              <div key={key} className="skeleton" style={{ aspectRatio: '3 / 4' }} />
            ))}
          </div>
        ) : null}

        {!isLoading && featured.length === 0 ? (
          <div className="notice">لا توجد منتجات منشورة بعد. تظهر الاختيارات هنا مع أول منتج يُضاف إلى الكتالوج.</div>
        ) : null}

        {featured.length > 0 ? (
          <ProductGrid entries={featured} branchId={branchId} onAdd={(id) => void addToCart(id)} />
        ) : null}
      </div>
    </section>
  );
}
