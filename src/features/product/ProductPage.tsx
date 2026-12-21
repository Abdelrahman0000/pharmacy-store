import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Check, MapPin, ShieldAlert } from 'lucide-react';
import { useCatalogue } from '../catalog/useCatalogue';
import { useBranch } from '../branch/BranchProvider';
import { useAddToCart } from '../cart/useAddToCart';
import { catalogApi } from '../../lib/endpoints';
import { ProductMedia } from '../../components/ProductMedia';
import { productPhoto } from '../../lib/productPhoto';
import { Price } from '../../components/Price';
import { QuantityStepper } from '../../components/QuantityStepper';
import { EmptyState } from '../../components/EmptyState';
import { ProductGrid } from '../../components/ProductGrid';
import { formatMoney } from '../../lib/format';

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const productId = Number(id);
  const { byId, entries, isLoading } = useCatalogue();
  const { branchId, selectBranch } = useBranch();
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);

  const entry = byId.get(productId);
  const fallbackQuery = useQuery({
    queryKey: ['product', productId],
    queryFn: () => catalogApi.product(productId),
    enabled: Number.isFinite(productId) && !entry && !isLoading,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="page">
        <div className="container">
          <div className="skeleton" style={{ height: '28rem' }} />
        </div>
      </div>
    );
  }

  if (!entry) {
    const product = fallbackQuery.data;
    if (!product) {
      return (
        <div className="page">
          <div className="container">
            <EmptyState
              eyebrow="المنتج"
              title={fallbackQuery.isError ? 'هذا المنتج غير متاح للعرض' : 'جارٍ التحميل…'}
              body="قد يكون المنتج غير منشور أو غير مفعّل حاليًا."
              action={
                <Link to="/products" className="btn btn--ghost btn--sm">
                  العودة إلى الكتالوج
                </Link>
              }
            />
          </div>
        </div>
      );
    }

    return (
      <div className="page">
        <div className="container container--wide">
          <header className="page-head">
            <h1>{product.name}</h1>
            <p>{product.manufacturer}</p>
          </header>
          <div className="notice">لا يوجد سعر مسجّل لهذا المنتج في أي فرع حتى الآن، لذلك لا يمكن إضافته إلى السلة.</div>
        </div>
      </div>
    );
  }

  const branchOffer = entry.offers.find((offer) => offer.branchId === branchId) ?? null;
  const related = entries
    .filter((item) => item.product.id !== entry.product.id)
    .map((item) => {
      const sharedCategory = item.categoryKeys.some((key) => entry.categoryKeys.includes(key));
      const sameForm = item.formKey === entry.formKey;
      const sameMaker = item.product.manufacturer === entry.product.manufacturer;
      const score = (sharedCategory ? 8 : 0) + (sameForm ? 4 : 0) + (sameMaker ? 2 : 0);

      return { item, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        new Date(b.item.product.createdAt).getTime() - new Date(a.item.product.createdAt).getTime(),
    )
    .slice(0, 5)
    .map(({ item }) => item);
  const categoryKey = entry.categoryKeys[0] ?? entry.formKey;
  const categoryLabel = entry.categoryKeys.length > 0 ? entry.categoryLabel : entry.formLabel;

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <Link to="/products">المنتجات</Link>
          <span className="breadcrumbs__sep">/</span>
          <Link to={`/categories/${categoryKey}`}>{categoryLabel}</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">{entry.product.name}</span>
        </nav>

        <div className="product-detail">
          <div className="product-detail__media">
            <ProductMedia
              imageUrl={productPhoto(entry.product)}
              dosageForm={entry.product.dosageForm}
              name={entry.product.name}
              ratio="square"
              priority
            />
            {entry.product.requiresPrescription ? (
              <span className="tag tag--mint product-detail__badge">
                <ShieldAlert size={12} strokeWidth={1.7} />
                يُصرف بوصفة طبية
              </span>
            ) : null}
          </div>

          <div className="product-detail__info">
            <p className="eyebrow eyebrow--plain">{categoryLabel}</p>
            <h1 className="product-detail__title">{entry.product.name}</h1>
            <p className="product-detail__maker">{entry.product.manufacturer}</p>

            <div className="product-detail__price">
              {branchOffer ? (
                <>
                  <Price value={branchOffer.price} size="lg" />
                  <span className="product-detail__price-note">سعر الفرع المحدد</span>
                </>
              ) : entry.minPrice !== null ? (
                <>
                  <Price value={entry.minPrice} size="lg" from />
                  <span className="product-detail__price-note">
                    أقل سعر بين {entry.offers.length} فرع
                  </span>
                </>
              ) : (
                <span className="price--muted">لا يوجد سعر مسجّل</span>
              )}
            </div>

            <div className="product-detail__actions">
              <QuantityStepper value={quantity} onChange={setQuantity} label="الكمية" />
              <button
                type="button"
                className="btn"
                disabled={entry.offers.length === 0}
                onClick={() => void addToCart(entry.product.id, quantity)}
              >
                أضف إلى السلة
              </button>
            </div>

            {entry.product.requiresPrescription ? (
              <p className="notice">
                هذا المنتج يُصرف بوصفة طبية. أرفق الوصفة عند الاستلام، وسيتحقق الصيدلي منها قبل التسليم.
              </p>
            ) : null}

            <dl className="spec-list">
              <div className="spec-list__row">
                <dt>المادة الفعالة</dt>
                <dd>{entry.product.activeIngredient}</dd>
              </div>
              <div className="spec-list__row">
                <dt>التركيز</dt>
                <dd>{entry.product.strength}</dd>
              </div>
              <div className="spec-list__row">
                <dt>الشكل الدوائي</dt>
                <dd>{entry.product.dosageForm}</dd>
              </div>
              <div className="spec-list__row">
                <dt>القسم</dt>
                <dd>{entry.product.categories.map((item) => item.nameAr).join('، ') || '—'}</dd>
              </div>
              <div className="spec-list__row">
                <dt>الشركة المصنّعة</dt>
                <dd>{entry.product.manufacturer}</dd>
              </div>
              {entry.product.barcode ? (
                <div className="spec-list__row">
                  <dt>الباركود</dt>
                  <dd dir="ltr">{entry.product.barcode}</dd>
                </div>
              ) : null}
            </dl>

            <div>
              <p className="eyebrow eyebrow--plain" style={{ marginBlockEnd: '0.8rem' }}>
                التوفر والأسعار في الفروع
              </p>
              <div className="branch-table">
                {entry.offers.map((offer) => (
                  <div
                    key={offer.branchId}
                    className={`branch-table__row${offer.branchId === branchId ? ' branch-table__row--active' : ''}`}
                  >
                    <span>
                      <MapPin size={13} strokeWidth={1.7} style={{ display: 'inline', verticalAlign: '-2px', marginInlineEnd: '0.35rem' }} />
                      {offer.branchName}
                    </span>
                    <span className="price price--sm">{formatMoney(offer.price)} ج.م</span>
                    {offer.branchId === branchId ? (
                      <span className="status status--active">
                        <Check size={11} strokeWidth={2} /> فرعك
                      </span>
                    ) : (
                      <button type="button" className="link" style={{ fontSize: '0.75rem' }} onClick={() => selectBranch(offer.branchId)}>
                        اختر هذا الفرع
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="section section--tight" aria-labelledby="related-title">
            <div className="section-head">
              <div className="section-head__text">
                <p className="eyebrow">من نفس القسم</p>
                <h2 id="related-title">منتجات قريبة</h2>
              </div>
            </div>
            <ProductGrid entries={related} branchId={branchId} onAdd={(value) => void addToCart(value)} />
          </section>
        ) : null}
      </div>
    </div>
  );
}
