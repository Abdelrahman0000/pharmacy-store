import { Link } from 'react-router-dom';
import { archivedOrders } from './orderArchive';
import { statusLabel } from './statusLabels';
import { formatDateTime, formatMoney } from '../../lib/format';
import { EmptyState } from '../../components/EmptyState';
import { useAuth } from '../auth/AuthProvider';

export function OrdersPage() {
  const orders = archivedOrders();
  const { isAuthenticated } = useAuth();

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/">الرئيسية</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page">طلباتي</span>
        </nav>

        <header className="page-head">
          <h1>طلباتي</h1>
          <p>
            الطلبات التي أنشأتها من هذا المتصفح. لا يوفّر الخادم حاليًا نقطة لجلب سجل طلبات العميل، لذلك
            يبقى السجل هنا محليًا حتى تُضاف تلك النقطة.
          </p>
        </header>

        {!isAuthenticated ? (
          <p className="notice" style={{ marginBlockEnd: '1.5rem' }}>
            سجّل الدخول لتتمكن من إتمام الطلبات ومتابعتها.{' '}
            <Link to="/login?redirect=/orders" className="link">
              تسجيل الدخول
            </Link>
          </p>
        ) : null}

        {orders.length === 0 ? (
          <EmptyState
            title="لا توجد طلبات بعد"
            body="بعد أول طلب ستجد هنا رقمه وإجماليه وحالته."
            action={
              <Link to="/products" className="btn btn--sm">
                ابدأ التسوق
              </Link>
            }
          />
        ) : (
          <div className="orders-list">
            {orders.map((order) => (
              <Link key={order.id} to={`/orders/${order.id}`} className="order-card">
                <div>
                  <span className="order-card__number" dir="ltr">
                    {order.orderNumber}
                  </span>
                  <p className="order-card__meta">
                    {formatDateTime(order.placedAt)} · {order.items.length} منتج ·{' '}
                    {order.addressSnapshot.zone.city}
                  </p>
                </div>
                <span className={`status${order.status === 'DELIVERED' || order.status === 'CANCELLED' ? ' status--muted' : ' status--active'}`}>
                  {statusLabel(order.status)}
                </span>
                <span className="price price--sm">{formatMoney(order.totalAmount)} ج.م</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
