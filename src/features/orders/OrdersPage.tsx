import { Link } from "react-router-dom";
import { useMyOrders } from "./useMyOrders";
import { statusLabel } from "./statusLabels";
import { formatDateTime, formatMoney } from "../../lib/format";
import { EmptyState } from "../../components/EmptyState";
import { useAuth } from "../auth/AuthProvider";

export function OrdersPage() {
  const { orders, source, isLoading, isError, refetch } = useMyOrders();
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
          <p>كل طلباتك من أي جهاز، مع حالتها الحالية وإجماليها.</p>
        </header>

        {!isAuthenticated ? (
          <p className="notice" style={{ marginBlockEnd: "1.5rem" }}>
            سجّل الدخول لتتمكن من إتمام الطلبات ومتابعتها.{" "}
            <Link to="/login?redirect=/orders" className="link">
              تسجيل الدخول
            </Link>
          </p>
        ) : null}

        {isLoading ? (
          <div className="orders-list" aria-busy="true">
            {[0, 1, 2].map((key) => (
              <div
                key={key}
                className="skeleton"
                style={{ height: "5rem", borderRadius: "16px" }}
              />
            ))}
          </div>
        ) : isError ? (
          <div className="notice" role="alert">
            تعذر تحميل طلباتك من الخادم. تأكد من الاتصال وحاول تاني.
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => void refetch()}
            >
              إعادة المحاولة
            </button>
          </div>
        ) : orders.length === 0 ? (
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
              <Link
                key={order.id}
                to={`/orders/${order.id}`}
                className="order-card"
              >
                <div>
                  <span className="order-card__number" dir="ltr">
                    {order.orderNumber}
                  </span>
                  <p className="order-card__meta">
                    {formatDateTime(order.placedAt)} · {order.itemsCount} منتج
                    {order.zoneLabel ? ` · ${order.zoneLabel}` : ""}
                  </p>
                </div>
                <span
                  className={`status${order.status === "DELIVERED" || order.status === "CANCELLED" ? " status--muted" : " status--active"}`}
                >
                  {statusLabel(order.status)}
                </span>
                <span className="price price--sm">
                  {formatMoney(order.totalAmount)} ج.م
                </span>
              </Link>
            ))}
          </div>
        )}

        {source === "local" && orders.length > 0 ? (
          <p className="summary__note">
            بتشوف الطلبات المحفوظة على الجهاز ده. باقي طلباتك هتظهر أول ما
            الاتصال يرجع.
          </p>
        ) : null}
      </div>
    </div>
  );
}
