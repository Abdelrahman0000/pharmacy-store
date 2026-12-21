import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCart } from './useCart';
import { useBranch } from '../branch/BranchProvider';
import { useAuth } from '../auth/AuthProvider';
import { QuantityStepper } from '../../components/QuantityStepper';
import { ProductMedia } from '../../components/ProductMedia';
import { productPhotoById } from '../../lib/productPhoto';
import { Price } from '../../components/Price';
import { EmptyState } from '../../components/EmptyState';

export function CartPage() {
  const { view, setQuantity, remove, clear } = useCart();
  const { branches } = useBranch();
  const { isAuthenticated } = useAuth();
  const branch = branches.find((item) => item.id === view.branchId) ?? null;

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">سلة الطلب</span>
        </nav>

        <header className="page-head">
          <h1>سلة الطلب</h1>
          <p>
            {branch ? `طلبك من فرع ${branch.name}.` : 'السلة مرتبطة بفرع واحد، لأن الأسعار تختلف بين الفروع.'}
          </p>
        </header>

        {view.lines.length === 0 ? (
          <EmptyState
            title={isAuthenticated ? 'سلتك فارغة' : 'سجل دخولك عشان تشوف سلتك'}
            body={
              isAuthenticated
                ? 'ابدأ من الكتالوج، وأضف ما تحتاجه إلى السلة.'
                : 'السلة مرتبطة بحسابك، فسجل دخولك الأول وبعدها تقدر تضيف منتجات وتكمل الطلب.'
            }
            action={
              <Link to={isAuthenticated ? '/products' : '/login?redirect=/cart'} className="btn btn--sm">
                {isAuthenticated ? 'اكتشف المنتجات' : 'تسجيل الدخول'}
              </Link>
            }
          />
        ) : (
          <div className="cart-page">
            <div>
              <div className="cart-table">
                {view.lines.map((line) => (
                  <div key={line.productId} className="cart-table__row">
                    <ProductMedia
                      imageUrl={productPhotoById(line.productId)}
                      dosageForm={line.dosageForm}
                      name={line.name}
                      ratio="square"
                      className="cart-table__media"
                    />
                    <div>
                      <Link to={`/product/${line.productId}`} className="cart-table__name">
                        {line.name}
                      </Link>
                      <p className="cart-table__meta">
                        {line.unitPrice === null ? 'السعر غير متاح لهذا الفرع' : `${line.unitPrice.toFixed(2)} ج.م للوحدة`}
                      </p>
                    </div>
                    <QuantityStepper
                      value={line.quantity}
                      onChange={(next) => void setQuantity(line, next)}
                      label={`كمية ${line.name}`}
                    />
                    <div style={{ display: 'grid', gap: '0.4rem', justifyItems: 'end' }}>
                      <Price value={line.unitPrice === null ? null : line.unitPrice * line.quantity} size="sm" />
                      <button type="button" className="small muted" style={{ textDecoration: 'underline' }} onClick={() => void remove(line)}>
                        إزالة
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <button type="button" className="link" style={{ marginBlockStart: '1.4rem' }} onClick={() => void clear()}>
                تفريغ السلة
              </button>
            </div>

            <aside className="summary">
              <h2>ملخص الطلب</h2>
              <div className="summary__row">
                <span>المجموع</span>
                {view.pricesUnavailable || view.hasUnpriced ? (
                  <span className="muted">غير متاح دلوقتي</span>
                ) : (
                  <Price value={view.subtotal} size="sm" />
                )}
              </div>
              {view.pricesUnavailable ? (
                <p className="notice" role="alert">
                  تعذر تحميل أسعار المنتجات من الفرع، فمقدرناش نحسب الإجمالي. حدّث
                  الصفحة قبل إتمام الطلب.
                </p>
              ) : null}
              {!view.pricesUnavailable && view.hasUnpriced ? (
                <p className="notice" role="alert">
                  فيه منتجات في سلتك مش متاحة في الفرع المختار، فمقدرناش نحسب
                  الإجمالي. راجع المنتجات أو غيّر الفرع.
                </p>
              ) : null}
              <div className="summary__row">
                <span>التوصيل</span>
                <span className="muted">يُحسب بحسب المنطقة</span>
              </div>
              <p className="summary__note">
                رسوم التوصيل تُحدَّد عند اختيار عنوان التوصيل وخدمة التوصيل، ثم تؤكَّد من الخادم عند إنشاء الطلب.
              </p>
              <Link to={isAuthenticated ? '/checkout' : '/login?redirect=/checkout'} className="btn btn--block">
                {isAuthenticated ? 'متابعة إلى الدفع' : 'سجّل الدخول للمتابعة'}
                <ArrowLeft size={16} strokeWidth={1.7} />
              </Link>
              <Link to="/products" className="link" style={{ justifyContent: 'center' }}>
                متابعة التسوق
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
