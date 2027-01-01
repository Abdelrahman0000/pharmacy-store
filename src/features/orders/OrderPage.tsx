import { Link, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useMyOrder } from "./useMyOrders";
import { STATUS_FLOW, statusLabel } from "./statusLabels";
import { formatDateTime, formatMoney, formatWindow } from "../../lib/format";
import { Price } from "../../components/Price";
import { EmptyState } from "../../components/EmptyState";
import { useBranch } from "../branch/BranchProvider";
import { customerOrdersApi } from "../../lib/endpoints";
import { errorMessage } from "../../lib/http";

export function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const cancelMutation = useMutation({
    mutationFn: () => customerOrdersApi.cancel(Number(id)),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-orders"] }),
        queryClient.invalidateQueries({ queryKey: ["my-orders", Number(id)] }),
      ]);
    },
  });
  const { order, isLoading, source } = useMyOrder(Number(id));
  const { branches } = useBranch();
  const orderBranch = order
    ? branches.find((branch) => branch.id === order.branchId) ?? null
    : null;

  if (isLoading) {
    return (
      <div className="page">
        <div className="container">
          <div
            className="skeleton"
            style={{ height: "16rem", borderRadius: "18px" }}
          />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="page">
        <div className="container">
          <EmptyState
            title="الطلب غير موجود"
            body="مفيش طلب بالرقم ده على حسابك. راجع قائمة طلباتك."
            action={
              <Link to="/orders" className="btn btn--sm">
                كل الطلبات
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  const currentIndex = STATUS_FLOW.indexOf(order.status);

  return (
    <div className="page">
      <div className="container container--wide">
        <nav className="breadcrumbs" aria-label="مسار التصفح">
          <Link to="/orders">طلباتي</Link>
          <span className="breadcrumbs__sep">/</span>
          <span aria-current="page" dir="ltr">
            {order.orderNumber}
          </span>
        </nav>

        {source === "local" ? (
          <p className="notice" role="status">
            بتشوف نسخة محفوظة على الجهاز ده من الطلب، لأن الحالة الحالية مش
            متاحة من الخادم دلوقتي. حدّث الصفحة عشان تشوف آخر حالة.
          </p>
        ) : null}

        <header className="page-head">
          <h1>طلب {order.orderNumber}</h1>
          <p>
            {formatDateTime(order.placedAt)} · {statusLabel(order.status)} ·{" "}
            {order.items.length} منتج
          </p>
        </header>

        <div className="cart-page">
          <div className="section-block">
            <div className="panel">
              <h2>متابعة الحالة</h2>
              <div className="timeline">
                {STATUS_FLOW.map((step, index) => (
                  <div key={step} className="timeline__item">
                    <span
                      className={`timeline__dot${index <= currentIndex ? " timeline__dot--current" : ""}`}
                    />
                    <div>
                      <p className="timeline__title">{statusLabel(step)}</p>
                      <p className="timeline__meta">
                        {index < currentIndex
                          ? "تم"
                          : index === currentIndex
                            ? "الحالة الحالية عند آخر تحديث"
                            : "لم تبدأ بعد"}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="summary__note">
                الحالة المعروضة هي آخر حالة محفوظة للطلب على الخادم.
              </p>
            </div>

            <div className="panel">
              <h2>الفرع المسؤول</h2>
              <p className="branch-card__name">
                {orderBranch?.name ?? "الفرع المسؤول عن الطلب"}
              </p>
              {orderBranch?.address ? (
                <p className="branch-card__address">{orderBranch.address}</p>
              ) : null}
              <p className="branch-card__meta">
                التوصيل يتم من هذا الفرع، وأي استفسار عن الطلب يتوجه له.
              </p>
            </div>


            <div className="panel">
              <h2>المنتجات</h2>
              <div className="cart-table">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="cart-table__row"
                    style={{ gridTemplateColumns: "1fr auto" }}
                  >
                    <span className="cart-table__name">
                      {item.productNameSnapshot}
                      <span className="cart-table__meta">
                        {" "}
                        × {item.quantity}
                        {item.quantity > 1
                          ? ` · ${formatMoney(item.unitPrice)} ج.م للوحدة`
                          : ""}
                      </span>
                    </span>
                    <Price value={item.totalPrice} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <aside className="summary">
            <h2>تفاصيل الطلب</h2>
            <div className="summary__row">
              <span>المجموع</span>
              <span>{formatMoney(order.subtotal)} ج.م</span>
            </div>
            <div className="summary__row">
              <span>التوصيل</span>
              <span>{formatMoney(order.deliveryFee)} ج.م</span>
            </div>
            <div className="summary__row summary__row--total">
              <span>الإجمالي</span>
              <Price value={order.totalAmount} size="sm" />
            </div>
            {order.estimatedMinMinutes !== null ||
            order.estimatedMaxMinutes !== null ? (
              <p className="summary__note">
                الوقت المتوقع:{" "}
                {formatWindow(
                  order.estimatedMinMinutes,
                  order.estimatedMaxMinutes,
                )}
              </p>
            ) : null}
            <div className="summary__note">
              <p>
                {order.recipientName} —{" "}
                <span dir="ltr">{order.recipientPhone}</span>
              </p>
              <p>
                {order.addressSnapshot.street}، مبنى{" "}
                {order.addressSnapshot.buildingNumber}
                {order.addressSnapshot.floor
                  ? `، دور ${order.addressSnapshot.floor}`
                  : ""}
              </p>
              <p>
                {order.addressSnapshot.zone.name}،{" "}
                {order.addressSnapshot.zone.city}،{" "}
                {order.addressSnapshot.zone.governorate}
              </p>
            </div>
            {order.customerNotes ? (
              <p className="summary__note">ملاحظات: {order.customerNotes}</p>
            ) : null}
            {source === "server" && order.status === "PENDING" ? (
              <div className="summary__note">
                <p>يمكنك إلغاء الطلب قبل بدء تجهيزه.</p>
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  disabled={cancelMutation.isPending}
                  onClick={() => {
                    if (window.confirm("هل تريد إلغاء الطلب؟ سيتم تحرير الكمية المحجوزة من المخزون.")) {
                      cancelMutation.mutate();
                    }
                  }}
                >
                  {cancelMutation.isPending ? "جارٍ إلغاء الطلب…" : "إلغاء الطلب"}
                </button>
                {cancelMutation.isError ? (
                  <p role="alert" className="notice">
                    تعذر إلغاء الطلب: {errorMessage(cancelMutation.error)}
                  </p>
                ) : null}
              </div>
            ) : null}
          </aside>
        </div>
      </div>
    </div>
  );
}
