import { Link, useSearchParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { archivedOrder } from '../orders/orderArchive';
import { formatDateTime, formatMoney, formatWindow } from '../../lib/format';
import { Price } from '../../components/Price';
import { EmptyState } from '../../components/EmptyState';
import { statusLabel } from '../orders/statusLabels';

export function ConfirmationPage() {
  const [params] = useSearchParams();
  const orderId = Number(params.get('order'));
  const order = Number.isFinite(orderId) ? archivedOrder(orderId) : null;

  if (!order) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="لا يوجد طلب لعرضه"
            body="افتح صفحة الطلبات لعرض الطلبات المسجّلة على هذا الجهاز."
            action={
              <Link to="/orders" className="btn btn--sm">
                طلباتي
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="container">
        <div className="panel" style={{ borderColor: 'var(--forest)' }}>
          <span className="tag tag--mint" style={{ justifySelf: 'start' }}>
            <Check size={12} strokeWidth={2} /> تم إنشاء الطلب
          </span>
          <h1 style={{ fontSize: 'var(--step-4)' }}>شكرًا لك، {order.recipientName}.</h1>
          <p className="muted">
            استلمنا طلبك رقم <strong dir="ltr">{order.orderNumber}</strong> وسيبدأ الفرع تجهيزه. الدفع نقدًا عند
            الاستلام.
          </p>
          <dl className="spec-list">
            <div className="spec-list__row">
              <dt>الحالة</dt>
              <dd>{statusLabel(order.status)}</dd>
            </div>
            <div className="spec-list__row">
              <dt>وقت الطلب</dt>
              <dd>{formatDateTime(order.placedAt)}</dd>
            </div>
            <div className="spec-list__row">
              <dt>التحضير حتى</dt>
              <dd>{formatDateTime(order.prepareByAt)}</dd>
            </div>
            {order.estimatedMinMinutes !== null || order.estimatedMaxMinutes !== null ? (
              <div className="spec-list__row">
                <dt>الوقت المتوقع</dt>
                <dd>{formatWindow(order.estimatedMinMinutes, order.estimatedMaxMinutes)}</dd>
              </div>
            ) : null}
            <div className="spec-list__row">
              <dt>العنوان</dt>
              <dd>
                {order.addressSnapshot.street}، مبنى {order.addressSnapshot.buildingNumber}
                {order.addressSnapshot.floor ? `، دور ${order.addressSnapshot.floor}` : ''} —{' '}
                {order.addressSnapshot.zone.name}، {order.addressSnapshot.zone.city}
              </dd>
            </div>
            <div className="spec-list__row">
              <dt>الهاتف</dt>
              <dd dir="ltr">{order.recipientPhone}</dd>
            </div>
          </dl>

          <div>
            <h2 style={{ fontSize: '1.1rem', marginBlockEnd: '0.8rem' }}>المنتجات</h2>
            <div className="cart-table">
              {order.items.map((item) => (
                <div key={item.id} className="cart-table__row" style={{ gridTemplateColumns: '1fr auto' }}>
                  <span className="cart-table__name">
                    {item.productNameSnapshot}
                    <span className="cart-table__meta">
                      {' '}× {item.quantity}
                      {item.quantity > 1 ? ` · ${formatMoney(item.unitPrice)} ج.م للوحدة` : ''}
                    </span>
                  </span>
                  <Price value={item.totalPrice} size="sm" />
                </div>
              ))}
            </div>
          </div>

          <dl className="spec-list">
            <div className="spec-list__row">
              <dt>المجموع</dt>
              <dd>{formatMoney(order.subtotal)} ج.م</dd>
            </div>
            <div className="spec-list__row">
              <dt>التوصيل</dt>
              <dd>{formatMoney(order.deliveryFee)} ج.م</dd>
            </div>
            <div className="spec-list__row">
              <dt>الإجمالي</dt>
              <dd>
                <Price value={order.totalAmount} size="md" />
              </dd>
            </div>
          </dl>

          <div style={{ display: 'flex', gap: '0.7rem', flexWrap: 'wrap' }}>
            <Link to={`/orders/${order.id}`} className="btn btn--sm">
              متابعة الطلب
            </Link>
            <Link to="/products" className="btn btn--ghost btn--sm">
              متابعة التسوق
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
