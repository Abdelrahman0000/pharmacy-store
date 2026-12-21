import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, X } from 'lucide-react';
import { usePresence } from '../ui/usePresence';
import { useUi } from '../ui/UiProvider';
import { useCart } from './useCart';
import { useBranch } from '../branch/BranchProvider';
import { useAuth } from '../auth/AuthProvider';
import { QuantityStepper } from '../../components/QuantityStepper';
import { Price } from '../../components/Price';
import { ProductMedia } from '../../components/ProductMedia';
import { productPhotoById } from '../../lib/productPhoto';

export function CartDrawer() {
  const { cartOpen, closeCart } = useUi();
  const { mounted, state } = usePresence(cartOpen);
  const { view, setQuantity, remove } = useCart();
  const { branches } = useBranch();
  const { isAuthenticated } = useAuth();

  const branch = branches.find((item) => item.id === view.branchId) ?? null;

  useEffect(() => {
    if (!cartOpen) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeCart();
      }
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [cartOpen, closeCart]);

  if (!mounted) {
    return null;
  }

  return (
    <div className={`drawer drawer--${state}`} role="dialog" aria-modal="true" aria-labelledby="cart-title">
      <button type="button" className="drawer__scrim" aria-label="إغلاق السلة" onClick={closeCart} />
      <aside className="drawer__panel">
        <header className="drawer__head">
          <div>
            <p className="eyebrow eyebrow--plain">طلبك</p>
            <h2 id="cart-title">سلة الطلب</h2>
          </div>
          <button type="button" className="icon-btn" onClick={closeCart} aria-label="إغلاق">
            <X size={18} strokeWidth={1.6} />
          </button>
        </header>

        {branch ? (
          <p className="drawer__branch">
            من فرع <strong>{branch.name}</strong>
          </p>
        ) : null}

        {view.lines.length === 0 ? (
          <div className="drawer__empty">
            <ShoppingBag size={28} strokeWidth={1.2} />
            <p>سلتك فارغة الآن.</p>
            <Link to="/products" className="btn btn--ghost btn--sm" onClick={closeCart}>
              ابدأ من الكتالوج
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {view.lines.map((line) => (
                <li key={line.productId} className="cart-line">
                  <ProductMedia
                    imageUrl={productPhotoById(line.productId)}
                    dosageForm={line.dosageForm}
                    name={line.name}
                    ratio="square"
                    className="cart-line__media"
                  />
                  <div className="cart-line__body">
                    <div className="cart-line__head">
                      <Link to={`/product/${line.productId}`} className="cart-line__name" onClick={closeCart}>
                        {line.name}
                      </Link>
                      <button
                        type="button"
                        className="cart-line__remove"
                        onClick={() => void remove(line)}
                        aria-label={`إزالة ${line.name}`}
                      >
                        <X size={14} strokeWidth={1.6} />
                      </button>
                    </div>
                    <div className="cart-line__foot">
                      <QuantityStepper
                        value={line.quantity}
                        onChange={(next) => void setQuantity(line, next)}
                        label={`كمية ${line.name}`}
                      />
                      <Price value={line.unitPrice === null ? null : line.unitPrice * line.quantity} size="sm" />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="drawer__foot">
              <div className="drawer__total">
                <span>الإجمالي قبل التوصيل</span>
                {view.pricesUnavailable || view.hasUnpriced ? (
                  <span className="muted">غير متاح دلوقتي</span>
                ) : (
                  <Price value={view.subtotal} size="md" />
                )}
              </div>
              <p className="small muted">تُحسب رسوم التوصيل بحسب المنطقة وخدمة التوصيل عند إتمام الطلب.</p>
              {isAuthenticated ? (
                <Link to="/checkout" className="btn btn--block" onClick={closeCart}>
                  متابعة إلى الدفع
                  <ArrowLeft size={16} strokeWidth={1.7} />
                </Link>
              ) : (
                <Link to="/login?redirect=/checkout" className="btn btn--block" onClick={closeCart}>
                  سجّل الدخول لإتمام الطلب
                  <ArrowLeft size={16} strokeWidth={1.7} />
                </Link>
              )}
              <button type="button" className="drawer__continue" onClick={closeCart}>
                متابعة التسوق
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
